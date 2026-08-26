-- =============================================
-- MPU Tama — Tambahkan Keys Baru ke Site Settings
-- untuk konten yang sebelumnya hardcoded di source code
-- =============================================

INSERT INTO site_settings (key, value) VALUES
  -- Profil Perusahaan (About Page)
  ('company_vision', '""'),
  ('company_mission', '[]'),
  ('company_values', '[]'),
  ('company_history', '[]'),
  ('company_leadership', '[]'),
  ('company_certifications', '[]'),

  -- Statistik (untuk Stats Strip di homepage)
  -- Format: [{"value": "16+", "label": "Tahun Pengalaman"}, ...]
  ('stats', '{"items": []}'),

  -- Sustainability & CSR
  ('sustainability_pillars', '[]'),
  ('csr_programs', '[]'),

  -- Kontak Tambahan
  ('maps_embed_url', '""'),
  ('office_hours', '""'),

  -- SEO & Branding
  ('favicon_url', '""'),
  ('og_image_url', '""'),
  ('footer_copyright', '""')

ON CONFLICT (key) DO NOTHING;

DO $$
BEGIN
  RAISE NOTICE '✅ New site_settings keys added!';
  RAISE NOTICE '📋 Keys: company_vision, company_mission, company_values, company_history';
  RAISE NOTICE '📋 Keys: company_leadership, company_certifications, stats';
  RAISE NOTICE '📋 Keys: sustainability_pillars, csr_programs';
  RAISE NOTICE '📋 Keys: maps_embed_url, office_hours, favicon_url, og_image_url, footer_copyright';
  RAISE NOTICE '⚙️  Isi semua nilai melalui /admin/settings';
END $$;
