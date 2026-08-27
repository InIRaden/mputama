-- Keep the public media bucket available for website illustrations while limiting writes to staff.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "media read all" ON storage.objects;
DROP POLICY IF EXISTS "media staff insert" ON storage.objects;
DROP POLICY IF EXISTS "media staff update" ON storage.objects;
DROP POLICY IF EXISTS "media staff delete" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload to media" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete media" ON storage.objects;

CREATE POLICY "media public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "media content staff insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.can_manage_content(auth.uid()));

CREATE POLICY "media content staff update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.can_manage_content(auth.uid()))
  WITH CHECK (bucket_id = 'media' AND public.can_manage_content(auth.uid()));

CREATE POLICY "media content staff delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.can_manage_content(auth.uid()));
