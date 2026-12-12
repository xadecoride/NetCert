package http

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/pashagolub/pgxmock/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/netcert/backend/internal/repository/postgres"
	"github.com/netcert/backend/internal/usecase"
)

func TestStudyProgressHandler_GetProgress(t *testing.T) {
	pool, err := pgxmock.NewPool()
	require.NoError(t, err)
	defer pool.Close()

	now := time.Now()
	// Handler calls middleware.GetUserID() which returns "" without auth middleware (токенная авторизация)
	rows := pgxmock.NewRows([]string{"id", "user_id", "guide_id", "completed_at", "created_at"}).
		AddRow(uuid.New(), "", "junos-cli", now, now)

	pool.ExpectQuery(`SELECT .+ FROM study_progress WHERE user_id`).
		WithArgs("").WillReturnRows(rows)

	repo := postgres.NewStudyProgressRepository(pool)
	uc := usecase.NewStudyProgressUseCase(repo)
	handler := NewStudyProgressHandler(uc)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/study/progress", nil)
	w := httptest.NewRecorder()

	handler.GetProgress(w, req)

	assert.Equal(t, http.StatusOK, w.Code)
	assert.NoError(t, pool.ExpectationsWereMet())
}

func TestStudyProgressHandler_ToggleGuide(t *testing.T) {
	pool, err := pgxmock.NewPool()
	require.NoError(t, err)
	defer pool.Close()

	// Handler calls middleware.GetUserID() which returns "" without auth middleware (токенная авторизация)
	pool.ExpectExec(`INSERT INTO study_progress`).
		WithArgs("", "bgp").
		WillReturnResult(pgxmock.NewResult("INSERT", 1))

	repo := postgres.NewStudyProgressRepository(pool)
	uc := usecase.NewStudyProgressUseCase(repo)
	handler := NewStudyProgressHandler(uc)

	body := `{"guide_id":"bgp","completed":true}`
	req := httptest.NewRequest(http.MethodPost, "/api/v1/study/progress/toggle", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()

	handler.ToggleGuide(w, req)

	assert.Equal(t, http.StatusOK, w.Code)
	assert.NoError(t, pool.ExpectationsWereMet())
}
