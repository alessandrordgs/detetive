UPDATE "detetive"."cases"
SET "status" = 'archived', "updated_at" = now()
WHERE "status" = 'ready'
  AND "world_state" ? 'solutionGraph'
  AND (
    NOT ("world_state" ? 'methodCategory')
    OR jsonb_typeof("world_state" -> 'secrets') IS DISTINCT FROM 'array'
    OR jsonb_typeof("world_state" -> 'lies') IS DISTINCT FROM 'array'
    OR NOT (("world_state" -> 'solutionGraph' -> 0) ? 'supportIds')
    OR EXISTS (
      SELECT 1
      FROM jsonb_array_elements("world_state" -> 'evidences') AS evidence
      WHERE NOT EXISTS (
        SELECT 1
        FROM jsonb_array_elements("world_state" -> 'hotspots') AS hotspot
        WHERE hotspot ->> 'evidenceId' = evidence ->> 'id'
      )
    )
  );
