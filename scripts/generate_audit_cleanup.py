"""Миграция 088: хирургическое удаление некачественных вопросов по итогам аудита.

Удаляет ровно два вопроса CCNA:
1. Дубль тела "Which data format is native to NETCONF?" (вторая копия).
2. Предметное определение TFTP - тема убрана из CCNA v2.0 (заменена SFTP/SCP).

Down повторно вставляет удалённые строки (снапшот из БД на момент генерации).
Запуск: сначала экспортируйте строки в JSON (см. AUDIT_CONTENT.md), затем:
python3 scripts/generate_audit_cleanup.py /tmp/opencode/audit-delete-rows.json
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from generators.common import Question, question_to_sql  # noqa: E402

DELETE_IDS = [
    "1f335570-ddb6-543d-881a-12d855817063",  # дубль NETCONF
    "0126fa17-e706-51f7-bc24-3ff62e1a5049",  # TFTP definition (removed in v2.0)
]


def main() -> None:
    src = Path(sys.argv[1])
    rows = json.loads(src.read_text())
    by_id = {r["id"]: r for r in rows}
    assert set(by_id) == set(DELETE_IDS), (set(by_id) ^ set(DELETE_IDS))

    lines = [
        "-- +goose Up",
        "-- Аудит контента (AUDIT_CONTENT.md): удаление дубля и устаревшего TFTP-вопроса CCNA.",
        "-- +goose StatementBegin",
        f"DELETE FROM questions WHERE id = '{DELETE_IDS[0]}'; -- дубль тела вопроса про NETCONF",
        "-- +goose StatementEnd",
        "-- +goose StatementBegin",
        f"DELETE FROM questions WHERE id = '{DELETE_IDS[1]}'; -- TFTP убран из CCNA v2.0 (SFTP/SCP)",
        "-- +goose StatementEnd",
        "",
        "-- +goose Down",
    ]
    for i, qid in enumerate(DELETE_IDS):
        r = by_id[qid]
        q = Question(
            id=r["id"],
            exam_id=r["exam_id"],
            track_id=r["track_id"],
            question_type=r["question_type"],
            difficulty=r["difficulty"],
            bloom_level=r["bloom_level"],
            body=r["body"],
            options=r["options"],
            explanation=r["explanation"],
            reference_urls=r["reference_urls"],
            blueprint_section=r["blueprint_section"],
            blueprint_weight=r["blueprint_weight"],
            content_hash=r["content_hash"],
            is_active=r.get("is_active", True),
        )
        lines.append(question_to_sql(q, i))
        lines.append("")
    out = Path(__file__).resolve().parents[1] / "backend" / "migrations" / "088_audit_cleanup_deletions.sql"
    out.write_text("\n".join(lines) + "\n")
    print("wrote", out)


if __name__ == "__main__":
    main()
