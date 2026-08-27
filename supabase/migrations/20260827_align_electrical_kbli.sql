-- Selaraskan identitas publik dengan fokus usaha pemasangan jaringan listrik.
-- Nilai kontak dan sosial di bawah merupakan data contoh lama, bukan data
-- perusahaan yang telah diverifikasi.

DELETE FROM public.site_settings
WHERE key = 'company';

INSERT INTO public.site_settings (key, value)
VALUES ('contact_email', '"mahesapilarutama@mputama.com"'::jsonb)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value;

UPDATE public.site_settings
SET value = '""'::jsonb
WHERE key = 'contact_phone'
  AND value IN (
    '"+62 21 5790 1234"'::jsonb,
    '"+62 21 1234 5678"'::jsonb
  );

UPDATE public.site_settings
SET value = '""'::jsonb
WHERE key = 'contact_address'
  AND value IN (
    '"Jakarta, Indonesia"'::jsonb,
    '"Menara Mahesa, Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan 12190"'::jsonb
  );

UPDATE public.site_settings
SET value = '""'::jsonb
WHERE (key, value) IN (
  ('social_facebook', '"https://facebook.com/mputama"'::jsonb),
  ('social_instagram', '"https://instagram.com/mputama"'::jsonb),
  ('social_linkedin', '"https://linkedin.com/company/mputama"'::jsonb),
  ('social_twitter', '"https://twitter.com/mputama"'::jsonb),
  ('social_youtube', '"https://youtube.com/@mputama"'::jsonb)
);
