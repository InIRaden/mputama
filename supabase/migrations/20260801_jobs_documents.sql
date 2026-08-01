-- =============================================
-- Jobs: Add Required Documents Support
-- Allow admins to specify what documents are required for each job
-- =============================================

-- Add columns to jobs table for required documents
ALTER TABLE jobs
ADD COLUMN IF NOT EXISTS required_documents JSONB DEFAULT '["cv", "cover_letter"]'::jsonb,
ADD COLUMN IF NOT EXISTS document_instructions TEXT;

-- Add columns to applicants table for document uploads
ALTER TABLE applicants
ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '{}'::jsonb;

-- Update applicants table comment
COMMENT ON COLUMN applicants.documents IS 'JSON object storing document URLs: {"cv": "url", "portfolio": "url", etc}';
COMMENT ON COLUMN jobs.required_documents IS 'Array of required document types: ["cv", "cover_letter", "portfolio", "certificate"]';
COMMENT ON COLUMN jobs.document_instructions IS 'Instructions for what documents to upload';

-- Create function to validate applicant has all required documents
CREATE OR REPLACE FUNCTION validate_applicant_documents(
  _job_id UUID,
  _documents JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  _required_docs JSONB;
  _doc_key TEXT;
BEGIN
  -- Get required documents for the job
  SELECT required_documents INTO _required_docs
  FROM jobs
  WHERE id = _job_id;
  
  -- If no required docs specified, return true
  IF _required_docs IS NULL OR jsonb_array_length(_required_docs) = 0 THEN
    RETURN TRUE;
  END IF;
  
  -- Check each required document exists in provided documents
  FOR _doc_key IN SELECT jsonb_array_elements_text(_required_docs)
  LOOP
    IF NOT (_documents ? _doc_key) OR (_documents->_doc_key IS NULL) OR (_documents->>_doc_key = '') THEN
      RETURN FALSE;
    END IF;
  END LOOP;
  
  RETURN TRUE;
END;
$$;

-- Example data for required_documents field:
-- ["cv", "cover_letter"] - Basic application
-- ["cv", "cover_letter", "portfolio", "certificate"] - Advanced position
-- ["cv", "id_card", "diploma", "experience_letter"] - Senior position

COMMENT ON FUNCTION validate_applicant_documents IS 'Validates that applicant has uploaded all required documents for a job';

-- Update existing jobs with default required documents if NULL
UPDATE jobs
SET required_documents = '["cv", "cover_letter"]'::jsonb
WHERE required_documents IS NULL;

-- Migrate existing cv_url and cover_letter to new documents field
UPDATE applicants
SET documents = jsonb_build_object(
  'cv', COALESCE(cv_url, ''),
  'cover_letter', COALESCE(cover_letter, '')
)
WHERE documents = '{}'::jsonb OR documents IS NULL;

-- Create index for faster JSON queries
CREATE INDEX IF NOT EXISTS idx_applicants_documents ON applicants USING gin(documents);
CREATE INDEX IF NOT EXISTS idx_jobs_required_documents ON jobs USING gin(required_documents);

-- =============================================
-- COMPLETION MESSAGE
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Jobs documents feature added successfully!';
  RAISE NOTICE '📋 New fields: jobs.required_documents, jobs.document_instructions, applicants.documents';
  RAISE NOTICE '🔧 Function: validate_applicant_documents()';
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  IMPORTANT: Run 20260801_storage_buckets.sql to create storage buckets!';
  RAISE NOTICE '';
  RAISE NOTICE '📖 Usage:';
  RAISE NOTICE '1. Admin can set required_documents on jobs table';
  RAISE NOTICE '2. Applicants upload documents, stored in documents JSONB field';
  RAISE NOTICE '3. System validates all required documents are provided';
END $$;
