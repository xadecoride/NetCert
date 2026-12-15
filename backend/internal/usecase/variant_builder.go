package usecase

import (
	"math/rand"
	"sort"
	"strings"

	"github.com/google/uuid"
	"github.com/netcert/backend/internal/domain"
)

// domainKey извлекает префикс домена из метки blueprint-секции: "1.0 Network Fundamentals" -> "1.0".
func domainKey(section string) string {
	fields := strings.Fields(section)
	if len(fields) == 0 {
		return section
	}
	return fields[0]
}

// domainWeightsForExam возвращает официальные веса доменов (в %) по коду экзамена.
// Пустая карта - пропорционально наличию вопросов в банке.
func domainWeightsForExam(code string) map[string]float64 {
	switch code {
	case "CCNA-2.0", "CCNA":
		return map[string]float64{"1.0": 25, "2.0": 25, "3.0": 20, "4.0": 20, "5.0": 10}
	}
	return nil
}

type variantState struct {
	selected      []domain.QuestionCandidate
	chosen        map[uuid.UUID]bool
	familyCount   map[string]int
	familyArche   map[string]map[string]bool
	subtopicCount map[string]int
	domainCount   map[string]int
}

func newVariantState() *variantState {
	return &variantState{
		chosen:        map[uuid.UUID]bool{},
		familyCount:   map[string]int{},
		familyArche:   map[string]map[string]bool{},
		subtopicCount: map[string]int{},
		domainCount:   map[string]int{},
	}
}

func (st *variantState) canTake(c domain.QuestionCandidate, familyCap, subtopicCap int, quotas map[string]int, respectDomain bool) bool {
	if st.chosen[c.ID] {
		return false
	}
	if c.CommandFamily != "" && st.familyCount[c.CommandFamily] >= familyCap {
		// Исключение: второе попадание семейства допустимо только с другим архетипом.
		if familyCap < 2 || !st.familyArche[c.CommandFamily][c.Archetype] && familyCap < 99 {
			if familyCap < 2 {
				return false
			}
		}
		if familyCap < 2 {
			return false
		}
		if familyCap == 2 && st.familyArche[c.CommandFamily][c.Archetype] {
			return false
		}
	}
	if c.Subtopic != "" && c.Subtopic != c.Domain && st.subtopicCount[c.Subtopic] >= subtopicCap {
		return false
	}
	if respectDomain && len(quotas) > 0 {
		if q, ok := quotas[domainKey(c.Domain)]; ok && st.domainCount[domainKey(c.Domain)] >= q {
			return false
		}
	}
	return true
}

func (st *variantState) take(c domain.QuestionCandidate) {
	st.selected = append(st.selected, c)
	st.chosen[c.ID] = true
	if c.CommandFamily != "" {
		st.familyCount[c.CommandFamily]++
		if st.familyArche[c.CommandFamily] == nil {
			st.familyArche[c.CommandFamily] = map[string]bool{}
		}
		st.familyArche[c.CommandFamily][c.Archetype] = true
	}
	if c.Subtopic != "" {
		st.subtopicCount[c.Subtopic]++
	}
	st.domainCount[domainKey(c.Domain)]++
}

// selectVariant строит вариант экзамена стратифицированной выборкой:
// жёсткие капы на command_family (<=1, при нехватке - <=2 с другим архетипом)
// и subtopic (<=2), квоты доменов по весам блюпринта, резерв форматов
// (cli-output/multi-select/troubleshooting), минимум topology-вопросов,
// деприоритизация недавно виденных и глоссарных вопросов.
func selectVariant(cands []domain.QuestionCandidate, target, minTopology int, recent map[uuid.UUID]bool, weights map[string]float64, rng *rand.Rand) []uuid.UUID {
	if target > len(cands) {
		target = len(cands)
	}
	if target <= 0 {
		return nil
	}

	// Квоты доменов: по весам блюпринта либо пропорционально наличию.
	quotas := map[string]int{}
	availByDomain := map[string]int{}
	for _, c := range cands {
		availByDomain[domainKey(c.Domain)]++
	}
	if len(weights) > 0 {
		rawTotal := 0.0
		for d := range availByDomain {
			rawTotal += weights[d]
		}
		if rawTotal > 0 {
			assigned := 0
			type kv struct {
				d    string
				frac float64
				base int
			}
			var parts []kv
			for d := range availByDomain {
				exact := weights[d] / rawTotal * float64(target)
				base := int(exact)
				parts = append(parts, kv{d, exact - float64(base), base})
				assigned += base
			}
			sort.Slice(parts, func(i, j int) bool { return parts[i].frac > parts[j].frac })
			for i := 0; assigned < target && len(parts) > 0; i = (i + 1) % len(parts) {
				parts[i].base++
				assigned++
			}
			for _, p := range parts {
				quotas[p.d] = p.base
			}
		}
	}

	// Порядок: свежие не из недавних и не глоссарные первыми.
	ordered := make([]domain.QuestionCandidate, len(cands))
	copy(ordered, cands)
	rng.Shuffle(len(ordered), func(i, j int) { ordered[i], ordered[j] = ordered[j], ordered[i] })
	sort.SliceStable(ordered, func(i, j int) bool {
		ki := variantRank(ordered[i], recent)
		kj := variantRank(ordered[j], recent)
		return ki < kj
	})

	st := newVariantState()
	reserve := func(pred func(domain.QuestionCandidate) bool, n int) {
		picked := 0
		for _, c := range ordered {
			if picked >= n || len(st.selected) >= target {
				return
			}
			if pred(c) && st.canTake(c, 1, 2, quotas, true) {
				st.take(c)
				picked++
			}
		}
	}

	// Минимум topology-вопросов (существующее правило экзамена).
	if minTopology > 0 {
		reserve(func(c domain.QuestionCandidate) bool { return c.QuestionType == domain.QuestionTypeTopology }, minTopology)
	}
	// Резерв форматов: cli-output, multi-select, troubleshooting.
	archReserve := 3
	if target < 20 {
		archReserve = 2
	}
	reserve(func(c domain.QuestionCandidate) bool { return c.Archetype == "cli-output" }, archReserve)
	reserve(func(c domain.QuestionCandidate) bool { return c.Archetype == "multi-select" }, archReserve)
	reserve(func(c domain.QuestionCandidate) bool { return c.Archetype == "troubleshooting" }, archReserve)

	passes := []struct {
		familyCap, subtopicCap int
		respectDomain          bool
		excludeRecent          bool
	}{
		{1, 2, true, true},
		{1, 2, false, true},
		{2, 3, false, true},
		{99, 99, false, false},
	}
	for _, pass := range passes {
		for _, c := range ordered {
			if len(st.selected) >= target {
				break
			}
			if pass.excludeRecent && recent[c.ID] {
				continue
			}
			if st.canTake(c, pass.familyCap, pass.subtopicCap, quotas, pass.respectDomain) {
				st.take(c)
			}
		}
		if len(st.selected) >= target {
			break
		}
	}

	rng.Shuffle(len(st.selected), func(i, j int) { st.selected[i], st.selected[j] = st.selected[j], st.selected[i] })
	ids := make([]uuid.UUID, 0, len(st.selected))
	for _, c := range st.selected {
		ids = append(ids, c.ID)
	}
	return ids
}

func variantRank(c domain.QuestionCandidate, recent map[uuid.UUID]bool) int {
	rank := 0
	if recent[c.ID] {
		rank += 2
	}
	if c.Archetype == "glossary" {
		rank++
	}
	return rank
}
