-- =============================================
-- STORAGE BUCKETS CREATION
-- Create all required storage buckets with policies
-- =============================================

-- =============================================
-- 1. MEDIA BUCKET (for general uploads: logos, banners, images)
-- =============================================

-- Create media bucket if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true, -- Public bucket for website assets
  2097152, -- 2MB limit
  ARRAY[
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/svg+xml',
    'image/webp',
    'image/gif'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png', 
    'image/svg+xml',
    'image/webp',
    'image/gif'
  ];

-- Drop existing policies for media bucket
DROP POLICY IF EXISTS "Authenticated users can upload to media" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete media" ON storage.objects;

-- Media bucket policies
CREATE POLICY "Authenticated users can upload to media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media');

CREATE POLICY "Anyone can view media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can update media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can delete media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'media');

-- =============================================
-- 2. DOCUMENTS BUCKET (for job applications: CV, cover letters)
-- =============================================

-- Create documents bucket if not exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  true, -- Public for easier access (applications are public anyway)
  5242880, -- 5MB limit
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-word.document.macroEnabled.12'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-word.document.macroEnabled.12'
  ];

-- Drop existing policies for documents bucket
DROP POLICY IF EXISTS "Anyone can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read documents" ON storage.objects;
DROP POLICY IF EXISTS "HR can update documents" ON storage.objects;
DROP POLICY IF EXISTS "HR can delete documents" ON storage.objects;

-- Documents bucket policies (allow anonymous uploads for job applications)
CREATE POLICY "Anyone can upload documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents');

CREATE POLICY "Anyone can view documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'documents');

CREATE POLICY "Authenticated users can update documents"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'documents');

CREATE POLICY "Authenticated users can delete documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'documents');

-- =============================================
-- VERIFICATION
-- =============================================

DO $$
DECLARE
  media_count INT;
  docs_count INT;
BEGIN
  -- Check if buckets were created
  SELECT COUNT(*) INTO media_count FROM storage.buckets WHERE id = 'media';
  SELECT COUNT(*) INTO docs_count FROM storage.buckets WHERE id = 'documents';
  
  IF media_count > 0 AND docs_count > 0 THEN
    RAISE NOTICE '✅ Storage buckets created successfully!';
    RAISE NOTICE '';
    RAISE NOTICE '📦 MEDIA BUCKET:';
    RAISE NOTICE '   - Public: Yes (for logos, banners, images)';
    RAISE NOTICE '   - Max size: 2MB';
    RAISE NOTICE '   - Types: JPEG, PNG, SVG, WebP, GIF';
    RAISE NOTICE '   - Upload: Authenticated users only';
    RAISE NOTICE '';
    RAISE NOTICE '📦 DOCUMENTS BUCKET:';
    RAISE NOTICE '   - Public: Yes (for job applications)';
    RAISE NOTICE '   - Max size: 5MB';
    RAISE NOTICE '   - Types: PDF, DOC, DOCX';
    RAISE NOTICE '   - Upload: Anyone (for applications)';
    RAISE NOTICE '';
    RAISE NOTICE '🔐 RLS Policies applied for both buckets';
  ELSE
    RAISE WARNING '⚠️  Some buckets may not have been created properly';
  END IF;
END $$;
