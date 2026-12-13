"""Additive migration 089 from AUDIT_CONTENT.md additions (JNCIA gaps, ENT BGP depth, SP EVPN section).

Only new pool items are emitted (selected by exact term names / scenario markers).
Run from repo root: python3 scripts/generate_audit_additions.py
"""

import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from generators.common import (  # noqa: E402
    EXAMS,
    make_simlet,
    make_single_choice,
    pick_n,
    question_to_sql,
    shuffle_options,
    unique_questions,
)
from generators.junos_pools import (  # noqa: E402
    JNCIA_SCENARIOS,
    JNCIA_SECTIONS,
    JNCIA_TERMS,
)
from generators.jncip_pools import (  # noqa: E402
    JNCIP_ENT_SCENARIOS,
    JNCIP_ENT_SECTIONS,
    JNCIP_ENT_TERMS,
    JNCIP_SP_SCENARIOS,
    JNCIP_SP_SECTIONS,
    JNCIP_SP_TERMS,
)

MIGRATIONS_DIR = Path(__file__).resolve().parents[1] / "backend" / "migrations"

JNCIA_NEW_TERMS = [
    "Microkernel architecture",
    "RE-VM",
    "Packet forwarding engine",
    "Ingress processing",
    "Egress processing",
    "Shell mode",
    "Help command",
    "Question mark help",
    "Command completion",
    "Configure exclusive",
    "Configuration hierarchy",
    "Factory-default reset",
    "Rescue save",
]
JNCIA_NEW_SCENARIO_MARKERS = []
JNCIA_NEW_SIMLET_QUESTIONS = []
ENT_NEW_TERMS = ["BGP graceful restart", "BGP multipath", "AIGP", "Route target constraint", "BGP FSM"]
ENT_NEW_SCENARIO_MARKERS = []
SP_NEW_TERMS = ["EVPN", "VXLAN", "VTEP", "L2VNI", "L3VNI", "ARP suppression"]
SP_NEW_SCENARIO_MARKERS = ["An SP customer needs Layer 2 connectivity", "Routed traffic between two tenant subnets"]


def term_questions(exam_slug, pool, sections, new_term_names, rng):
    exam = EXAMS[exam_slug]
    by_term = {t: (d, s) for t, d, s in pool}
    out = []
    for name in new_term_names:
        assert name in by_term, f"term not in pool: {name}"
        definition, section_key = by_term[name]
        section, weight = sections[section_key]
        same_section_terms = [t for t, _, s in pool if s == section_key and t != name]
        same_section_defs = [d for _, d, s in pool if s == section_key and d != definition]

        body1 = f"What is the term for {definition.lower().rstrip('.')}?"
        wrongs = pick_n(same_section_terms, rng, 3, exclude=name)
        options, _ = shuffle_options([(name, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(exam, body1, options, f"{name}: {definition}", section, weight, 2, "remember"))

        body2 = f"Which statement best describes {name}?"
        wrongs2 = pick_n(same_section_defs, rng, 3, exclude=definition)
        options2, _ = shuffle_options([(definition, True)] + [(w, False) for w in wrongs2], rng)
        out.append(make_single_choice(exam, body2, options2, f"{name}: {definition}", section, weight, 2, "remember"))
    return out


def scenario_questions(exam_slug, pool, sections, markers, rng):
    exam = EXAMS[exam_slug]
    selected = [item for item in pool if any(item[0].startswith(m) for m in markers)]
    assert len(selected) == len(markers), (len(selected), len(markers))
    all_results = [r for _, _, r, _ in pool]
    out = []
    for scenario, condition, result, section_key in selected:
        section, weight = sections[section_key]
        body = f"{scenario}\n{condition}\nWhat is the most likely result or action?"
        wrongs = pick_n(all_results, rng, 3, exclude=result)
        options, _ = shuffle_options([(result, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(
            exam, body, options,
            f"Given {scenario} and {condition}, the result is: {result}",
            section, weight, 3, "analyze",
        ))
    return out


def migration_sql(questions):
    lines = ["-- +goose Up", ""]
    for i, q in enumerate(questions):
        lines.append(question_to_sql(q, i))
        lines.append("")
    lines.append("-- +goose Down")
    lines.append("-- +goose StatementBegin")
    ids = ", ".join(f"'{q.id}'" for q in questions)
    lines.append(f"DELETE FROM questions WHERE id IN ({ids});")
    lines.append("-- +goose StatementEnd")
    return "\n".join(lines) + "\n"


def main():
    rng = random.Random(42)

    jncia_qs = []
    jncia_qs += term_questions("jncia-junos", JNCIA_TERMS, JNCIA_SECTIONS, JNCIA_NEW_TERMS, rng)
    jncia_qs = unique_questions(jncia_qs)
    assert len(jncia_qs) == 26, len(jncia_qs)

    ent_qs = term_questions("jncip-ent", JNCIP_ENT_TERMS, JNCIP_ENT_SECTIONS, ENT_NEW_TERMS, rng)
    ent_qs = unique_questions(ent_qs)
    assert len(ent_qs) == 10, len(ent_qs)

    sp_qs = []
    sp_qs += term_questions("jncip-sp", JNCIP_SP_TERMS, JNCIP_SP_SECTIONS, SP_NEW_TERMS, rng)
    sp_qs += scenario_questions("jncip-sp", JNCIP_SP_SCENARIOS, JNCIP_SP_SECTIONS, SP_NEW_SCENARIO_MARKERS, rng)
    sp_qs = unique_questions(sp_qs)
    assert len(sp_qs) == 14, len(sp_qs)

    (MIGRATIONS_DIR / "089_audit_additions.sql").write_text(migration_sql(jncia_qs + ent_qs + sp_qs))
    print(f"089_audit_additions.sql: JNCIA {len(jncia_qs)} + ENT {len(ent_qs)} + SP {len(sp_qs)} = {len(jncia_qs) + len(ent_qs) + len(sp_qs)} questions")


if __name__ == "__main__":
    main()
