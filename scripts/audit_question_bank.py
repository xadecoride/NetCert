"""Аудит банка вопросов: классификация архетипов и семейств команд.

Вход: JSON-экспорт таблицы questions (см. команду psql в AUDIT_CONTENT.md).
Выход: статистика по экзаменам, доля словарных определений, топ семейств
команд с концентрацией примитивных вопросов (кандидаты на удаление в 092).

Запуск:
  docker compose exec -T postgres psql -U netcert -d netcert -Atc \
    "SELECT json_agg(row_to_json(q)) FROM (SELECT id, exam_id, question_type,
     body, explanation, blueprint_section FROM questions) q" > /tmp/qexport.json
  python3 scripts/audit_question_bank.py /tmp/qexport.json
"""

import json
import re
import sys
from collections import Counter, defaultdict

DEF_PATTERNS = [
    r"^What is the term for\b",
    r"^Which term describes\b",
    r"^Which statement best describes\b",
    r"^What does the (Junos|Cisco IOS|RouterOS) command\b",
    r"^Which command\b",
    r"^What does .+ represent\?$",
    r"^What is [A-Z][A-Za-z0-9 .\-]{1,30}\?$",
]
DEF_RE = re.compile("|".join(DEF_PATTERNS), re.I)

# Порядок важен: специфичные семейства раньше общих. Зеркалит CASE в миграции 091.
FAMILY_RULES = [
    (r"commit confirmed", "commit-confirmed"),
    (r"commit check", "commit-check"),
    (r"rollback", "rollback"),
    (r"rescue", "rescue-config"),
    (r"show interfaces terse", "show-interfaces-terse"),
    (r"show interfaces extensive", "show-interfaces-extensive"),
    (r"show ospf neighbor", "show-ospf-neighbor"),
    (r"show bgp summary", "show-bgp-summary"),
    (r"show ip route|show route\b", "show-route"),
    (r"show spanning-tree", "show-spanning-tree"),
    (r"policy-statement", "policy-statement"),
    (r"firewall filter", "firewall-filter"),
    (r"ospfv3", "ospfv3"),
    (r"\bospf\b", "ospf"),
    (r"\bbgp\b", "bgp"),
    (r"\bis-is\b", "isis"),
    (r"\bevpn\b", "evpn"),
    (r"\bvxlan\b", "vxlan"),
    (r"\bmpls\b", "mpls"),
    (r"\bldp\b", "ldp"),
    (r"\brsvp\b", "rsvp"),
    (r"\bvpls\b|l2vpn", "l2vpn"),
    (r"\bl3vpn\b|\bvrf\b", "l3vpn"),
    (r"\bdhcp\b", "dhcp"),
    (r"\bnat\b|masquerade", "nat"),
    (r"spanning-tree|\brstp\b|\bpvst\b", "spanning-tree"),
    (r"\blacp\b", "lacp"),
    (r"\bvlan\b|trunk", "vlan-trunking"),
    (r"\bvrrp\b", "vrrp"),
    (r"\bhsrp\b", "hsrp"),
    (r"\bdns\b", "dns"),
    (r"\bacl\b", "acl"),
    (r"static route", "static-routing"),
    (r"default route", "default-route"),
]
FAMILY_RES = [(re.compile(p, re.I), name) for p, name in FAMILY_RULES]
COMMAND_FAMILIES = {
    "commit-confirmed", "commit-check", "rollback", "rescue-config",
    "show-interfaces-terse", "show-interfaces-extensive", "show-ospf-neighbor",
    "show-bgp-summary", "show-route", "show-spanning-tree", "policy-statement",
    "firewall-filter",
}


def command_family(body: str) -> str:
    for rx, name in FAMILY_RES:
        if rx.search(body):
            return name
    return ""


def archetype(q: dict) -> str:
    body = q["body"] or ""
    if q["question_type"] in ("simlet", "topology"):
        return "cli-output"
    if q["question_type"] == "multiple-choice":
        return "multi-select"
    if DEF_RE.search(body.strip()):
        return "glossary"
    if re.search(r"policy-statement|firewall filter", body, re.I):
        return "config-debug"
    if re.search(r"most likely|stuck in|cannot reach|fails|reports|unreachable", body, re.I):
        return "troubleshooting"
    return "architecture-flow"


def main() -> None:
    rows = json.loads(open(sys.argv[1]).read())
    print(f"total questions: {len(rows)}")
    by_archetype = Counter(archetype(q) for q in rows)
    print("archetypes:", dict(by_archetype))

    fam_def = Counter()
    fam_all = Counter()
    dup_bodies = Counter()
    for q in rows:
        fam = command_family(q["body"] or "")
        if fam:
            fam_all[fam] += 1
            if archetype(q) == "glossary":
                fam_def[fam] += 1
        dup_bodies[(q["body"] or "").lower()] += 1

    print("\ndefinition(glossary) questions per command family (top 20):")
    for fam, n in fam_def.most_common(20):
        print(f"  {fam}: def={n} all={fam_all[fam]} command_family={fam in COMMAND_FAMILIES}")

    dups = {b: c for b, c in dup_bodies.items() if c > 1}
    print(f"\nduplicate bodies: {len(dups)}")
    for b, c in list(dups.items())[:10]:
        print(f"  x{c} {b[:80]}")

    # Кандидаты на удаление: glossary-вопросы по CLI-командам сверх 1 на семейство/экзамен
    per_exam_fam = defaultdict(list)
    for q in rows:
        if archetype(q) == "glossary":
            fam = command_family(q["body"] or "")
            if fam in COMMAND_FAMILIES:
                per_exam_fam[(q["exam_id"], fam)].append(q["id"])
    excess = {k: v[1:] for k, v in per_exam_fam.items() if len(v) > 1}
    print(f"\nCLI-family glossary excess (keep 1 per exam+family): "
          f"{sum(len(v) for v in excess.values())} questions in {len(excess)} groups")
    for (exam, fam), ids in sorted(excess.items(), key=lambda kv: -len(kv[1]))[:15]:
        print(f"  {exam[:8]} {fam}: delete {len(ids)} of {len(ids)+1}")


if __name__ == "__main__":
    main()
