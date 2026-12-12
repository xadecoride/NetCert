package domain

import "time"

// AuthToken — запись токена доступа в БД. Сам токен здесь не хранится:
// только его SHA-256 верификатор (hex) и производный user_id (hex).
type AuthToken struct {
	UserID        string     `json:"user_id"`
	TokenVerifier string     `json:"-"`
	CreatedAt     time.Time  `json:"created_at"`
	LastUsedAt    *time.Time `json:"last_used_at,omitempty"`
	RevokedAt     *time.Time `json:"revoked_at,omitempty"`
}

// TokenResponse возвращается ровно один раз при выпуске токена.
type TokenResponse struct {
	Token  string `json:"token"`
	UserID string `json:"user_id"`
}
