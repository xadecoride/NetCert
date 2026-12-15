"""Миграция 093: глубокие сценарные вопросы (AUDIT_CONTENT.md, фаза 3).

Тела берутся из пулов (scenario+condition), правильный ответ - result пула,
дистракторы и объяснения - ручные в этом скрипте (объяснение разбирает
каждый неправильный вариант по имени). Таксономия задаётся явно.
Запуск из корня репо: python3 scripts/generate_deep_questions.py
"""

import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from generators.common import EXAMS, make_simlet, make_single_choice, question_to_sql, shuffle_options, unique_questions  # noqa: E402
from generators.ccna_pools import CCNA_SCENARIOS, CCNA_SECTIONS, CCNA_SIMLETS  # noqa: E402
from generators.jncip_pools import JNCIP_ENT_SCENARIOS, JNCIP_ENT_SECTIONS, JNCIP_SP_SCENARIOS, JNCIP_SP_SECTIONS  # noqa: E402
from generators.junos_pools import JNCIA_SCENARIOS, JNCIA_SECTIONS, JNCIA_SIMLETS  # noqa: E402

# (marker, family, archetype, subtopic, wrongs[3], explanation)
JNCIA_DEEP = [
    (
        "An engineer applies a firewall change over SSH using 'commit confirmed 5'.",
        "commit-confirmed", "troubleshooting", "junos-commit-rollback",
        [
            "The change stays active permanently because commit confirmed auto-confirms on connection loss",
            "The engineer must run 'rollback 0' manually before the timer expires to keep the change",
            "Junos deletes the candidate configuration but keeps the active one unchanged regardless of timers",
        ],
        "Correct: Junos automatically rolls back to the previous active configuration when the confirmation timer expires without a confirming commit — that is the safety purpose of commit confirmed. "
        "Wrong 1: connection loss does the opposite — the timer expiring is exactly what triggers the automatic rollback. "
        "Wrong 2: rollback 0 only stages an older config into the candidate; nothing needs manual rollback here because the device already reverted, and manual rollback would not 'keep' the failed change. "
        "Wrong 3: the candidate is not deleted by the timer; the active config is restored from the previous committed version while the candidate remains for inspection.",
    ),
    (
        "After a failed commit, an engineer loads 'rollback 2' into the candidate configuration.",
        "rollback", "troubleshooting", "junos-commit-rollback",
        [
            "The rolled-back configuration becomes active immediately without a commit",
            "Rollback 2 loads the factory-default configuration into the candidate",
            "The candidate is discarded and only the rescue configuration can be activated",
        ],
        "Correct: the engineer must still commit the candidate for the rolled-back configuration to become active — rollback only replaces candidate contents. "
        "Wrong 1: nothing in Junos changes the active config without a commit (or commit synchronize); staging is not activation. "
        "Wrong 2: rollback 2 selects the committed configuration from two commits ago, not the factory defaults (that is load factory-default). "
        "Wrong 3: rollback does not discard the candidate; it loads a previous committed version into it, and the rescue config is a separate saved known-good copy.",
    ),
    (
        "A routing policy has two terms: the first matches protocol static",
        "policy-statement", "config-debug", "routing-policy-flow",
        [
            "Evaluation stops at the first term and the route is accepted immediately",
            "The route is rejected because a non-terminating first term cannot be followed by accept",
            "Both terms must match before any action is applied to the route",
        ],
        "Correct: 'then next term' is non-terminating — its actions apply, then evaluation continues to the second term, which accepts the route. "
        "Wrong 1: next term explicitly does not terminate evaluation; acceptance happens at the second term, not the first. "
        "Wrong 2: a following accept term is the normal pattern after a non-terminating term; nothing here rejects the route. "
        "Wrong 3: Junos policy terms are evaluated in order and actions apply per matching term — 'both terms must match' describes a single term's multiple from conditions, not term sequencing.",
    ),
]

