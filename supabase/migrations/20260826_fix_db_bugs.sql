-- =============================================
-- MPU Tama — Fix Database Bugs & Security
-- =============================================

-- 1. Fix: Tambahkan kembali rating constraint yang hilang di migration 473f8658
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'applicants_rating_check' AND conrelid = 'applicants'::regclass
  ) THEN
    ALTER TABLE applicants ADD CONSTRAINT applicants_rating_check CHECK (rating BETWEEN 1 AND 5);
  END IF;
END $$;

-- 2. Fix: Tambahkan kembali UNIQUE constraint file_path yang hilang di 473f8658
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'media_file_path_key' AND conrelid = 'media'::regclass
  ) THEN
    ALTER TABLE media ADD CONSTRAINT media_file_path_key UNIQUE (file_path);
  END IF;
END $$;

-- 3. Fix: Tambahkan indexes yang hilang
CREATE INDEX IF NOT EXISTS idx_applicants_email ON applicants(email);
CREATE INDEX IF NOT EXISTS idx_media_uploaded_by ON media(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- 4. Fix: Documents bucket harus PRIVATE (bukan public)
-- CV, KTP, ijazah pelamar tidak boleh dapat diakses publik
UPDATE storage.buckets SET public = false WHERE id = 'documents';

-- 5. Fix: Hapus kebijakan akses anonim untuk documents bucket
DROP POLICY IF EXISTS "Anyone can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can view documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Public document access" ON storage.objects;

-- 6. Buat ulang kebijakan documents yang aman (hanya authenticated user dengan role HR)
CREATE POLICY "HR can view applicant documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      -- HR, admin, super_admin dapat melihat semua dokumen
      EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = auth.uid()
          AND role IN ('super_admin', 'admin', 'hr')
      )
      -- Atau pemilik file (berdasarkan prefix path)
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'documents');

CREATE POLICY "HR can delete documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'documents'
    AND EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
        AND role IN ('super_admin', 'admin', 'hr')
    )
  );

-- 7. Fix: validate_applicant_documents - tambahkan SET search_path (security definer)
CREATE OR REPLACE FUNCTION validate_applicant_documents(
  _job_id UUID,
  _documents JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _required_docs JSONB;
  _doc_key TEXT;
BEGIN
  SELECT required_documents INTO _required_docs
  FROM jobs WHERE id = _job_id;

  IF _required_docs IS NULL OR jsonb_array_length(_required_docs) = 0 THEN
    RETURN TRUE;
  END IF;

  FOR _doc_key IN SELECT jsonb_array_elements_text(_required_docs)
  LOOP
    IF _documents IS NULL OR NOT (_documents ? _doc_key) OR (_documents->>_doc_key) = '' THEN
      RETURN FALSE;
    END IF;
  END LOOP;

  RETURN TRUE;
END;
$$;

-- Revoke public execute untuk keamanan
REVOKE EXECUTE ON FUNCTION validate_applicant_documents FROM PUBLIC;
GRANT EXECUTE ON FUNCTION validate_applicant_documents TO authenticated;

-- 8. Fix: Batasi akses view users_with_roles hanya untuk admin
-- Drop view yang tidak aman
DROP VIEW IF EXISTS users_with_roles;

-- Buat ulang sebagai SECURITY DEFINER function (lebih aman daripada view tanpa RLS)
CREATE OR REPLACE FUNCTION get_users_with_roles()
RETURNS TABLE (
  user_id UUID,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ,
  last_sign_in_at TIMESTAMPTZ,
  email_confirmed_at TIMESTAMPTZ,
  role app_role,
  role_assigned_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Hanya admin yang bisa melihat semua user
  IF NOT is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied: Admin role required';
  END IF;

  RETURN QUERY
  SELECT
    u.id AS user_id,
    u.email::TEXT,
    p.full_name,
    p.avatar_url,
    u.created_at,
    u.last_sign_in_at,
    u.email_confirmed_at,
    ur.role,
    ur.created_at AS role_assigned_at
  FROM auth.users u
  LEFT JOIN profiles p ON p.id = u.id
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  ORDER BY u.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION get_users_with_roles TO authenticated;

DO $$
BEGIN
  RAISE NOTICE '✅ Database security fixes applied successfully!';
  RAISE NOTICE '🔒 Documents bucket: now PRIVATE (CV/KTP/documents are protected)';
  RAISE NOTICE '🔒 users_with_roles view: replaced with secure function';
  RAISE NOTICE '🔒 validate_applicant_documents: SET search_path added';
  RAISE NOTICE '✅ Missing indexes added';
  RAISE NOTICE '✅ Rating constraint restored';
  RAISE NOTICE '✅ Media file_path UNIQUE constraint restored';
END $$;
