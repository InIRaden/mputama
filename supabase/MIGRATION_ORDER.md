# 🗂️ Migration Order - MPU Tama

Urutan yang **HARUS** diikuti saat menjalankan migration SQL di Supabase.

## ⚠️ PENTING: Jalankan Sesuai Urutan!

Jalankan file SQL ini **satu per satu** di Supabase Dashboard → SQL Editor:

### 1️⃣ Initial Schema (Database Tables)

```
File: 20260801_initial_schema.sql
Durasi: ~5 detik
```

**Isi:**

- 15 tables (users, roles, services, projects, articles, jobs, applicants, dll)
- 6 RBAC functions (has_role, can_view, can_edit, dll)
- RLS policies untuk semua tables
- Indexes untuk performa

**Cara Jalankan:**

1. Buka SQL Editor
2. Copy isi file `20260801_initial_schema.sql`
3. Paste dan klik **RUN**
4. ✅ Tunggu sampai muncul "Query Success"

---

### 2️⃣ Storage Buckets (Media & Documents)

```
File: 20260801_storage_buckets.sql
Durasi: ~2 detik
```

**Isi:**

- Bucket `media` (untuk logo, banner, images)
- Bucket `documents` (untuk CV, sertifikat)
- RLS policies untuk upload/view/delete
- File size limits & MIME type validation

**Cara Jalankan:**

1. Copy isi file `20260801_storage_buckets.sql`
2. Paste di SQL Editor
3. Klik **RUN**
4. ✅ Verify di **Storage** menu: ada 2 buckets

**Troubleshooting:**

- Jika error "bucket already exists": OK, skip dan lanjut
- Jika error lain: Lihat `SETUP_STORAGE.md` untuk manual setup

---

### 3️⃣ Jobs Documents Feature

```
File: 20260801_jobs_documents.sql
Durasi: ~2 detik
```

**Isi:**

- Field `required_documents` di table `jobs`
- Field `documents` di table `applicants`
- Function `validate_applicant_documents()`
- Indexes untuk JSONB queries

**Cara Jalankan:**

1. Copy isi file `20260801_jobs_documents.sql`
2. Paste di SQL Editor
3. Klik **RUN**
4. ✅ Check table `jobs` dan `applicants` punya field baru

---

### 4️⃣ Site Settings Seed Data

```
File: 20260801_site_settings_seed.sql
Durasi: ~1 detik
```

**Isi:**

- Default values untuk site_settings
- Company info (nama, tagline, dll)
- Contact info (email, phone, address)
- Social media links
- SEO defaults

**Cara Jalankan:**

1. Copy isi file `20260801_site_settings_seed.sql`
2. Paste di SQL Editor
3. Klik **RUN**
4. ✅ Check table `site_settings` terisi data

**Note:**

- Data ini bisa diedit nanti via `/admin/settings`
- Ganti semua nilai default dengan data perusahaan asli

---

## ✅ Verification Checklist

Setelah semua migration selesai, verifikasi:

### Database Tables (15 total)

- [ ] `users` - User accounts
- [ ] `user_roles` - Role assignments (admin, hr, editor)
- [ ] `services` - Layanan perusahaan
- [ ] `projects` - Portfolio proyek
- [ ] `articles` - News & blog posts
- [ ] `jobs` - Lowongan kerja
- [ ] `applicants` - Data pelamar
- [ ] `testimonials` - Testimoni klien
- [ ] `partners` - Partner perusahaan
- [ ] `banners` - Homepage banners
- [ ] `media` - Media library
- [ ] `contacts` - Contact form submissions
- [ ] `activity_logs` - Audit trail
- [ ] `site_settings` - Global settings
- [ ] `email_queue` - Email notifications

### Storage Buckets (2 total)

- [ ] `media` - Public, 2MB, images only
- [ ] `documents` - Public, 5MB, PDF/DOC only

### Functions (7 total)

- [ ] `has_role(role_name)` - Check user role
- [ ] `can_view(table_name)` - Permission check
- [ ] `can_edit(table_name)` - Permission check
- [ ] `can_delete(table_name)` - Permission check
- [ ] `log_activity()` - Auto logging
- [ ] `validate_applicant_documents()` - Document validation
- [ ] `get_setting(key)` - Get site setting value

### Site Settings (Check `/admin/settings`)

- [ ] Company name & tagline
- [ ] Contact email & phone
- [ ] Social media links
- [ ] SEO metadata

---

## 🐛 Common Errors & Fixes

### Error: "relation already exists"

**Fix:** Table sudah ada, skip dan lanjut ke migration berikutnya

### Error: "bucket already exists"

**Fix:** Bucket sudah dibuat, ini OK, lanjut saja

### Error: "permission denied"

**Fix:** Login sebagai database owner/admin di Supabase Dashboard

### Error: "function does not exist"

**Fix:** Jalankan migration #1 dulu (`initial_schema.sql`)

### Error: "column already exists"

**Fix:** Migration sudah pernah dijalankan, skip

---

## 🔄 Re-running Migrations

Jika perlu reset dan mulai dari awal:

```sql
-- ⚠️ WARNING: Ini akan HAPUS SEMUA DATA!
-- Jangan jalankan di production!

-- Drop all tables
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

-- Drop all storage buckets (via Dashboard → Storage)
-- Manual: Delete bucket 'media' dan 'documents'

-- Setelah itu jalankan ulang dari Migration #1
```

---

## 📚 Next Steps

Setelah semua migration selesai:

1. **Setup Super Admin**
   - Lihat: `QUICK_START.md` bagian "Create Super Admin"

2. **Test Upload Features**
   - Logo: `/admin/settings` → Upload logo
   - Documents: `/careers` → Apply job → Upload CV

3. **Configure Email (Optional)**
   - Edge Functions untuk email notifications
   - Lihat: `supabase/functions/README.md`

4. **Deploy to Vercel**
   - Setup env vars
   - Connect to GitHub
   - Deploy!

---

## 📞 Need Help?

- **Storage issues**: Lihat `SETUP_STORAGE.md`
- **Auth issues**: Lihat `SETUP_AUTH.md`
- **General setup**: Lihat `QUICK_START.md`
- **Production checklist**: Lihat `READY_FOR_PRODUCTION.md`
