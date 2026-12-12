-- =============================================
-- Recruitment & ATS Fixes:
-- 1. Expand documents bucket to 10MB + allow PDF, DOC, DOCX, JPG, PNG, WebP (for KTP/Ijazah/Sertifikat)
-- 2. Add stage_history JSONB to applicants for full stage progression tracking
-- 3. Ensure clean RLS & grants for jobs, applicants, and documents storage
-- =============================================

-- 1. Expand documents bucket so candidates can upload CV (PDF/DOCX) & KTP/Ijazah/Sertifikat (JPG/PNG/WebP/PDF)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  false,
  10485760,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-word.document.macroEnabled.12',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Clean storage policies for documents bucket:
-- Public/anon applicants can upload into applications/*, HR/Admin can read/update/delete all documents.
DROP POLICY IF EXISTS "Anyone can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can view documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete documents" ON storage.objects;
DROP POLICY IF EXISTS "HR can view applicant documents" ON storage.objects;
DROP POLICY IF EXISTS "HR can delete documents" ON storage.objects;
DROP POLICY IF EXISTS "Public document access" ON storage.objects;

CREATE POLICY "Applicants can upload application documents"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'documents'
    AND (name LIKE 'applications/%' OR public.can_manage_hr(auth.uid()))
  );

CREATE POLICY "HR can view applicant documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'documents'
    AND public.can_manage_hr(auth.uid())
  );

CREATE POLICY "HR can update applicant documents"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'documents' AND public.can_manage_hr(auth.uid()))
  WITH CHECK (bucket_id = 'documents' AND public.can_manage_hr(auth.uid()));

CREATE POLICY "HR can delete applicant documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'documents' AND public.can_manage_hr(auth.uid()));

-- 2. Add stage_history column to applicants for tracking every stage change
ALTER TABLE public.applicants
  ADD COLUMN IF NOT EXISTS stage_history JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Backfill initial stage_history entry for any existing applicant
UPDATE public.applicants
SET stage_history = jsonb_build_array(
  jsonb_build_object(
    'stage', stage::text,
    'changed_at', created_at,
    'changed_by', 'Sistem'
  )
)
WHERE stage_history IS NULL OR jsonb_array_length(stage_history) = 0;

-- 3. Ensure applicants rating constraint allows NULL or 1..5 cleanly
ALTER TABLE public.applicants DROP CONSTRAINT IF EXISTS applicants_rating_check;
ALTER TABLE public.applicants
  ADD CONSTRAINT applicants_rating_check CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));

-- 4. Ensure clean grants on jobs & applicants
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.jobs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT INSERT ON public.applicants TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.applicants TO authenticated;

NOTIFY pgrst, 'reload schema';
