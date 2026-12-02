-- Freeze legacy display labels before future catalog edits. Existing events,
-- including locked reviews and assessments, are left byte-for-byte intact.
ALTER TABLE evidence_types ADD COLUMN original_label TEXT;
ALTER TABLE mistake_types ADD COLUMN original_label TEXT;
ALTER TABLE rules ADD COLUMN original_label TEXT;
ALTER TABLE evidence_types ADD COLUMN display_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE mistake_types ADD COLUMN display_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE rules ADD COLUMN display_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE evidence_observations ADD COLUMN label_at_selection TEXT;
ALTER TABLE trade_mistakes ADD COLUMN label_at_selection TEXT;
ALTER TABLE rule_assessments ADD COLUMN label_at_selection TEXT;

UPDATE evidence_types SET original_label=label;
UPDATE mistake_types SET original_label=label;
UPDATE rules SET original_label=label;

WITH ordered AS (SELECT evidence_type_id AS id, ROW_NUMBER() OVER (PARTITION BY workspace_id ORDER BY family,label,evidence_type_id) AS rank FROM evidence_types)
UPDATE evidence_types SET display_order=(SELECT rank FROM ordered WHERE id=evidence_type_id);
WITH ordered AS (SELECT mistake_type_id AS id, ROW_NUMBER() OVER (ORDER BY mistake_group,label,mistake_type_id) AS rank FROM mistake_types)
UPDATE mistake_types SET display_order=(SELECT rank FROM ordered WHERE id=mistake_type_id);
WITH ordered AS (SELECT rule_id AS id, ROW_NUMBER() OVER (PARTITION BY workspace_id ORDER BY scope,label,rule_id) AS rank FROM rules)
UPDATE rules SET display_order=(SELECT rank FROM ordered WHERE id=rule_id);
