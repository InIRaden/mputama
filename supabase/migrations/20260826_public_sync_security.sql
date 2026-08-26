-- Sinkronisasi konten publik dan pengamanan formulir lamaran.

-- Nilai lama ini berisi alamat, akun sosial, dan klaim contoh. Halaman publik
-- sekarang menggunakan key terpisah yang dapat dikelola melalui admin.
DELETE FROM public.site_settings WHERE key = 'company';

UPDATE public.site_settings
SET value = '[]'::jsonb
WHERE key = 'stats'
  AND value::text ~* '(16\+|240\+|34|1[,.]?800|triliun)';

INSERT INTO public.site_settings (key, value) VALUES
  ('hero_eyebrow', '"Engineering · Power Infrastructure"'::jsonb),
  ('hero_title', '"Membangun Infrastruktur yang Andal."'::jsonb),
  ('hero_description', '"Solusi engineering, instalasi listrik, pengadaan, dan manajemen proyek untuk kebutuhan perusahaan dan industri."'::jsonb),
  ('hero_primary_label', '"Lihat Layanan"'::jsonb),
  ('hero_primary_url', '"/services"'::jsonb),
  ('hero_secondary_label', '"Hubungi Kami"'::jsonb),
  ('hero_secondary_url', '"/contact"'::jsonb),
  ('about_image_url', '""'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Metadata media diizinkan untuk dibaca publik. Berkas media sendiri berada
-- di bucket media yang memang public; operasi tulis tetap dibatasi RLS lama.
DROP POLICY IF EXISTS "Public can view media metadata" ON public.media;
CREATE POLICY "Public can view media metadata"
  ON public.media FOR SELECT
  TO anon
  USING (folder IN ('gallery', 'publication', 'video'));

-- Dokumen lamaran tetap private. Pelamar anonim hanya boleh membuat objek baru
-- di prefix applications/ dan tidak memperoleh izin SELECT/UPDATE/DELETE.
UPDATE storage.buckets
SET public = false,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
WHERE id = 'documents';

DROP POLICY IF EXISTS "Anyone can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Public document access" ON storage.objects;
DROP POLICY IF EXISTS "Public applicants can upload private documents" ON storage.objects;
CREATE POLICY "Public applicants can upload private documents"
  ON storage.objects FOR INSERT
  TO anon
  WITH CHECK (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = 'applications'
  );

CREATE POLICY "Staff can upload applicant documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'documents' AND public.is_staff(auth.uid()));

-- Pastikan pendaftaran pelamar tetap hanya berupa INSERT, tanpa akses baca.
REVOKE SELECT, UPDATE, DELETE ON public.applicants FROM anon;
GRANT INSERT ON public.applicants TO anon;

DROP POLICY IF EXISTS "Anyone can submit application" ON public.applicants;
DROP POLICY IF EXISTS "Anyone can submit job application" ON public.applicants;
DROP POLICY IF EXISTS "applicants public apply" ON public.applicants;
DROP POLICY IF EXISTS "applicants auth apply" ON public.applicants;
CREATE POLICY "Applicants can submit valid applications"
  ON public.applicants FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    stage = 'new'
    AND notes IS NULL
    AND rating IS NULL
    AND job_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.jobs
      WHERE jobs.id = applicants.job_id
        AND jobs.status = 'published'
        AND (jobs.closes_at IS NULL OR jobs.closes_at >= NOW())
    )
  );

DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contacts;
DROP POLICY IF EXISTS "Anyone can submit contact form" ON public.contacts;
DROP POLICY IF EXISTS "contacts public insert" ON public.contacts;
DROP POLICY IF EXISTS "contacts auth insert" ON public.contacts;
CREATE POLICY "Visitors can submit new contacts"
  ON public.contacts FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'new');

-- Perbaiki fungsi pengelolaan user lama: signature pemeriksaan role dan nama
-- kolom activity_logs sebelumnya tidak sesuai dengan schema saat ini.
CREATE OR REPLACE FUNCTION public.update_user_profile(
  _user_id UUID,
  _full_name TEXT DEFAULT NULL,
  _avatar_url TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Admin role required';
  END IF;

  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (_user_id, COALESCE(_full_name, ''), _avatar_url)
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(_full_name, profiles.full_name),
    avatar_url = COALESCE(_avatar_url, profiles.avatar_url),
    updated_at = NOW();

  INSERT INTO public.activity_logs (user_id, action, entity, entity_id, detail)
  VALUES (auth.uid(), 'update', 'profiles', _user_id::TEXT, 'Updated user profile');

  RETURN json_build_object('success', true, 'user_id', _user_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_user_role(
  _user_id UUID,
  _new_role TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _validated_role public.app_role;
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin'::public.app_role) THEN
    RAISE EXCEPTION 'Super admin role required';
  END IF;

  BEGIN
    _validated_role := _new_role::public.app_role;
  EXCEPTION WHEN invalid_text_representation THEN
    RAISE EXCEPTION 'Invalid role';
  END;

  DELETE FROM public.user_roles WHERE user_id = _user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _validated_role);

  INSERT INTO public.activity_logs (user_id, action, entity, entity_id, detail)
  VALUES (auth.uid(), 'update_role', 'user_roles', _user_id::TEXT, 'Updated user role');

  RETURN json_build_object('success', true, 'user_id', _user_id, 'role', _validated_role);
END;
$$;

REVOKE ALL ON FUNCTION public.update_user_profile(UUID, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.update_user_role(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_user_profile(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_user_role(UUID, TEXT) TO authenticated;
