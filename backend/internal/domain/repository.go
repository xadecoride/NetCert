package domain

import (
	"context"

	"github.com/google/uuid"
)

// TokenRepository defines the contract for opaque-token persistence.
// Реализация — postgres.TokenRepository; сам токен в БД не хранится.
type TokenRepository interface {
	Create(ctx context.Context, rec *AuthToken) error
	FindByVerifier(ctx context.Context, verifierHex string) (*AuthToken, error)
	TouchLastUsed(ctx context.Context, userID string) error
}

// ExamRepository defines the contract for exam and question persistence.
type ExamRepository interface {
	ListTracks(ctx context.Context) ([]Track, error)
	FindTrackBySlug(ctx context.Context, slug string) (*Track, error)
	ListExams(ctx context.Context, trackID uuid.UUID) ([]Exam, error)
	FindExamByID(ctx context.Context, id uuid.UUID) (*Exam, error)
	ListQuestions(ctx context.Context, examID uuid.UUID) ([]Question, error)
	ListQuestionIDs(ctx context.Context, examID uuid.UUID) ([]uuid.UUID, error)
	ListQuestionCandidates(ctx context.Context, examID uuid.UUID) ([]QuestionCandidate, error)
	ListQuestionIDsByType(ctx context.Context, examID uuid.UUID, questionType string) ([]uuid.UUID, error)
	GetQuestionsByIDs(ctx context.Context, ids []uuid.UUID) ([]Question, error)
	FindQuestionByID(ctx context.Context, id uuid.UUID) (*Question, error)
}

// AttemptRepository defines the contract for attempt and answer persistence.
type AttemptRepository interface {
	Create(ctx context.Context, a *Attempt) error
	FindByID(ctx context.Context, id uuid.UUID) (*Attempt, error)
	ListByUser(ctx context.Context, userID string) ([]Attempt, error)
	UpdateStatus(ctx context.Context, id uuid.UUID, status AttemptStatus) error
	Complete(ctx context.Context, id uuid.UUID, score float64, correct, answered int) error
	UpdateProgress(ctx context.Context, id uuid.UUID, answered, correct int) error
	SaveAnswer(ctx context.Context, a *AttemptAnswer) error
	GetAnswers(ctx context.Context, attemptID uuid.UUID) ([]AttemptAnswer, error)
	SaveAttemptQuestions(ctx context.Context, attemptID uuid.UUID, questionIDs []uuid.UUID) error
	GetAttemptQuestionIDs(ctx context.Context, attemptID uuid.UUID) ([]uuid.UUID, error)
	IsQuestionInAttempt(ctx context.Context, attemptID, questionID uuid.UUID) (bool, error)
	HasUserAnsweredQuestion(ctx context.Context, questionID uuid.UUID, userID string) (bool, error)
	HasAnswer(ctx context.Context, attemptID, questionID uuid.UUID) (bool, error)
}

// ExplanationRepository defines the contract for explanation and telemetry persistence.
type ExplanationRepository interface {
	FindByQuestionID(ctx context.Context, questionID uuid.UUID) (*Explanation, error)
	FindVersionByQuestionID(ctx context.Context, questionID uuid.UUID, version int) (*Explanation, error)
	ListVersions(ctx context.Context, questionID uuid.UUID) ([]Explanation, error)
	SaveTelemetryEvents(ctx context.Context, userID string, events []TelemetryEventPayload) error
}

// StudyProgressRepository defines the contract for study progress persistence.
type StudyProgressRepository interface {
	ListByUser(ctx context.Context, userID string) ([]StudyProgress, error)
	Upsert(ctx context.Context, userID string, guideID string, completed bool) error
}