CCNA_DEEP = [
    (
        "A BGP session is Established but no routes are installed in the RIB.",
        "bgp", "troubleshooting", "bgp-next-hop",
        [
            "The BGP session must be reset so the neighbors re-exchange capabilities",
            "Routes are installed but hidden by the NEXT_HOP_SELF default",
            "OSPF and BGP cannot run on the same router without redistribution",
        ],
        "Correct: BGP validates next-hop reachability through the IGP before installing a path; an unreachable next hop means zero installed prefixes despite an Established session. "
        "Wrong 1: capability exchange already succeeded (session is Established); resetting the session will not make the next hop reachable. "
        "Wrong 2: NEXT_HOP_SELF rewriting is an outbound advertisement knob and does not hide routes from the local RIB. "
        "Wrong 3: OSPF and BGP coexist routinely — BGP next hops are normally resolved via the IGP, and that is exactly the mechanism failing here.",
    ),
    (
        "Two routers attempt an OSPFv3 adjacency on one link.",
        "ospfv3", "troubleshooting", "ospf-adjacency",
        [
            "OSPFv3 forms adjacencies over IPv4 addresses, so the IPv6 link-local mismatch is irrelevant",
            "The routers need identical router IDs to form an adjacency",
            "Authentication mismatch on the interface prevents any OSPFv3 adjacency by default",
        ],
        "Correct: OSPFv3 neighbors must run the same address family; IPv6-only on one side and IPv4-only on the other never progresses past Init. "
        "Wrong 1: OSPFv3 adjacencies form over IPv6 link-local source addresses; family mismatch is precisely the failure. "
        "Wrong 2: router IDs must be unique in the domain, not identical — identical router IDs also break adjacency. "
        "Wrong 3: authentication is not configured by default in this scenario; the stated mismatch is the address family, and it alone explains the stuck state.",
    ),
]

ENT_DEEP = [
    (
        "An import policy on an eBGP session rejects all routes from a peer.",
        "policy-statement", "config-debug", "routing-policy-flow",
        [
            "LOCAL_PREF on the inbound routes is too low, so they are rejected",
            "The peer is in the wrong AS, so BGP refuses all its routes",
            "NEXT_HOP_SELF is missing, so imported routes are discarded",
        ],
        "Correct: Junos stops at the first terminating term — a 'then reject' term matching the peer prefix drops those routes at import before any later accept term is evaluated. "
        "Wrong 1: LOCAL_PREF is applied by the receiving side's policy after import acceptance; it never causes rejection, and eBGP-learned routes carry no incoming LOCAL_PREF by default. "
        "Wrong 2: a peer AS mismatch would prevent the session from establishing at all, not selectively reject routes on an established session. "
        "Wrong 3: NEXT_HOP_SELF affects outbound advertisement, not inbound route acceptance.",
    ),
    (
        "Two BGP paths to the same prefix have equal LOCAL_PREF and AS_PATH length.",
        "bgp", "architecture-flow", "bgp-path-selection",
        [
            "The path with the lower MED always wins regardless of neighboring AS",
            "The path with the higher router ID of the neighbor always wins at the MED step",
            "MED is compared before LOCAL_PREF in the best-path algorithm",
        ],
        "Correct: MED is compared only between paths first received from the same neighboring AS (unless bgp always-compare-med is set); with different neighbor ASes that step is skipped and later tie-breakers decide. "
        "Wrong 1: unconditional MED comparison is exactly the non-default behavior that must be explicitly enabled. "
        "Wrong 2: neighbor router ID is a late tie-breaker (oldest eBGP path / lowest neighbor address), reached only after MED and other steps. "
        "Wrong 3: LOCAL_PREF is evaluated near the start of best-path selection, before MED — the scenario states LOCAL_PREF is already equal.",
    ),
]

SP_DEEP = [
    (
        "Two IS-IS routers on a broadcast segment cannot form an L2 adjacency.",
        "isis", "troubleshooting", "isis-levels",
        [
            "The routers need identical NETs to form any IS-IS adjacency",
            "DIS election failure prevents Level-2 adjacency on broadcast media",
            "Wide metrics must be enabled before Level-2 adjacency can form",
        ],
        "Correct: a Level-1-only router and a Level-2-expecting router do not form an L2 adjacency — IS levels must overlap for the adjacency in question. "
        "Wrong 1: NETs must be unique per router; identical NETs break adjacency rather than enable it. "
        "Wrong 2: DIS election happens per level on broadcast media after adjacency formation begins; it does not block L2 adjacency between mismatched levels. "
        "Wrong 3: wide metrics change metric encoding, not whether levels can form an adjacency.",
    ),
    (
        "A CE route is advertised by PE1 but never appears on PE2.",
        "l3vpn", "troubleshooting", "l3vpn-route-targets",
        [
            "The CE route was rejected by PE2's import policy terms matching communities",
            "PE2 lacks a route to PE1's loopback, so BGP sessions are down",
            "The route distinguisher on PE2 is set to zero, hiding all VPN routes",
        ],
        "Correct: VPN routes are imported only where an import route-target matches the export route-target; mismatched RTs silently hide the route on the remote PE. "
        "Wrong 1: a community-matching import policy is a possible cause in general, but the stated facts isolate the RT mismatch — and RT checking happens as part of VPN import before customer policies apply per-VRF. "
        "Wrong 2: if PE loopbacks were unreachable, the MP-BGP session itself would be down and no VPN routes would exchange at all, contrary to the single-route symptom. "
        "Wrong 3: an RD of 0 is a valid (if uncommon) distinguisher; RDs affect route uniqueness, not import eligibility — route-targets do.",
    ),
]

