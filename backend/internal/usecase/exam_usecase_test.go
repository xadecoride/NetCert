package usecase

import (
	"context"
	"errors"
	"testing"

	"github.com/google/uuid"
	"github.com/netcert/backend/internal/domain"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// mockExamRepository is a test double for domain.ExamRepository.
type mockExamRepository struct {
	tracks      []domain.Track
	exams       map[uuid.UUID]*domain.Exam
	questions   map[uuid.UUID][]domain.Question
	questionIDs map[uuid.UUID][]uuid.UUID
}

func newMockExamRepository() *mockExamRepository {
	return &mockExamRepository{
		exams:       make(map[uuid.UUID]*domain.Exam),
		questions:   make(map[uuid.UUID][]domain.Question),
		questionIDs: make(map[uuid.UUID][]uuid.UUID),
	}
}

func (m *mockExamRepository) ListTracks(ctx context.Context) ([]domain.Track, error) {
	return m.tracks, nil
}

func (m *mockExamRepository) FindTrackBySlug(ctx context.Context, slug string) (*domain.Track, error) {
	for _, t := range m.tracks {
		if t.Slug == slug {
			return &t, nil
		}
	}
	return nil, errors.New("track not found")
}

func (m *mockExamRepository) ListExams(ctx context.Context, trackID uuid.UUID) ([]domain.Exam, error) {
	var result []domain.Exam
	for _, e := range m.exams {
		if e.TrackID == trackID {
			result = append(result, *e)
		}
	}
	return result, nil
}

func (m *mockExamRepository) FindExamByID(ctx context.Context, id uuid.UUID) (*domain.Exam, error) {
	if e, ok := m.exams[id]; ok {
		return e, nil
	}
	return nil, errors.New("exam not found")
}

func (m *mockExamRepository) ListQuestions(ctx context.Context, examID uuid.UUID) ([]domain.Question, error) {
	return m.questions[examID], nil
}

func (m *mockExamRepository) ListQuestionIDs(ctx context.Context, examID uuid.UUID) ([]uuid.UUID, error) {
	return m.questionIDs[examID], nil
}

func (m *mockExamRepository) ListQuestionIDsByType(ctx context.Context, examID uuid.UUID, questionType string) ([]uuid.UUID, error) {
	var result []uuid.UUID
	qt := domain.QuestionType(questionType)
	for _, q := range m.questions[examID] {
		if q.QuestionType == qt {
			result = append(result, q.ID)
		}
	}
	return result, nil
}

func (m *mockExamRepository) ListQuestionCandidates(ctx context.Context, examID uuid.UUID) ([]domain.QuestionCandidate, error) {
	var out []domain.QuestionCandidate
	for _, q := range m.questions[examID] {
		out = append(out, domain.QuestionCandidate{
			ID: q.ID, Domain: q.BlueprintSection, Subtopic: q.Subtopic,
			CommandFamily: q.CommandFamily, Archetype: q.Archetype, QuestionType: q.QuestionType,
		})
	}
	if len(out) == 0 {
		for _, id := range m.questionIDs[examID] {
			out = append(out, domain.QuestionCandidate{ID: id})
		}
	}
	return out, nil
}

func (m *mockExamRepository) GetQuestionsByIDs(ctx context.Context, ids []uuid.UUID) ([]domain.Question, error) {
	var result []domain.Question
	for _, examQs := range m.questions {
		for _, q := range examQs {
			for _, id := range ids {
				if q.ID == id {
					result = append(result, q)
				}
			}
		}
	}
	return result, nil
}

func (m *mockExamRepository) FindQuestionByID(ctx context.Context, id uuid.UUID) (*domain.Question, error) {
	for _, examQs := range m.questions {
		for _, q := range examQs {
			if q.ID == id {
				return &q, nil
			}
		}
	}
	return nil, errors.New("question not found")
}

// mockAttemptRepository is a test double for domain.AttemptRepository.
type mockAttemptRepository struct {
	attempts  map[uuid.UUID]*domain.Attempt
	answers   map[uuid.UUID][]domain.AttemptAnswer
	questions map[uuid.UUID][]uuid.UUID
}

func newMockAttemptRepository() *mockAttemptRepository {
	return &mockAttemptRepository{
		attempts:  make(map[uuid.UUID]*domain.Attempt),
		answers:   make(map[uuid.UUID][]domain.AttemptAnswer),
		questions: make(map[uuid.UUID][]uuid.UUID),
	}
}

func (m *mockAttemptRepository) Create(ctx context.Context, a *domain.Attempt) error {
	m.attempts[a.ID] = a
	return nil
}

func (m *mockAttemptRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.Attempt, error) {
	if a, ok := m.attempts[id]; ok {
		return a, nil
	}
	return nil, errors.New("attempt not found")
}

func (m *mockAttemptRepository) ListByUser(ctx context.Context, userID string) ([]domain.Attempt, error) {
	var result []domain.Attempt
	for _, a := range m.attempts {
		if a.UserID == userID {
			result = append(result, *a)
		}
	}
	return result, nil
}

func (m *mockAttemptRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status domain.AttemptStatus) error {
	if a, ok := m.attempts[id]; ok {
		a.Status = status
	}
	return nil
}

func (m *mockAttemptRepository) Complete(ctx context.Context, id uuid.UUID, score float64, correct, answered int) error {
	if a, ok := m.attempts[id]; ok {
		a.Status = domain.AttemptStatusCompleted
		a.Score = &score
		a.QuestionsCorrect = correct
		a.QuestionsAnswered = answered
	}
	return nil
}

func (m *mockAttemptRepository) UpdateProgress(ctx context.Context, id uuid.UUID, answered, correct int) error {
	if a, ok := m.attempts[id]; ok {
		a.QuestionsAnswered = answered
		a.QuestionsCorrect = correct
	}
	return nil
}

func (m *mockAttemptRepository) SaveAnswer(ctx context.Context, a *domain.AttemptAnswer) error {
	m.answers[a.AttemptID] = append(m.answers[a.AttemptID], *a)
	return nil
}

func (m *mockAttemptRepository) GetAnswers(ctx context.Context, attemptID uuid.UUID) ([]domain.AttemptAnswer, error) {
	return m.answers[attemptID], nil
}

func (m *mockAttemptRepository) SaveAttemptQuestions(ctx context.Context, attemptID uuid.UUID, questionIDs []uuid.UUID) error {
	m.questions[attemptID] = questionIDs
	return nil
}

func (m *mockAttemptRepository) GetAttemptQuestionIDs(ctx context.Context, attemptID uuid.UUID) ([]uuid.UUID, error) {
	return m.questions[attemptID], nil
}

func (m *mockAttemptRepository) IsQuestionInAttempt(ctx context.Context, attemptID, questionID uuid.UUID) (bool, error) {
	return true, nil
}

func (m *mockAttemptRepository) HasUserAnsweredQuestion(ctx context.Context, questionID uuid.UUID, userID string) (bool, error) {
	return false, nil
}

func (m *mockAttemptRepository) HasAnswer(ctx context.Context, attemptID, questionID uuid.UUID) (bool, error) {
	for _, ans := range m.answers[attemptID] {
		if ans.QuestionID == questionID {
			return true, nil
		}
	}
	return false, nil
}

func TestExamUseCase_StartAttempt(t *testing.T) {
	examRepo := newMockExamRepository()
	attemptRepo := newMockAttemptRepository()
	uc := NewExamUseCase(examRepo, attemptRepo)

	ctx := context.Background()
	userID := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	examID := uuid.New()

	examRepo.exams[examID] = &domain.Exam{
		ID:              examID,
		TrackID:         uuid.New(),
		Code:            "TEST-001",
		Name:            "Test Exam",
		Level:           domain.LevelJNCIA,
		DurationMinutes: 60,
		TotalQuestions:  10,
		PassingScore:    70,
		IsActive:        true,
	}

	qIDs := []uuid.UUID{uuid.New(), uuid.New(), uuid.New()}
	examRepo.questionIDs[examID] = qIDs
	for _, qid := range qIDs {
		examRepo.questions[examID] = append(examRepo.questions[examID], domain.Question{
			ID:         qid,
			ExamID:     examID,
			Body:       "Test question",
			Options:    []domain.QuestionOption{{ID: "a", Text: "A", IsCorrect: true}, {ID: "b", Text: "B", IsCorrect: false}},
			Difficulty: 1,
		})
	}

	attempt, err := uc.StartAttempt(ctx, userID, domain.StartAttemptRequest{
		ExamID:        examID,
		Mode:          "practice",
		QuestionCount: 0,
	})
	require.NoError(t, err)
	assert.Equal(t, domain.AttemptStatusInProgress, attempt.Status)
	assert.Equal(t, userID, attempt.UserID)
	assert.Equal(t, examID, attempt.ExamID)
	assert.Equal(t, len(qIDs), attempt.QuestionsTotal)
}

func TestExamUseCase_StartAttempt_EnforcesTopologyMinimum(t *testing.T) {
	examRepo := newMockExamRepository()
	attemptRepo := newMockAttemptRepository()
	uc := NewExamUseCase(examRepo, attemptRepo)

	ctx := context.Background()
	userID := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	examID := uuid.New()

	examRepo.exams[examID] = &domain.Exam{
		ID:              examID,
		TrackID:         uuid.New(),
		Code:            "CCNA-2.0",
		Name:            "CCNA 2.0",
		Level:           domain.LevelCCNA,
		DurationMinutes: 120,
		TotalQuestions:  100,
		PassingScore:    82.5,
		IsActive:        true,
	}

	// Create 20 topology and 100 regular questions
	var topologyIDs, otherIDs []uuid.UUID
	for i := 0; i < 20; i++ {
		id := uuid.New()
		topologyIDs = append(topologyIDs, id)
		examRepo.questions[examID] = append(examRepo.questions[examID], domain.Question{
			ID:           id,
			ExamID:       examID,
			QuestionType: domain.QuestionTypeTopology,
			Body:         "Topology question",
			Options:      []domain.QuestionOption{{ID: "a", Text: "A", IsCorrect: true}},
			Difficulty:   2,
		})
	}
	for i := 0; i < 100; i++ {
		id := uuid.New()
		otherIDs = append(otherIDs, id)
		examRepo.questions[examID] = append(examRepo.questions[examID], domain.Question{
			ID:           id,
			ExamID:       examID,
			QuestionType: domain.QuestionTypeSingleChoice,
			Body:         "Regular question",
			Options:      []domain.QuestionOption{{ID: "a", Text: "A", IsCorrect: true}},
			Difficulty:   2,
		})
	}
	examRepo.questionIDs[examID] = append(topologyIDs, otherIDs...)

	attempt, err := uc.StartAttempt(ctx, userID, domain.StartAttemptRequest{
		ExamID: examID,
		Mode:   "exam",
	})
	require.NoError(t, err)
	assert.Equal(t, 100, attempt.QuestionsTotal)

	selectedIDs, err := attemptRepo.GetAttemptQuestionIDs(ctx, attempt.ID)
	require.NoError(t, err)

	topologyCount := 0
	for _, id := range selectedIDs {
		for _, tid := range topologyIDs {
			if id == tid {
				topologyCount++
				break
			}
		}
	}
	assert.GreaterOrEqual(t, topologyCount, 15, "expected at least 15 topology questions in CCNA attempt")
}

func TestExamUseCase_StartAttempt_JuniperTopologyMinimum(t *testing.T) {
	examRepo := newMockExamRepository()
	attemptRepo := newMockAttemptRepository()
	uc := NewExamUseCase(examRepo, attemptRepo)

	ctx := context.Background()
	userID := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	examID := uuid.New()

	examRepo.exams[examID] = &domain.Exam{
		ID:              examID,
		TrackID:         uuid.New(),
		Code:            "JN0-106",
		Name:            "JNCIA-Junos",
		Level:           domain.LevelJNCIA,
		DurationMinutes: 90,
		TotalQuestions:  65,
		PassingScore:    60,
		IsActive:        true,
	}

	var topologyIDs, otherIDs []uuid.UUID
	for i := 0; i < 7; i++ {
		id := uuid.New()
		topologyIDs = append(topologyIDs, id)
		examRepo.questions[examID] = append(examRepo.questions[examID], domain.Question{
			ID:           id,
			ExamID:       examID,
			QuestionType: domain.QuestionTypeTopology,
			Body:         "Topology question",
			Options:      []domain.QuestionOption{{ID: "a", Text: "A", IsCorrect: true}},
			Difficulty:   2,
		})
	}
	for i := 0; i < 60; i++ {
		id := uuid.New()
		otherIDs = append(otherIDs, id)
		examRepo.questions[examID] = append(examRepo.questions[examID], domain.Question{
			ID:           id,
			ExamID:       examID,
			QuestionType: domain.QuestionTypeSingleChoice,
			Body:         "Regular question",
			Options:      []domain.QuestionOption{{ID: "a", Text: "A", IsCorrect: true}},
			Difficulty:   2,
		})
	}
	examRepo.questionIDs[examID] = append(topologyIDs, otherIDs...)

	attempt, err := uc.StartAttempt(ctx, userID, domain.StartAttemptRequest{
		ExamID: examID,
		Mode:   "exam",
	})
	require.NoError(t, err)
	assert.Equal(t, 65, attempt.QuestionsTotal)

	selectedIDs, err := attemptRepo.GetAttemptQuestionIDs(ctx, attempt.ID)
	require.NoError(t, err)

	topologyCount := 0
	for _, id := range selectedIDs {
		for _, tid := range topologyIDs {
			if id == tid {
				topologyCount++
				break
			}
		}
	}
	assert.GreaterOrEqual(t, topologyCount, 5, "expected at least 5 topology questions in Juniper attempt")
}

func TestExamUseCase_SubmitAnswer(t *testing.T) {
	examRepo := newMockExamRepository()
	attemptRepo := newMockAttemptRepository()
	uc := NewExamUseCase(examRepo, attemptRepo)

	ctx := context.Background()
	userID := "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
	examID := uuid.New()
	attemptID := uuid.New()
	questionID := uuid.New()

	attemptRepo.attempts[attemptID] = &domain.Attempt{
		ID:                attemptID,
		UserID:            userID,
		ExamID:            examID,
		Status:            domain.AttemptStatusInProgress,
		QuestionsTotal:    1,
		QuestionsAnswered: 0,
		QuestionsCorrect:  0,
	}

	examRepo.questions[examID] = []domain.Question{
		{
			ID:           questionID,
			ExamID:       examID,
			Body:         "What is 2+2?",
			QuestionType: domain.QuestionTypeSingleChoice,
			Options: []domain.QuestionOption{
				{ID: "a", Text: "3", IsCorrect: false},
				{ID: "b", Text: "4", IsCorrect: true},
			},
		},
	}

	// Correct answer
	answer, err := uc.SubmitAnswer(ctx, attemptID, userID, domain.SubmitAnswerRequest{
		QuestionID: questionID,
		Answer:     "b",
	})
	require.NoError(t, err)
	assert.NotNil(t, answer.IsCorrect)
	assert.True(t, *answer.IsCorrect)

	// Duplicate answer should fail
	_, err = uc.SubmitAnswer(ctx, attemptID, userID, domain.SubmitAnswerRequest{
		QuestionID: questionID,
		Answer:     "b",
	})
	assert.Error(t, err)
}

func TestCheckAnswer(t *testing.T) {
	q := &domain.Question{
		QuestionType: domain.QuestionTypeSingleChoice,
		Options: []domain.QuestionOption{
			{ID: "a", Text: "Option A", IsCorrect: true},
			{ID: "b", Text: "Option B", IsCorrect: false},
		},
	}
	assert.True(t, checkAnswer(q, "a"))
	assert.False(t, checkAnswer(q, "b"))

	// fill-blank
	q2 := &domain.Question{
		QuestionType: domain.QuestionTypeFillBlank,
		Options: []domain.QuestionOption{
			{ID: "ans", Text: "Junos", IsCorrect: true},
		},
	}
	assert.True(t, checkAnswer(q2, "junos"))
	assert.False(t, checkAnswer(q2, "cisco"))

	// multiple-choice
	q3 := &domain.Question{
		QuestionType: domain.QuestionTypeMultipleChoice,
		Options: []domain.QuestionOption{
			{ID: "a", Text: "A", IsCorrect: true},
			{ID: "b", Text: "B", IsCorrect: true},
			{ID: "c", Text: "C", IsCorrect: false},
		},
	}
	assert.True(t, checkAnswer(q3, "a,b"))
	assert.False(t, checkAnswer(q3, "a,c"))
}
