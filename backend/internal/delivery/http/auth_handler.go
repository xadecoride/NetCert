package http

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/netcert/backend/internal/middleware"
	"github.com/netcert/backend/internal/usecase"
)

type AuthHandler struct {
	authUseCase *usecase.AuthUseCase
}

func NewAuthHandler(authUseCase *usecase.AuthUseCase) *AuthHandler {
	return &AuthHandler{authUseCase: authUseCase}
}

// CreateToken — POST /api/v1/auth/tokens: выпускает новый токен без
// предварительной авторизации. Токен возвращается ровно один раз и
// нигде на сервере не сохраняется (в БД — только SHA-256 верификатор).
func (h *AuthHandler) CreateToken(w http.ResponseWriter, r *http.Request) {
	resp, err := h.authUseCase.CreateToken(r.Context())
	if err != nil {
		if errors.Is(err, usecase.ErrRateLimited) {
			writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "RATE_LIMITED"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "internal server error"})
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusCreated, resp)
}

// Me — GET /api/v1/auth/me: текущий идентификатор по предъявленному токену.
func (h *AuthHandler) Me(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"user_id": middleware.GetUserID(r.Context())})
}

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}
