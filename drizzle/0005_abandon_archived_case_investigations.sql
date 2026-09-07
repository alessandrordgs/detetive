UPDATE "detetive"."investigations" AS investigation
SET "status" = 'abandoned', "updated_at" = now()
FROM "detetive"."cases" AS case_record
WHERE investigation."case_id" = case_record."id"
  AND case_record."status" = 'archived'
  AND investigation."status" = 'active';
