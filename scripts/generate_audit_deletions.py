"""Миграция 092: удаление избыточных словарных вопросов по CLI-командам.

Правило (AUDIT_CONTENT.md, фаза 2): на (экзамен, command_family из CLI-набора)
оставляем 1 глоссарный вопрос с самым длинным объяснением, остальные удаляем.
Down повторно вставляет удалённые строки (снапшот из БД).

Требует запущенного стека (docker compose exec postgres). Запуск из корня репо:
  python3 scripts/generate_audit_deletions.py
"""

import json
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from audit_question_bank import COMMAND_FAMILIES, archetype, command_family  # noqa: E402
from generators.common import Question, question_to_sql  # noqa: E402


def psql_json(sql: str):
    out = subprocess.run(
        ["docker", "compose", "exec", "-T", "postgres", "psql", "-U", "netcert", "-d", "netcert", "-Atc", sql],
        capture_output=True, text=True, check=True,
    )
    return json.loads(out.stdout)


def main() -> None:
    rows = psql_json(
        "SELECT json_agg(row_to_json(q)) FROM "
        "(SELECT id, exam_id, question_type, body, explanation FROM questions) q;"
    )
    groups = defaultdict(list)
    for q in rows:
        if archetype(q) != "glossary":
            continue
        fam = command_family(q["body"] or "")
        if fam in COMMAND_FAMILIES:
            groups[(q["exam_id"], fam)].append(q)

    delete_ids = []
    for _key, items in sorted(groups.items()):
        if len(items) <= 1:
            continue
        items_sorted = sorted(items, key=lambda q: (-len(q["explanation"] or ""), q["id"]))
        delete_ids.extend(q["id"] for q in items_sorted[1:])
    delete_ids.sort()
    print(f"deleting {len(delete_ids)} questions")

    full = psql_json(
        "SELECT json_agg(row_to_json(q)) FROM (SELECT * FROM questions WHERE id IN ("
        + ",".join(f"'{i}'" for i in delete_ids)
        + ")) q;"
    )
    by_id = {r["id"]: r for r in full}

    lines = [
        "-- +goose Up",
        "-- Аудит контента: избыточные глоссарные вопросы по CLI-командам (кап 1 на семейство).",
    ]
    for qid in delete_ids:
        lines.append("-- +goose StatementBegin")
        lines.append(f"DELETE FROM questions WHERE id = '{qid}';")
        lines.append("-- +goose StatementEnd")
    lines.append("")
    lines.append("-- +goose Down")
    for i, qid in enumerate(delete_ids):
        r = by_id[qid]
        q = Question(
            archetype="glossary",
            command_family=command_family(r["body"] or ""),
            id=r["id"], exam_id=r["exam_id"], track_id=r["track_id"],
            question_type=r["question_type"], difficulty=r["difficulty"],
            bloom_level=r["bloom_level"], body=r["body"], options=r["options"],
            explanation=r["explanation"], reference_urls=r["reference_urls"],
            blueprint_section=r["blueprint_section"], blueprint_weight=r["blueprint_weight"],
            content_hash=r["content_hash"], is_active=r.get("is_active", True),
        )
        lines.append(question_to_sql(q, i))
        lines.append("")
    out = Path(__file__).resolve().parents[1] / "backend" / "migrations" / "092_audit_glossary_dedup.sql"
    out.write_text("\n".join(lines) + "\n")
    print("wrote", out)


if __name__ == "__main__":
    main()
