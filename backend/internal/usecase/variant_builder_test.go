package usecase

import (
	"fmt"
	"math/rand"
	"testing"

	"github.com/google/uuid"
	"github.com/netcert/backend/internal/domain"
)

func syntheticPool() []domain.QuestionCandidate {
	archs := []string{"cli-output", "multi-select", "troubleshooting", "architecture-flow", "glossary"}
	domains := []string{"1.0 A", "2.0 B", "3.0 C", "4.0 D", "5.0 E"}
	var pool []domain.QuestionCandidate
	n := 0
	for di, dom := range domains {
		for i := 0; i < 120; i++ {
			fam := fmt.Sprintf("fam-%d", n%80)
			pool = append(pool, domain.QuestionCandidate{
				ID:            uuid.New(),
				Domain:        dom,
				Subtopic:      fam,
				CommandFamily: fam,
				Archetype:     archs[(di+i)%len(archs)],
				QuestionType:  domain.QuestionTypeSingleChoice,
			})
			n++
		}
	}
	return pool
}

func TestSelectVariantConstraints100Simulations(t *testing.T) {
	pool := syntheticPool()
	byID := map[uuid.UUID]domain.QuestionCandidate{}
	for _, c := range pool {
		byID[c.ID] = c
	}
	weights := domainWeightsForExam("CCNA-2.0")
	quotas := map[string]int{"1.0": 15, "2.0": 15, "3.0": 12, "4.0": 12, "5.0": 6}

	for iter := 0; iter < 100; iter++ {
		rng := rand.New(rand.NewSource(int64(iter*7919 + 13)))
		selected := selectVariant(pool, 60, 0, nil, weights, rng)
		if len(selected) != 60 {
			t.Fatalf("iter %d: len=%d want 60", iter, len(selected))
		}
		famCount := map[string]int{}
		subCount := map[string]int{}
		domCount := map[string]int{}
		archCount := map[string]int{}
		seen := map[uuid.UUID]bool{}
		for _, id := range selected {
			if seen[id] {
				t.Fatalf("iter %d: duplicate question %s", iter, id)
			}
			seen[id] = true
			c := byID[id]
			famCount[c.CommandFamily]++
			subCount[c.Subtopic]++
			domCount[domainKey(c.Domain)]++
			archCount[c.Archetype]++
		}
		for fam, cnt := range famCount {
			if cnt > 1 {
				t.Fatalf("iter %d: family %s count %d > 1", iter, fam, cnt)
			}
		}
		for sub, cnt := range subCount {
			if cnt > 2 {
				t.Fatalf("iter %d: subtopic %s count %d > 2", iter, sub, cnt)
			}
		}
		for d, q := range quotas {
			if diff := domCount[d] - q; diff > 3 || diff < -3 {
				t.Fatalf("iter %d: domain %s count %d quota %d diff %d", iter, d, domCount[d], q, diff)
			}
		}
		for _, arch := range []string{"cli-output", "multi-select", "troubleshooting"} {
			if archCount[arch] < 2 {
				t.Fatalf("iter %d: archetype %s count %d < 2", iter, arch, archCount[arch])
			}
		}
	}
}

func TestSelectVariantDeprioritizesRecent(t *testing.T) {
	pool := syntheticPool()
	recent := map[uuid.UUID]bool{}
	for i, c := range pool {
		if i < 500 {
			recent[c.ID] = true
		}
	}
	rng := rand.New(rand.NewSource(42))
	selected := selectVariant(pool, 40, 0, recent, nil, rng)
	if len(selected) != 40 {
		t.Fatalf("len=%d want 40", len(selected))
	}
	recentIn := 0
	for _, id := range selected {
		if recent[id] {
			recentIn++
		}
	}
	if recentIn > 0 {
		t.Fatalf("recent questions selected despite alternatives: %d", recentIn)
	}
}

func TestSelectVariantSmallPoolFills(t *testing.T) {
	pool := syntheticPool()[:8]
	rng := rand.New(rand.NewSource(7))
	selected := selectVariant(pool, 20, 0, nil, nil, rng)
	if len(selected) != 8 {
		t.Fatalf("len=%d want 8 (whole pool)", len(selected))
	}
}
