-- Jalur khusus formulir publik. Fungsi hanya menerima kolom yang aman,
-- memaksa status awal, dan tidak membuka SELECT tabel contacts kepada anon.
CREATE OR REPLACE FUNCTION public.submit_contact_message(
  p_name TEXT,
  p_email TEXT,
  p_phone TEXT DEFAULT NULL,
  p_company TEXT DEFAULT NULL,
  p_subject TEXT DEFAULT 'General Inquiry',
  p_message TEXT DEFAULT ''
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_contact_id UUID;
  normalized_email TEXT := lower(trim(COALESCE(p_email, '')));
BEGIN
  IF length(trim(COALESCE(p_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Nama wajib diisi.' USING ERRCODE = '22023';
  END IF;

  IF normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' THEN
    RAISE EXCEPTION 'Format email tidak valid.' USING ERRCODE = '22023';
  END IF;

  IF length(trim(COALESCE(p_message, ''))) < 5 THEN
    RAISE EXCEPTION 'Pesan terlalu pendek.' USING ERRCODE = '22023';
  END IF;

  IF length(p_name) > 120
     OR length(p_email) > 200
     OR length(COALESCE(p_phone, '')) > 40
     OR length(COALESCE(p_company, '')) > 160
     OR length(COALESCE(p_subject, '')) > 200
     OR length(p_message) > 4000 THEN
    RAISE EXCEPTION 'Isi formulir melebihi batas.' USING ERRCODE = '22023';
  END IF;

  IF (
    SELECT count(*)
    FROM public.contacts
    WHERE email = normalized_email
      AND created_at >= now() - interval '10 minutes'
  ) >= 3 THEN
    RAISE EXCEPTION 'Terlalu banyak pesan. Silakan coba kembali nanti.' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.contacts (
    name,
    email,
    phone,
    company,
    subject,
    message,
    status,
    handled_by,
    internal_note
  )
  VALUES (
    trim(p_name),
    normalized_email,
    NULLIF(trim(COALESCE(p_phone, '')), ''),
    NULLIF(trim(COALESCE(p_company, '')), ''),
    COALESCE(NULLIF(trim(COALESCE(p_subject, '')), ''), 'General Inquiry'),
    trim(p_message),
    'new',
    NULL,
    NULL
  )
  RETURNING id INTO new_contact_id;

  RETURN new_contact_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT)
  FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT)
  TO anon, authenticated;

-- Pengunjung hanya menggunakan RPC di atas. Admin tetap dapat mengelola inbox.
REVOKE INSERT ON public.contacts FROM anon;

NOTIFY pgrst, 'reload schema';
