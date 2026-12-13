-- +goose Up
-- Аудит контента (AUDIT_CONTENT.md): удаление дубля и устаревшего TFTP-вопроса CCNA.
-- +goose StatementBegin
DELETE FROM questions WHERE id = '1f335570-ddb6-543d-881a-12d855817063'; -- дубль тела вопроса про NETCONF
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '0126fa17-e706-51f7-bc24-3ff62e1a5049'; -- TFTP убран из CCNA v2.0 (SFTP/SCP)
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active) VALUES ('1f335570-ddb6-543d-881a-12d855817063', 'b0000000-0000-0000-0000-000000000021', 'a0000000-0000-0000-0000-000000000005', 'single-choice', 1, 'remember', $$Which data format is native to NETCONF?$$::text, $$[{"id": "A", "text": "JSON", "is_correct": false}, {"id": "B", "text": "YAML", "is_correct": false}, {"id": "C", "text": "XML", "is_correct": true}, {"id": "D", "text": "CSV", "is_correct": false}]$$::jsonb, $$NETCONF uses XML encoding by default.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-automation.html"}$$::text[], $$NETCONF/YANG$$::text, 25.0, 'd378a7a6af6df818', true) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active) VALUES ('0126fa17-e706-51f7-bc24-3ff62e1a5049', 'b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000006', 'single-choice', 2, 'remember', $$What is TFTP?$$::text, $$[{"id": "A", "text": "Secure Copy Protocol over SSH.", "is_correct": false}, {"id": "B", "text": "The currently active configuration.", "is_correct": false}, {"id": "C", "text": "Trivial File Transfer Protocol, unencrypted.", "is_correct": true}, {"id": "D", "text": "The configuration loaded at boot.", "is_correct": false}]$$::jsonb, $$TFTP: Trivial File Transfer Protocol, unencrypted.$$::text, $${"https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301-CCNA-v1.1.pdf"}$$::text[], $$4.0 IP Services$$::text, 14.29, 'd76e5f574f9b5af4', true) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

