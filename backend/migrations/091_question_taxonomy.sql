-- +goose Up
-- +goose StatementBegin

-- Таксономия вопросов для стратифицированного генератора вариантов:
-- subtopic / command_family / archetype + актуализация кодов экзаменов
-- (JN0-649 -> JN0-650 JNCIP-ENT, JN0-663 -> JN0-664 JNCIP-SP; источники - AUDIT_CONTENT.md).

ALTER TABLE questions ADD COLUMN IF NOT EXISTS subtopic TEXT NOT NULL DEFAULT '';
ALTER TABLE questions ADD COLUMN IF NOT EXISTS command_family TEXT NOT NULL DEFAULT '';
ALTER TABLE questions ADD COLUMN IF NOT EXISTS archetype TEXT NOT NULL DEFAULT 'architecture-flow';

UPDATE exams SET code = 'JN0-650', name = replace(name, 'JN0-649', 'JN0-650') WHERE code = 'JN0-649';
UPDATE exams SET code = 'JN0-664', name = replace(name, 'JN0-663', 'JN0-664') WHERE code = 'JN0-663';

-- command_family: приоритет специфичных семейств (порядок CASE значим), только по телу вопроса.
UPDATE questions SET command_family = CASE
    WHEN body ILIKE '%commit confirmed%' THEN 'commit-confirmed'
    WHEN body ILIKE '%commit check%' THEN 'commit-check'
    WHEN body ILIKE '%rollback%' THEN 'rollback'
    WHEN body ILIKE '%rescue%' THEN 'rescue-config'
    WHEN body ILIKE '%show interfaces terse%' THEN 'show-interfaces-terse'
    WHEN body ILIKE '%show interfaces extensive%' THEN 'show-interfaces-extensive'
    WHEN body ILIKE '%show ospf neighbor%' THEN 'show-ospf-neighbor'
    WHEN body ILIKE '%show bgp summary%' THEN 'show-bgp-summary'
    WHEN body ILIKE '%show ip route%' OR body ILIKE '%show route%' THEN 'show-route'
    WHEN body ILIKE '%show spanning-tree%' THEN 'show-spanning-tree'
    WHEN body ILIKE '%policy-statement%' THEN 'policy-statement'
    WHEN body ILIKE '%firewall filter%' THEN 'firewall-filter'
    WHEN body ILIKE '%ospfv3%' THEN 'ospfv3'
    WHEN body ~* '\mospf\M' THEN 'ospf'
    WHEN body ~* '\mbgp\M' THEN 'bgp'
    WHEN body ~* '\mis-is\M' THEN 'isis'
    WHEN body ~* '\mevpn\M' THEN 'evpn'
    WHEN body ~* '\mvxlan\M' THEN 'vxlan'
    WHEN body ~* '\mpls\M' THEN 'mpls'
    WHEN body ~* '\mldp\M' THEN 'ldp'
    WHEN body ~* '\mrsvp\M' THEN 'rsvp'
    WHEN body ~* '\mvpls\M' OR body ILIKE '%l2vpn%' THEN 'l2vpn'
    WHEN body ILIKE '%l3vpn%' OR body ~* '\mvrf\M' THEN 'l3vpn'
    WHEN body ~* '\mdhcp\M' THEN 'dhcp'
    WHEN body ~* '\mnat\M' OR body ILIKE '%masquerade%' THEN 'nat'
    WHEN body ILIKE '%spanning-tree%' OR body ~* '\mrstp\M' OR body ~* '\mpvst\M' THEN 'spanning-tree'
    WHEN body ~* '\mlacp\M' THEN 'lacp'
    WHEN body ~* '\mvlan\M' OR body ILIKE '%trunk%' THEN 'vlan-trunking'
    WHEN body ~* '\mvrrp\M' THEN 'vrrp'
    WHEN body ~* '\mhsrp\M' THEN 'hsrp'
    WHEN body ~* '\mdns\M' THEN 'dns'
    WHEN body ~* '\macl\M' THEN 'acl'
    WHEN body ILIKE '%static route%' THEN 'static-routing'
    WHEN body ILIKE '%default route%' THEN 'default-route'
    ELSE ''
END;

-- subtopic: семейство, если есть; иначе секция блюпринта (доменный уровень, билдер его не капит).
UPDATE questions SET subtopic = CASE WHEN command_family <> '' THEN command_family ELSE blueprint_section END;

-- archetype
UPDATE questions SET archetype = CASE
    WHEN question_type IN ('simlet', 'topology') THEN 'cli-output'
    WHEN question_type = 'multiple-choice' THEN 'multi-select'
    WHEN body ~* '^What is the term for' OR body ~* '^Which term describes' OR body ~* '^Which statement best describes'
         OR body ~* '^What does the (Junos|Cisco IOS|RouterOS) command' OR body ~* '^Which command'
         OR body ~* '^What is [A-Z][A-Za-z0-9 .\-]{1,30}\?$' THEN 'glossary'
    WHEN body ILIKE '%policy-statement%' OR body ILIKE '%firewall filter%' THEN 'config-debug'
    WHEN body ILIKE '%most likely%' OR body ILIKE '%stuck in%' OR body ILIKE '%cannot reach%'
         OR body ILIKE '%fails%' OR body ILIKE '%unreachable%' THEN 'troubleshooting'
    ELSE 'architecture-flow'
END;

CREATE INDEX IF NOT EXISTS idx_questions_taxonomy ON questions(exam_id, archetype, command_family);

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

DROP INDEX IF EXISTS idx_questions_taxonomy;
ALTER TABLE questions DROP COLUMN IF EXISTS archetype;
ALTER TABLE questions DROP COLUMN IF EXISTS command_family;
ALTER TABLE questions DROP COLUMN IF EXISTS subtopic;
UPDATE exams SET code = 'JN0-649', name = replace(name, 'JN0-650', 'JN0-649') WHERE code = 'JN0-650';
UPDATE exams SET code = 'JN0-663', name = replace(name, 'JN0-664', 'JN0-663') WHERE code = 'JN0-664';

-- +goose StatementEnd
