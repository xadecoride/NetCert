-- +goose Up
-- +goose StatementBegin

-- ============================================================
-- Migration 085: непрозрачные токены доступа (вместо email/паролей)
-- ============================================================
-- Единственный идентификатор пользователя — производный от токена
-- user_id (hex SHA-256, 64 символа). В БД хранится только верификатор
-- токена, сам токен — нет. Таблица users (email/пароли/OAuth) удаляется,
-- а user_id в зависимых таблицах становится TEXT и ссылается на auth_tokens.
--
-- Данные старых аккаунтов (attempts/lab_submissions/study_progress/…)
-- принадлежат пользователям, которые больше не могут аутентифицироваться
-- (JWT-схема отменена, отображения email→токен не существует), поэтому
-- эти таблицы очищаются. Контент экзаменов/вопросов не затрагивается.

-- 1. Снимаем все FK на users(id) (имена констрейнтов генерируются автоматически)
DO $$
DECLARE r record;
BEGIN
    FOR r IN
        SELECT con.conname AS conname, rel.relname AS tbl
        FROM pg_constraint con
        JOIN pg_class rel ON rel.oid = con.conrelid
        JOIN pg_class ref ON ref.oid = con.confrelid
        WHERE con.contype = 'f' AND ref.relname = 'users'
    LOOP
        EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I', r.tbl, r.conname);
    END LOOP;
END $$;

-- 2. user_id: UUID → TEXT во всех зависимых таблицах
ALTER TABLE attempts      ALTER COLUMN user_id TYPE TEXT USING user_id::text;
ALTER TABLE attempt_reviews ALTER COLUMN user_id TYPE TEXT USING user_id::text;
ALTER TABLE user_progress ALTER COLUMN user_id TYPE TEXT USING user_id::text;
ALTER TABLE lab_submissions ALTER COLUMN user_id TYPE TEXT USING user_id::text;
ALTER TABLE study_progress  ALTER COLUMN user_id TYPE TEXT USING user_id::text;

-- 3. Легаси-строки старых пользователей недоступны новой схеме — очищаем
TRUNCATE attempt_answers, attempt_reviews, attempts,
         user_progress, lab_submissions, study_progress CASCADE;

-- 4. Токены: только верификатор (hex), сам токен в БД не хранится
CREATE TABLE auth_tokens (
    user_id       TEXT PRIMARY KEY CHECK (char_length(user_id) = 64),
    token_verifier TEXT NOT NULL UNIQUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_used_at  TIMESTAMPTZ,
    revoked_at    TIMESTAMPTZ
);

-- 5. explanation_telemetry: таблица использовалась репозиторием, но активной
--    миграцией создана не была (только архивная 007) — создаём с TEXT user_id
CREATE TABLE IF NOT EXISTS explanation_telemetry (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             TEXT NOT NULL REFERENCES auth_tokens(user_id) ON DELETE CASCADE,
    explanation_id      UUID REFERENCES explanations(id) ON DELETE SET NULL,
    question_id         UUID REFERENCES questions(id) ON DELETE SET NULL,
    session_id          UUID NOT NULL DEFAULT gen_random_uuid(),
    event_type          VARCHAR(50) NOT NULL,
    section_type        VARCHAR(50),
    distractor_option_id VARCHAR(10),
    time_spent_seconds  INT NOT NULL DEFAULT 0,
    metadata            JSONB DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_telemetry_user ON explanation_telemetry(user_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_created ON explanation_telemetry(created_at);

-- 6. Возвращаем FK уже на auth_tokens(user_id)
ALTER TABLE attempts          ADD CONSTRAINT attempts_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth_tokens(user_id) ON DELETE CASCADE;
ALTER TABLE attempt_reviews   ADD CONSTRAINT attempt_reviews_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth_tokens(user_id) ON DELETE CASCADE;
ALTER TABLE user_progress     ADD CONSTRAINT user_progress_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth_tokens(user_id) ON DELETE CASCADE;
ALTER TABLE lab_submissions   ADD CONSTRAINT lab_submissions_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth_tokens(user_id) ON DELETE CASCADE;
ALTER TABLE study_progress    ADD CONSTRAINT study_progress_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth_tokens(user_id) ON DELETE CASCADE;

-- 7. Старая схема пользователей больше не нужна
DROP TABLE users;

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

-- Откат деструктивен.: данные токенов и привязанные к ним данные теряются,
-- а обратное преобразование TEXT user_id (hex SHA-256) в UUID невозможно.
ALTER TABLE attempts          DROP CONSTRAINT IF EXISTS attempts_user_id_fkey;
ALTER TABLE attempt_reviews   DROP CONSTRAINT IF EXISTS attempt_reviews_user_id_fkey;
ALTER TABLE user_progress     DROP CONSTRAINT IF EXISTS user_progress_user_id_fkey;
ALTER TABLE lab_submissions   DROP CONSTRAINT IF EXISTS lab_submissions_user_id_fkey;
ALTER TABLE study_progress    DROP CONSTRAINT IF EXISTS study_progress_user_id_fkey;
DROP TABLE IF EXISTS explanation_telemetry;
DROP TABLE IF EXISTS auth_tokens;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin')),
    avatar_url TEXT,
    oauth_provider VARCHAR(50),
    oauth_id VARCHAR(255),
    is_email_verified BOOLEAN DEFAULT FALSE,
    streak_days INTEGER DEFAULT 0,
    total_xp BIGINT DEFAULT 0,
    preferences JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- +goose StatementEnd
