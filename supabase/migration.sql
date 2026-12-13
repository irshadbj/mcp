-- Upgrade an existing IrshadMCP database to store milestones in public.tasks.milestones.
-- Milestones are JSONB objects embedded in each parent task; no child table is used.
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS milestones JSONB NOT NULL DEFAULT '[]'::jsonb;

-- If an older installation has the former child table, preserve its rows in the
-- parent task JSONB array before removing that obsolete table.
DO $$
BEGIN
  IF to_regclass('public.task_milestones') IS NOT NULL THEN
    UPDATE public.tasks AS task
    SET milestones = COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object(
          'milestone_id', milestone.milestone_id,
          'task_id', milestone.task_id,
          'title', milestone.title,
          'description', milestone.description,
          'due_date', milestone.due_date,
          'is_completed', milestone.is_completed,
          'created_at', milestone.created_at,
          'updated_at', milestone.updated_at
        )
        ORDER BY milestone.created_at, milestone.milestone_id
      )
      FROM public.task_milestones AS milestone
      WHERE milestone.task_id = task.task_id
        AND milestone.user_id = task.user_id
    ), '[]'::jsonb)
    WHERE EXISTS (
      SELECT 1 FROM public.task_milestones AS milestone
      WHERE milestone.task_id = task.task_id
        AND milestone.user_id = task.user_id
    );
    DROP TABLE public.task_milestones;
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';

-- Stable page order within each booklet.
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_pages_booklet_order ON public.pages (booklet, sort_order, updated_at DESC);
NOTIFY pgrst, 'reload schema';