SIMLETS_DEEP = [
    ("jncia-junos", JNCIA_SIMLETS, JNCIA_SECTIONS, "What is the state of the ge-0/0/1 interface?",
     "show-interfaces-terse", "cli-output", "interface-state-reading",
     " Admin up + Link down means the interface is enabled but has no physical signal (cable/fiber or far-end shutdown); it is not an administrative shutdown, which would show Admin down. The 'up/up with an IP address' option is wrong because Proto is down and no inet address is assigned to ge-0/0/1.0."),
    ("ccna", CCNA_SIMLETS, CCNA_SECTIONS, "Which neighbor is not exchanging routes with this router?",
     "show-bgp-summary", "cli-output", "bgp-neighbor-state",
     " State Idle with zero messages means the TCP/BGP session was never established; the Established peer advertising 25 prefixes is healthy, so the local AS and addressing on that segment are fine."),
]


def find_scenario(pool, marker):
    for item in pool:
        if item[0].startswith(marker):
            return item
    raise AssertionError(f"scenario not found: {marker[:50]}")


def deep_group(exam_slug, pool, sections, items, rng):
    out = []
    for marker, family, arch, subtopic, wrongs, explanation in items:
        scenario, condition, result, section_key = find_scenario(pool, marker)
        section, weight = sections[section_key]
        body = f"{scenario}\n{condition}\nWhat is the most likely result or action?"
        options, _ = shuffle_options([(result, True)] + [(w, False) for w in wrongs], rng)
        out.append(make_single_choice(
            EXAMS[exam_slug], body, options, explanation, section, weight, 3, "analyze",
            subtopic=subtopic, command_family=family, archetype=arch,
        ))
    return out


def deep_simlets(rng):
    out = []
    for exam_slug, pool, sections, marker, family, arch, subtopic, extra in SIMLETS_DEEP:
        output, question, options, explanation, section_key = next(it for it in pool if it[1] == marker)
        section, weight = sections[section_key]
        opts = list(options)
        rng.shuffle(opts)
        out.append(make_simlet(
            EXAMS[exam_slug], question, output, opts, explanation + extra, section, weight, 4, "analyze",
            subtopic=subtopic, command_family=family, archetype=arch,
        ))
    return out


def main() -> None:
    rng = random.Random(42)
    questions = []
    questions += deep_group("jncia-junos", JNCIA_SCENARIOS, JNCIA_SECTIONS, JNCIA_DEEP, rng)
    questions += deep_group("ccna", CCNA_SCENARIOS, CCNA_SECTIONS, CCNA_DEEP, rng)
    questions += deep_group("jncip-ent", JNCIP_ENT_SCENARIOS, JNCIP_ENT_SECTIONS, ENT_DEEP, rng)
    questions += deep_group("jncip-sp", JNCIP_SP_SCENARIOS, JNCIP_SP_SECTIONS, SP_DEEP, rng)
    questions += deep_simlets(rng)
    questions = unique_questions(questions)
    assert len(questions) == 11, len(questions)

    lines = ["-- +goose Up", "-- Глубокие сценарные вопросы по итогам аудита (AUDIT_CONTENT.md).", ""]
    for i, q in enumerate(questions):
        lines.append(question_to_sql(q, i))
        lines.append("")
    lines.append("-- +goose Down")
    lines.append("-- +goose StatementBegin")
    ids = ", ".join(f"'{q.id}'" for q in questions)
    lines.append(f"DELETE FROM questions WHERE id IN ({ids});")
    lines.append("-- +goose StatementEnd")
    out = Path(__file__).resolve().parents[1] / "backend" / "migrations" / "093_deep_scenarios.sql"
    out.write_text("\n".join(lines) + "\n")
    print(f"wrote {out} ({len(questions)} questions)")


if __name__ == "__main__":
    main()
