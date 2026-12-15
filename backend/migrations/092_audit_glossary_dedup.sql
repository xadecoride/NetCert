-- +goose Up
-- Аудит контента: избыточные глоссарные вопросы по CLI-командам (кап 1 на семейство).
-- +goose StatementBegin
DELETE FROM questions WHERE id = '23419358-31fa-5c99-b598-ecf076841101';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '25cc687d-5afa-596f-8c1a-9b71130543a8';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '4e229b54-bc7b-5dba-a3ba-440bcd2f72bd';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '68241b21-e12b-50a3-92a2-964129facc43';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '6bd53ca7-6f76-501e-9fd6-afe71f9214cb';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '70bed140-92bb-560e-b46c-1584e8941969';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '894b375f-a93a-51e5-a735-b36344c2ba73';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '89a15323-0746-50f7-a60e-b7fe1c5dd964';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '90ea70f3-fc20-5607-9d2b-56f6d67a0f6f';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = '9912373c-4863-54a0-bc0e-883b6285ebc6';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = 'bb689b60-d084-5c4c-956b-8a391ede9ce7';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = 'da450196-6b0b-5afd-9b38-558eb5a2f778';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = 'dee37e3e-aded-54d6-a91c-838dde49f410';
-- +goose StatementEnd
-- +goose StatementBegin
DELETE FROM questions WHERE id = 'f8f3997d-9d7c-581f-9bc0-ce95b33d2d75';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('23419358-31fa-5c99-b598-ecf076841101', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$What is the term for a firewall filter action assigning traffic to a class?$$::text, $$[{"id": "A", "text": "Filter term", "is_correct": false}, {"id": "B", "text": "Firewall filter", "is_correct": false}, {"id": "C", "text": "Classifier", "is_correct": false}, {"id": "D", "text": "Forwarding-class", "is_correct": true}]$$::jsonb, $$Forwarding-class: A firewall filter action assigning traffic to a class.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, 'a9f8cb3fceaf3d0e', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('25cc687d-5afa-596f-8c1a-9b71130543a8', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$Which term describes a firewall filter action assigning traffic to a class?$$::text, $$[{"id": "A", "text": "Forwarding-class", "is_correct": true}, {"id": "B", "text": "Policer", "is_correct": false}, {"id": "C", "text": "Filter term", "is_correct": false}, {"id": "D", "text": "Input filter", "is_correct": false}]$$::jsonb, $$Forwarding-class: A firewall filter action assigning traffic to a class.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, '4e9d859e75de75f5', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('4e229b54-bc7b-5dba-a3ba-440bcd2f72bd', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$Which statement best describes Firewall filter?$$::text, $$[{"id": "A", "text": "A firewall filter applied to incoming packets.", "is_correct": false}, {"id": "B", "text": "A Junos feature limiting traffic rate.", "is_correct": false}, {"id": "C", "text": "A Junos packet filter applied to interfaces.", "is_correct": true}, {"id": "D", "text": "A Junos feature mapping traffic to forwarding classes.", "is_correct": false}]$$::jsonb, $$Firewall filter: A Junos packet filter applied to interfaces.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, 'b60d5bc634181d0f', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('68241b21-e12b-50a3-92a2-964129facc43', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$What is the term for a firewall filter applied to incoming packets?$$::text, $$[{"id": "A", "text": "Forwarding-class", "is_correct": false}, {"id": "B", "text": "Filter term", "is_correct": false}, {"id": "C", "text": "Classifier", "is_correct": false}, {"id": "D", "text": "Input filter", "is_correct": true}]$$::jsonb, $$Input filter: A firewall filter applied to incoming packets.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, 'ee6a3475525d28f6', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('6bd53ca7-6f76-501e-9fd6-afe71f9214cb', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$What is the term for a firewall filter applied to outgoing packets?$$::text, $$[{"id": "A", "text": "Output filter", "is_correct": true}, {"id": "B", "text": "Firewall filter", "is_correct": false}, {"id": "C", "text": "Classifier", "is_correct": false}, {"id": "D", "text": "Filter term", "is_correct": false}]$$::jsonb, $$Output filter: A firewall filter applied to outgoing packets.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, '898b1581cf6f46ba', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('70bed140-92bb-560e-b46c-1584e8941969', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$Which term describes a match/action block within a firewall filter?$$::text, $$[{"id": "A", "text": "Classifier", "is_correct": false}, {"id": "B", "text": "Filter term", "is_correct": true}, {"id": "C", "text": "Policer", "is_correct": false}, {"id": "D", "text": "Loss priority", "is_correct": false}]$$::jsonb, $$Filter term: A match/action block within a firewall filter.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, '7024d9052f1a0c2c', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('894b375f-a93a-51e5-a735-b36344c2ba73', 'b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000006', 'single-choice', 3, 'understand', $$What does the Cisco IOS command 'show spanning-tree' do?$$::text, $$[{"id": "A", "text": "displays DHCP pool usage", "is_correct": false}, {"id": "B", "text": "displays a summary of interface IP status", "is_correct": false}, {"id": "C", "text": "Displays spanning-tree topology", "is_correct": true}, {"id": "D", "text": "displays spanning-tree for VLAN 10", "is_correct": false}]$$::jsonb, $$'show spanning-tree' displays spanning-tree topology.$$::text, $${"https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301-CCNA-v1.1.pdf"}$$::text[], $$2.0 Network Access$$::text, 20.0, '526583267954b26e', true, $$$$::text, $$show-spanning-tree$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('89a15323-0746-50f7-a60e-b7fe1c5dd964', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$Which statement best describes Rescue save?$$::text, $$[{"id": "A", "text": "A known-good configuration stored for emergencies.", "is_correct": false}, {"id": "B", "text": "Saving the current known-good configuration as the rescue configuration with a request system configuration command.", "is_correct": true}]$$::jsonb, $$Rescue save: Saving the current known-good configuration as the rescue configuration with a request system configuration command.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$3.0 Configuration Basics$$::text, 16.67, '83e4750b83650aef', true, $$$$::text, $$rescue-config$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('90ea70f3-fc20-5607-9d2b-56f6d67a0f6f', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'understand', $$What does the Junos command 'rollback rescue' do?$$::text, $$[{"id": "A", "text": "Loads the rescue configuration", "is_correct": true}, {"id": "B", "text": "Reboots the device", "is_correct": false}, {"id": "C", "text": "Activates the candidate configuration", "is_correct": false}, {"id": "D", "text": "Allows a protected statement to be deleted", "is_correct": false}]$$::jsonb, $$'rollback rescue' loads the rescue configuration.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$3.0 Configuration Basics$$::text, 16.67, 'fa7333700d65388d', true, $$$$::text, $$rollback$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('9912373c-4863-54a0-bc0e-883b6285ebc6', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'understand', $$What does the Junos command 'show route' do?$$::text, $$[{"id": "A", "text": "Displays the routing table", "is_correct": true}, {"id": "B", "text": "Exits the current mode or hierarchy level", "is_correct": false}, {"id": "C", "text": "Tests reachability to a destination", "is_correct": false}, {"id": "D", "text": "Displays system log messages", "is_correct": false}]$$::jsonb, $$'show route' displays the routing table.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$5.0 Routing Fundamentals$$::text, 16.67, 'ce00b0419b88ebb0', true, $$$$::text, $$show-route$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('bb689b60-d084-5c4c-956b-8a391ede9ce7', 'b0000000-0000-0000-0000-000000000031', 'a0000000-0000-0000-0000-000000000008', 'single-choice', 3, 'understand', $$What does the RouterOS command '/ip firewall filter print' do?$$::text, $$[{"id": "A", "text": "Shows firewall filter rules", "is_correct": true}, {"id": "B", "text": "Outputs the configuration as text commands", "is_correct": false}, {"id": "C", "text": "Saves a binary configuration backup", "is_correct": false}, {"id": "D", "text": "Lists routeros users", "is_correct": false}]$$::jsonb, $$'/ip firewall filter print' shows firewall filter rules.$$::text, $${"https://mikrotik.com/training"}$$::text[], $$4.0 Firewall and NAT$$::text, 14.29, 'e80a55ceebf92eae', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('da450196-6b0b-5afd-9b38-558eb5a2f778', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$What is the term for a firewall filter action marking traffic for drop priority?$$::text, $$[{"id": "A", "text": "Loss priority", "is_correct": true}, {"id": "B", "text": "Input filter", "is_correct": false}, {"id": "C", "text": "Filter term", "is_correct": false}, {"id": "D", "text": "Firewall filter", "is_correct": false}]$$::jsonb, $$Loss priority: A firewall filter action marking traffic for drop priority.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, 'e066d291f33263ba', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('dee37e3e-aded-54d6-a91c-838dde49f410', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 2, 'remember', $$What is the term for a match/action block within a firewall filter?$$::text, $$[{"id": "A", "text": "Filter term", "is_correct": true}, {"id": "B", "text": "Output filter", "is_correct": false}, {"id": "C", "text": "Loss priority", "is_correct": false}, {"id": "D", "text": "Firewall filter", "is_correct": false}]$$::jsonb, $$Filter term: A match/action block within a firewall filter.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncia-junos.html"}$$::text[], $$6.0 Routing Policy and Firewall Filters$$::text, 16.67, '2e6cae51d18435d9', true, $$$$::text, $$firewall-filter$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

-- +goose StatementBegin
INSERT INTO questions (id, exam_id, track_id, question_type, difficulty, bloom_level, body, options, explanation, reference_urls, blueprint_section, blueprint_weight, content_hash, is_active, subtopic, command_family, archetype) VALUES ('f8f3997d-9d7c-581f-9bc0-ce95b33d2d75', 'b0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000001', 'single-choice', 3, 'understand', $$What does the Junos command 'show route table' display?$$::text, $$[{"id": "A", "text": "displays EVPN MAC database", "is_correct": false}, {"id": "B", "text": "displays IS-IS adjacencies", "is_correct": false}, {"id": "C", "text": "Displays a specific routing table", "is_correct": true}, {"id": "D", "text": "displays CoS configuration", "is_correct": false}]$$::jsonb, $$'show route table' displays a specific routing table.$$::text, $${"https://www.juniper.net/us/en/training/certification/certification-tracks/jncip-ent.html"}$$::text[], $$7.0 Layer 3 VPN$$::text, 10.0, '13186140754d41c3', true, $$$$::text, $$show-route$$::text, $$glossary$$::text) ON CONFLICT (id) DO NOTHING;
-- +goose StatementEnd

