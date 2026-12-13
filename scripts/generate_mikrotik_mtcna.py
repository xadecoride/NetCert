"""Emit migration 090: MikroTik track + MTCNA exam + question bank.

Idempotent: track/exam inserts use ON CONFLICT DO NOTHING, questions use
ON CONFLICT (id) DO NOTHING and are preceded by a DELETE by exam_id so
re-running this generator reproduces the same bank.
Run from the repository root: python3 scripts/generate_mikrotik_mtcna.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from generators.common import EXAMS, question_to_sql  # noqa: E402
from generators.mikrotik import generate_mtcna  # noqa: E402

TRACK_ID = "a0000000-0000-0000-0000-000000000008"
EXAM_ID = "b0000000-0000-0000-0000-000000000031"


def stmt(sql: str) -> str:
    return f"-- +goose StatementBegin\n{sql}\n-- +goose StatementEnd"


def main() -> None:
    exam = EXAMS["mtcna"]
    questions = generate_mtcna(total=120, seed=42)
    assert len(questions) == 120, len(questions)

    up = [
        "-- +goose Up",
        "-- Новый вендор MikroTik: расширяем CHECK-ограничения tracks.vendor и exams.level.",
        stmt("ALTER TABLE tracks DROP CONSTRAINT IF EXISTS tracks_vendor_check;"),
        stmt("ALTER TABLE tracks ADD CONSTRAINT tracks_vendor_check CHECK (vendor IN ('juniper','cisco','mikrotik'));"),
        stmt("ALTER TABLE exams DROP CONSTRAINT IF EXISTS exams_level_check;"),
        stmt("ALTER TABLE exams ADD CONSTRAINT exams_level_check CHECK (level IN ('JNCIA','JNCIS','JNCIP','JNCIE','CCNA','CCNP','CCIE','MTCNA'));"),
        stmt(
            "INSERT INTO tracks (id, slug, vendor, name, description, sort_order) VALUES "
            "('a0000000-0000-0000-0000-000000000008', 'mikrotik', 'mikrotik', 'MikroTik', "
            "'RouterOS routing, firewall, wireless and VPN fundamentals.', 6) "
            "ON CONFLICT (id) DO NOTHING;"
        ),
        stmt(
            "INSERT INTO exams (id, track_id, code, name, level, duration_minutes, total_questions, passing_score, blueprint_url, is_active) VALUES "
            f"('{EXAM_ID}', '{TRACK_ID}', 'MTCNA', 'MikroTik Certified Network Associate (MTCNA)', 'MTCNA', 60, 120, 60, 'https://mikrotik.com/training', true) "
            "ON CONFLICT (id) DO NOTHING;"
        ),
        stmt(f"DELETE FROM questions WHERE exam_id = '{EXAM_ID}';"),
        "",
    ]
    for i, q in enumerate(questions):
        up.append(question_to_sql(q, i))
        up.append("")

    down = [
        "-- +goose Down",
        stmt(f"DELETE FROM questions WHERE exam_id = '{EXAM_ID}';"),
        stmt(f"DELETE FROM exams WHERE id = '{EXAM_ID}';"),
        stmt(f"DELETE FROM tracks WHERE id = '{TRACK_ID}';"),
        stmt("ALTER TABLE exams DROP CONSTRAINT IF EXISTS exams_level_check;"),
        stmt("ALTER TABLE exams ADD CONSTRAINT exams_level_check CHECK (level IN ('JNCIA','JNCIS','JNCIP','JNCIE','CCNA','CCNP','CCIE'));"),
        stmt("ALTER TABLE tracks DROP CONSTRAINT IF EXISTS tracks_vendor_check;"),
        stmt("ALTER TABLE tracks ADD CONSTRAINT tracks_vendor_check CHECK (vendor IN ('juniper','cisco'));"),
    ]

    out = Path(__file__).resolve().parents[1] / "backend" / "migrations" / "090_mikrotik_mtcna.sql"
    out.write_text("\n".join(up + down) + "\n")
    print(f"wrote {out} ({len(questions)} questions)")


if __name__ == "__main__":
    main()
