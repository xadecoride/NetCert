package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/netcert/backend/internal/domain"
)

// TokenRepository хранит только верификатор токена и производный user_id.
// Сам токен в БД никогда не попадает.
type TokenRepository struct {
	pool DBPool
}

func NewTokenRepository(pool DBPool) *TokenRepository {
	return &TokenRepository{pool: pool}
}

func (r *TokenRepository) Create(ctx context.Context, rec *domain.AuthToken) error {
	_, err := r.pool.Exec(ctx,
		`INSERT INTO auth_tokens (user_id, token_verifier, created_at) VALUES ($1, $2, $3)`,
		rec.UserID, rec.TokenVerifier, time.Now().UTC())
	return err
}

// FindByVerifier возвращает неотозванный токен по верификатору (hex),
// либо (nil, nil), если записи нет.
func (r *TokenRepository) FindByVerifier(ctx context.Context, verifierHex string) (*domain.AuthToken, error) {
	var rec domain.AuthToken
	err := r.pool.QueryRow(ctx,
		`SELECT user_id, token_verifier, created_at, last_used_at, revoked_at
		 FROM auth_tokens WHERE token_verifier = $1 AND revoked_at IS NULL`,
		verifierHex).Scan(&rec.UserID, &rec.TokenVerifier, &rec.CreatedAt, &rec.LastUsedAt, &rec.RevokedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &rec, nil
}

// TouchLastUsed обновляет last_used_at не чаще раза в минуту (SQL-гарда),
// чтобы не писать в БД на каждый запрос.
func (r *TokenRepository) TouchLastUsed(ctx context.Context, userID string) error {
	_, err := r.pool.Exec(ctx,
		`UPDATE auth_tokens SET last_used_at = NOW()
		 WHERE user_id = $1 AND (last_used_at IS NULL OR last_used_at < NOW() - INTERVAL '1 minute')`,
		userID)
	return err
}
