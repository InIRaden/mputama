-- =============================================
-- MPU Tama — Hapus Seluruh Data Fiktif dari Database
-- PERINGATAN: Jalankan SELECT terlebih dahulu sebelum DELETE
-- =============================================

-- Verifikasi data sebelum dihapus
-- SELECT * FROM testimonials WHERE name IN ('Ir. Bambang Suryadi', 'Dr. Andini Pratama', 'Hendra Wijaya');
-- SELECT * FROM partners WHERE name IN ('Pertamina', 'PLN', 'Hutama Karya', 'Wijaya Karya', 'Adhi Karya', 'Waskita', 'Chandra Asri', 'PUPR', 'Jasa Marga', 'Pelindo', 'Angkasa Pura', 'Krakatau Steel');
-- SELECT * FROM projects WHERE slug IN ('tol-trans-sumatera-seksi-7', 'refinery-balikpapan-upgrade', 'menara-cipta-jakarta', 'bendungan-cikadu', 'plant-petrokimia-cilegon', 'kantor-pusat-bumn-energi');
-- SELECT * FROM articles WHERE slug IN ('mpu-raih-penghargaan-kontraktor-terbaik-2025', 'groundbreaking-bendungan-multifungsi', 'sustainability-report-2024', 'kemitraan-strategis-teknologi-bim');
-- SELECT * FROM jobs WHERE slug IN ('senior-project-manager', 'civil-engineer', 'qhse-manager', 'procurement-specialist', 'esg-analyst', 'site-supervisor');

-- =============================================
-- HAPUS DATA FIKTIF (seeded pada 2026-08-01 oleh migration 473f8658)
-- Filter: created_at < '2026-08-02' untuk menghindari menghapus data asli
-- =============================================

-- 1. Hapus testimoni fiktif (menggunakan nama orang fiktif dari BUMN nyata)
DELETE FROM testimonials
WHERE name IN ('Ir. Bambang Suryadi', 'Dr. Andini Pratama', 'Hendra Wijaya')
  AND created_at < '2026-08-02 00:00:00+00';

-- 2. Hapus mitra fiktif (BUMN nyata yang bukan mitra yang terverifikasi)
DELETE FROM partners
WHERE name IN (
  'Pertamina', 'PLN', 'Hutama Karya', 'Wijaya Karya',
  'Adhi Karya', 'Waskita', 'Chandra Asri', 'PUPR',
  'Jasa Marga', 'Pelindo', 'Angkasa Pura', 'Krakatau Steel'
)
  AND created_at < '2026-08-02 00:00:00+00';

-- 3. Hapus proyek fiktif (menggunakan nama klien BUMN nyata tanpa verifikasi)
DELETE FROM projects
WHERE slug IN (
  'tol-trans-sumatera-seksi-7',
  'refinery-balikpapan-upgrade',
  'menara-cipta-jakarta',
  'bendungan-cikadu',
  'plant-petrokimia-cilegon',
  'kantor-pusat-bumn-energi'
)
  AND created_at < '2026-08-02 00:00:00+00';

-- 4. Hapus artikel fiktif (klaim penghargaan yang tidak terverifikasi)
DELETE FROM articles
WHERE slug IN (
  'mpu-raih-penghargaan-kontraktor-terbaik-2025',
  'groundbreaking-bendungan-multifungsi',
  'sustainability-report-2024',
  'kemitraan-strategis-teknologi-bim'
)
  AND created_at < '2026-08-02 00:00:00+00';

-- 5. Hapus lowongan fiktif
DELETE FROM jobs
WHERE slug IN (
  'senior-project-manager',
  'civil-engineer',
  'qhse-manager',
  'procurement-specialist',
  'esg-analyst',
  'site-supervisor'
)
  AND created_at < '2026-08-02 00:00:00+00';

-- 6. Update site_settings — hapus nilai fiktif, ganti dengan nilai netral yang bisa diedit admin
-- Alamat "Menara Mahesa" dan nomor telepon placeholder dihapus
UPDATE site_settings SET value = '""' WHERE key IN ('contact_phone', 'contact_address') AND value IN (
  '"+62 21 5790 1234"',
  '"+62 21 1234 5678"',
  '"Menara Mahesa, Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan 12190"'
);

-- Reset social media yang menuju URL fiktif (bukan URL asli perusahaan)
UPDATE site_settings SET value = '""' WHERE key IN (
  'social_facebook', 'social_instagram', 'social_linkedin', 'social_twitter', 'social_youtube'
) AND value IN (
  '"https://facebook.com/mputama"',
  '"https://instagram.com/mputama"',
  '"https://linkedin.com/company/mputama"',
  '"https://twitter.com/mputama"',
  '"https://youtube.com/@mputama"'
);

-- Reset site description yang mengandung klaim "16+ tahun"
UPDATE site_settings SET value = '"PT Mahesa Pilar Utama menyediakan layanan engineering, instalasi listrik, infrastruktur tenaga, pengadaan, dan manajemen proyek."'
WHERE key = 'company_description'
  AND (value::text LIKE '%16+%' OR value::text LIKE '%240+%' OR value::text LIKE '%22 triliun%');

UPDATE site_settings SET value = '"PT Mahesa Pilar Utama menyediakan layanan engineering, instalasi listrik, infrastruktur tenaga, pengadaan, dan manajemen proyek."'
WHERE key = 'site_description'
  AND (value::text LIKE '%16+%' OR value::text LIKE '%240+%' OR value::text LIKE '%22 triliun%');

DO $$
BEGIN
  RAISE NOTICE '✅ Data fiktif berhasil dihapus dari database.';
  RAISE NOTICE '📋 Dihapus: testimonials, partners, projects, articles, jobs fiktif';
  RAISE NOTICE '⚙️  Site settings disetel ulang ke nilai netral';
  RAISE NOTICE '⚠️  Silakan isi data asli perusahaan melalui /admin/settings';
END $$;
