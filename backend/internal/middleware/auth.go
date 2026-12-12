package middleware

import (
	"context"
	"net/http"
	"strings"
)

// TokenVerifier проверяет сырой токен и возвращает производный user_id.
type TokenVerifier interface {
	Verify(ctx context.Context, raw string) (string, error)
}

type contextKey string

const UserIDKey contextKey = "user_id"

type AuthMiddleware struct {
	verifier TokenVerifier
}

func NewAuthMiddleware(verifier TokenVerifier) *AuthMiddleware {
	return &AuthMiddleware{verifier: verifier}
}

func unauthorized(w http.ResponseWriter) {
	// Причины отказа наружу не раскрываются: ни отсутствия заголовка,
	// ни формата, ни существования токена.
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusUnauthorized)
	_, _ = w.Write([]byte(`{"error":"UNAUTHORIZED"}`))
}

// Authenticate требует ровно один заголовок `Authorization: Bearer <token>`.
func (m *AuthMiddleware) Authenticate(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw, ok := bearerToken(r)
		if !ok {
			unauthorized(w)
			return
		}
		userID, err := m.verifier.Verify(r.Context(), raw)
		if err != nil {
			unauthorized(w)
			return
		}
		ctx := context.WithValue(r.Context(), UserIDKey, userID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// AuthenticateWS — для WebSocket-апгрейда. Браузерный WebSocket не умеет
// ставить Authorization, поэтому здесь (и только здесь) дополнительно
// принимается `?token=` в URL; HTTP API токен из query не принимает.
// Токен никогда не логируется: роутерный логгер пишет только URL.Path.
func (m *AuthMiddleware) AuthenticateWS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw, ok := bearerToken(r)
		if !ok {
			raw = r.URL.Query().Get("token")
			if raw == "" {
				unauthorized(w)
				return
			}
		}
		userID, err := m.verifier.Verify(r.Context(), raw)
		if err != nil {
			unauthorized(w)
			return
		}
		ctx := context.WithValue(r.Context(), UserIDKey, userID)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// bearerToken требует ровно один заголовок Authorization вида `Bearer <t>`
// (схема регистронезависима, ровно один пробел — остальное отрезает строгий Parse).
func bearerToken(r *http.Request) (string, bool) {
	values := r.Header.Values("Authorization")
	if len(values) != 1 {
		return "", false
	}
	h := values[0]
	if len(h) < 8 || !strings.EqualFold(h[:7], "Bearer ") {
		return "", false
	}
	raw := h[7:]
	if raw == "" || strings.Contains(raw, " ") {
		return "", false
	}
	return raw, true
}

// GetUserID возвращает производный user_id (hex SHA-256) или "" если не аутентифицирован.
func GetUserID(ctx context.Context) string {
	id, _ := ctx.Value(UserIDKey).(string)
	return id
}
