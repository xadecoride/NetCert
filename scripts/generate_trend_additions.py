"""Additive question migrations from confirmed trend additions in the pools.

- 086_ccna_v2_additions.sql: CCNA v2.0 blueprint additions (OSPFv3 depth,
  FHRP virtual-MAC/status reading, predictive/generative AI + AI output
  validation, DNS preference values), expanded in ccna_pools.py.
- 087_jncip_trend_additions.sql: EVPN-VXLAN depth for JNCIP-ENT section 6.0
  and SRv6 awareness under JNCIP-SP section 4.0 (MPLS evolution).

Unlike generate_quality_questions.py (which rewrites 077-080 wholesale),
this emits only the new questions, mirroring the standalone 082 script:
Up inserts with ON CONFLICT (id) DO NOTHING, Down deletes by explicit ID list.
Run from the repository root: python3 scripts/generate_trend_additions.py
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
from generators.ccna_pools import (  # noqa: E402
    CCNA_SCENARIOS,
    CCNA_SECTIONS,
    CCNA_SIMLETS,
    CCNA_TERMS,
)
from generators.jncip_pools import (  # noqa: E402
    JNCIP_ENT_COMMANDS,
    JNCIP_ENT_SCENARIOS,
    JNCIP_ENT_SECTIONS,
    JNCIP_ENT_TERMS,
    JNCIP_SP_SCENARIOS,
    JNCIP_SP_SECTIONS,
    JNCIP_SP_TERMS,
)

MIGRATIONS_DIR = Path(__file__).resolve().parents[1] / "backend" / "migrations"

CCNA_NEW_TERMS = [
    "OSPFv3 link-local adjacency",
    "OSPFv3 address family",
    "OSPFv3 DR/BDR election",
    "HSRP v1 virtual MAC",
    "HSRP v2 virtual MAC",
    "VRRP virtual MAC",
    "Generative AI",
    "Predictive AI",
    "AI output validation",
    "Power over Ethernet (PoE)",
    "MX preference value",
]
CCNA_NEW_SCENARIO_MARKERS = [
    "Two routers attempt an OSPFv3 adjacency",
    "OSPFv3 neighbors are stuck in EXSTART",
    "Two routers in one HSRP group both claim",
    "Traffic to the default gateway fails intermittently after an FHRP change",
    "Outbound email to a partner domain is rejected",
    "An application works over IPv4 but fails when clients prefer IPv6",
    "An agentic AI assistant recommends shutting down a trunk interface",
    "An AI network assistant drafts a change moving a static route",
    "A prompt asks an external AI tool to analyze a full production routing table",
    "A newly installed wireless access point does not power on",
]
CCNA_NEW_SIMLET_QUESTIONS = [
    "Which routing protocol produced this neighbor output?",
    "Which router forwards traffic for virtual router 10?",
]
ENT_NEW_TERMS = ["L2VNI", "L3VNI", "Symmetric IRB", "Ingress replication", "ARP suppression"]
ENT_NEW_SCENARIO_MARKERS = [
    "An EVPN tenant subnet cannot route between VLANs",
    "Broadcast traffic floods unexpectedly in an EVPN fabric",
]
SP_NEW_TERMS = ["Segment Routing", "SRH", "SID", "SRv6", "Locator", "End behavior"]
SP_NEW_SCENARIO_MARKERS = ["A provider migrates an L3VPN from SR-MPLS to SRv6"]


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


def ccna_simlet_questions(rng):
    exam = EXAMS["ccna"]
    selected = [item for item in CCNA_SIMLETS if item[1] in CCNA_NEW_SIMLET_QUESTIONS]
    assert len(selected) == len(CCNA_NEW_SIMLET_QUESTIONS)
    out = []
    for output, question, options, explanation, section_key in selected:
        section, weight = CCNA_SECTIONS[section_key]
        opts = list(options)
        rng.shuffle(opts)
        out.append(make_simlet(exam, question, output, opts, explanation, section, weight, 4, "analyze"))
    return out


def ent_command_question(rng):
    exam = EXAMS["jncip-ent"]
    cmd, desc, section_key = next(c for c in JNCIP_ENT_COMMANDS if c[0] == "show evpn instance")
    section, weight = JNCIP_ENT_SECTIONS[section_key]
    correct = desc.capitalize()
    wrongs = pick_n([d for _, d, _ in JNCIP_ENT_COMMANDS if d != desc], rng, 3, exclude=correct)
    options, _ = shuffle_options([(correct, True)] + [(w, False) for w in wrongs], rng)
    return make_single_choice(
        exam, f"What does the Junos command '{cmd}' do?", options,
        f"'{cmd}' {desc}.", section, weight, 3, "understand",
    )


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

    ccna_qs = []
    ccna_qs += term_questions("ccna", CCNA_TERMS, CCNA_SECTIONS, CCNA_NEW_TERMS, rng)
    ccna_qs += scenario_questions("ccna", CCNA_SCENARIOS, CCNA_SECTIONS, CCNA_NEW_SCENARIO_MARKERS, rng)
    ccna_qs += ccna_simlet_questions(rng)
    ccna_qs = unique_questions(ccna_qs)
    assert len(ccna_qs) == 34, len(ccna_qs)

    ent_qs = []
    ent_qs += term_questions("jncip-ent", JNCIP_ENT_TERMS, JNCIP_ENT_SECTIONS, ENT_NEW_TERMS, rng)
    ent_qs += scenario_questions("jncip-ent", JNCIP_ENT_SCENARIOS, JNCIP_ENT_SECTIONS, ENT_NEW_SCENARIO_MARKERS, rng)
    ent_qs.append(ent_command_question(rng))
    ent_qs = unique_questions(ent_qs)
    assert len(ent_qs) == 13, len(ent_qs)

    sp_qs = []
    sp_qs += term_questions("jncip-sp", JNCIP_SP_TERMS, JNCIP_SP_SECTIONS, SP_NEW_TERMS, rng)
    sp_qs += scenario_questions("jncip-sp", JNCIP_SP_SCENARIOS, JNCIP_SP_SECTIONS, SP_NEW_SCENARIO_MARKERS, rng)
    sp_qs = unique_questions(sp_qs)
    assert len(sp_qs) == 13, len(sp_qs)

    (MIGRATIONS_DIR / "086_ccna_v2_additions.sql").write_text(migration_sql(ccna_qs))
    (MIGRATIONS_DIR / "087_jncip_trend_additions.sql").write_text(migration_sql(ent_qs + sp_qs))
    print(f"086_ccna_v2_additions.sql: {len(ccna_qs)} questions")
    print(f"087_jncip_trend_additions.sql: {len(ent_qs)} ENT + {len(sp_qs)} SP = {len(ent_qs) + len(sp_qs)} questions")


if __name__ == "__main__":
    main()
