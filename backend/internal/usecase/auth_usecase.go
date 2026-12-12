package usecase

import (
	"context"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"time"

	"github.com/netcert/backend/internal/domain"
	"github.com/netcert/backend/internal/pkg/token"
)

// ErrUnauthorized — токен отсутствует/невалиден/отозван. Причина не раскрывается.
var ErrUnauthorized = errors.New("UNAUTHORIZED")

// ErrRateLimited — превышен лимит выпуска токенов.
var ErrRateLimited = errors.New("RATE_LIMITED")

// TokenRepository — контракт хранилища верификаторов (domain-сторона).
type TokenRepository interface {
	Create(ctx context.Context, rec *domain.AuthToken) error
	FindByVerifier(ctx context.Context, verifierHex string) (*domain.AuthToken, error)
	TouchLastUsed(ctx context.Context, userID string) error
}

// TokenIssuerLimiter ограничивает выпуск токенов (реализация — Redis-счётчик).
type TokenIssuerLimiter interface {
	AllowTokenIssue(ctx context.Context) (bool, error)
}

// AuthUseCase выпускает и проверяет непрозрачные токены доступа.
// Никаких email/паролей/сессий: единственный идентификатор — сам токен.
type AuthUseCase struct {
	tokens  TokenRepository
	limiter TokenIssuerLimiter
}

func NewAuthUseCase(tokens TokenRepository, limiter TokenIssuerLimiter) *AuthUseCase {
	return &AuthUseCase{tokens: tokens, limiter: limiter}
}

// CreateToken генерирует новый токен и сохраняет только его верификатор.
// Plaintext возвращается вызывающему ровно один раз и нигде не пишется.
func (uc *AuthUseCase) CreateToken(ctx context.Context) (*domain.TokenResponse, error) {
	if uc.limiter != nil {
		allowed, err := uc.limiter.AllowTokenIssue(ctx)
		if err != nil {
			return nil, err
		}
		if !allowed {
			return nil, ErrRateLimited
		}
	}

	plain, key, err := token.Issue()
	if err != nil {
		return nil, err
	}
	defer clear(key)

	rec := &domain.AuthToken{
		UserID:        token.UserID(key),
		TokenVerifier: token.VerifierHex(key),
	}
	if err := uc.tokens.Create(ctx, rec); err != nil {
		return nil, err
	}
	return &domain.TokenResponse{Token: plain, UserID: rec.UserID}, nil
}

// Verify проверяет сырой токен из заголовка Authorization: Bearer <token>
// и возвращает производный user_id. Сравнение — в постоянном времени,
// причины отказа наружу не раскрываются (всегда ErrUnauthorized).
func (uc *AuthUseCase) Verify(ctx context.Context, raw string) (string, error) {
	key, err := token.Parse(raw)
	if err != nil {
		return "", ErrUnauthorized
	}
	defer clear(key)

	userID := token.UserID(key)
	verifier := token.Verifier(key)

	rec, err := uc.tokens.FindByVerifier(ctx, hex.EncodeToString(verifier[:]))
	if err != nil {
		return "", ErrUnauthorized
	}
	if rec == nil {
		return "", ErrUnauthorized
	}
	stored, err := hex.DecodeString(rec.TokenVerifier)
	if err != nil || subtle.ConstantTimeCompare(stored, verifier[:]) != 1 {
		return "", ErrUnauthorized
	}
	if subtle.ConstantTimeCompare([]byte(rec.UserID), []byte(userID)) != 1 {
		return "", ErrUnauthorized
	}

	// last_used_at обновляем в фоне отпущенным контекстом: не режем задержку запроса.
	go func(id string) {
		bg, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = uc.tokens.TouchLastUsed(bg, id)
	}(userID)

	return userID, nil
}
