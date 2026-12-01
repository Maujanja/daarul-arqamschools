ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS is_graduated boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS graduated_year text,
  ADD COLUMN IF NOT EXISTS graduated_at timestamp with time zone;

CREATE INDEX IF NOT EXISTS students_graduated_year_idx
  ON public.students (is_graduated, graduated_year);

CREATE TABLE IF NOT EXISTS public.academic_year_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_year text NOT NULL,
  to_year text NOT NULL,
  promoted_count integer NOT NULL DEFAULT 0,
  graduated_count integer NOT NULL DEFAULT 0,
  teacher_assignments_copied integer NOT NULL DEFAULT 0,
  teacher_students_mapped integer NOT NULL DEFAULT 0,
  performed_by text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (from_year, to_year)
);

GRANT ALL ON public.academic_year_transitions TO service_role;

ALTER TABLE public.academic_year_transitions ENABLE ROW LEVEL SECURITY;