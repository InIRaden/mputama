-- =============================================
-- Seed Site Settings with Default Values
-- =============================================

-- Insert default settings (use ON CONFLICT DO NOTHING to not override existing)
INSERT INTO site_settings (key, value) VALUES
  -- Company Info
  ('company_name', '"PT Mahesa Pilar Utama"'),
  ('company_tagline', '"Engineering · Construction · EPC"'),
  ('company_description', '"Penyedia layanan konstruksi, infrastruktur, engineering, procurement, dan project management berskala nasional."'),
  
  -- Contact
  ('contact_email', '"mahesapilarutama@mputama.com"'),
  ('contact_phone', '"+62 21 1234 5678"'),
  ('contact_address', '"Jakarta, Indonesia"'),
  ('contact_whatsapp', '"+62 858 8076 0901"'),
  
  -- Social Media
  ('social_facebook', '"https://facebook.com/mputama"'),
  ('social_instagram', '"https://instagram.com/mputama"'),
  ('social_linkedin', '"https://linkedin.com/company/mputama"'),
  ('social_twitter', '"https://twitter.com/mputama"'),
  ('social_youtube', '"https://youtube.com/@mputama"'),
  
  -- SEO
  ('site_title', '"PT Mahesa Pilar Utama - Leading Construction Company"'),
  ('site_description', '"Penyedia layanan konstruksi, infrastruktur, dan EPC terpercaya di Indonesia dengan pengalaman 16+ tahun"'),
  ('site_keywords', '"construction, engineering, EPC, infrastructure, Indonesia, kontraktor"')

ON CONFLICT (key) DO NOTHING;

-- =============================================
-- COMPLETION MESSAGE
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Site settings seeded successfully!';
  RAISE NOTICE '📝 Default values inserted for company info, contact, social media, and SEO';
  RAISE NOTICE '⚙️  Edit these values via /admin/settings';
END $$;
