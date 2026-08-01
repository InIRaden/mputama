# Setup Storage Buckets - MPU Tama

Panduan lengkap untuk membuat storage buckets di Supabase untuk upload logo dan dokumen.

## 🚀 Quick Start

### 1. Buka Supabase Dashboard

1. Login ke [Supabase Dashboard](https://supabase.com/dashboard)
2. Pilih project: **syajhwfnxhkcceufdwst**
3. Klik **SQL Editor** di sidebar kiri

### 2. Jalankan Migration Storage

Copy dan paste SQL berikut ke SQL Editor, lalu klik **RUN**:

```sql
-- Jalankan file: supabase/migrations/20260801_storage_buckets.sql
```

Atau copy isi dari file `20260801_storage_buckets.sql` dan paste ke SQL Editor.

### 3. Verifikasi Bucket Dibuat

Setelah migration berhasil, cek di **Storage** menu:

#### ✅ Bucket `media`

- **Public**: Yes
- **File size limit**: 2MB
- **Allowed types**: JPEG, PNG, SVG, WebP, GIF
- **Digunakan untuk**: Logo perusahaan, banner, gambar website

#### ✅ Bucket `documents`

- **Public**: Yes
- **File size limit**: 5MB
- **Allowed types**: PDF, DOC, DOCX
- **Digunakan untuk**: CV, cover letter, sertifikat pelamar

---

## 📋 Manual Setup (Jika Migration Gagal)

Jika migration SQL gagal, buat bucket secara manual:

### Cara 1: Via Dashboard UI

1. **Buka Storage**
   - Klik **Storage** di sidebar
   - Klik **New bucket**

2. **Buat Bucket `media`**
   - Name: `media`
   - Public bucket: **✓ Yes** (centang)
   - File size limit: `2097152` (2MB)
   - Allowed MIME types:
     ```
     image/jpeg
     image/jpg
     image/png
     image/svg+xml
     image/webp
     image/gif
     ```
   - Klik **Create bucket**

3. **Buat Bucket `documents`**
   - Name: `documents`
   - Public bucket: **✓ Yes** (centang)
   - File size limit: `5242880` (5MB)
   - Allowed MIME types:
     ```
     application/pdf
     application/msword
     application/vnd.openxmlformats-officedocument.wordprocessingml.document
     ```
   - Klik **Create bucket**

### Cara 2: Via SQL (Lebih Cepat)

Copy SQL berikut ke SQL Editor:

```sql
-- Create media bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  2097152,
  ARRAY['image/jpeg','image/jpg','image/png','image/svg+xml','image/webp','image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Create documents bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  true,
  5242880,
  ARRAY['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;
```

---

## 🔐 Setup RLS Policies

Setelah bucket dibuat, setup policies untuk keamanan:

### Policies untuk `media` bucket:

```sql
-- Upload: Authenticated users only
CREATE POLICY "Authenticated users can upload to media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media');

-- View: Anyone
CREATE POLICY "Anyone can view media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

-- Update/Delete: Authenticated users only
CREATE POLICY "Authenticated users can update media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can delete media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'media');
```

### Policies untuk `documents` bucket:

```sql
-- Upload: Anyone (untuk aplikasi kerja)
CREATE POLICY "Anyone can upload documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents');

-- View: Anyone
CREATE POLICY "Anyone can view documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'documents');

-- Update/Delete: Authenticated users only (HR)
CREATE POLICY "Authenticated users can update documents"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'documents');

CREATE POLICY "Authenticated users can delete documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'documents');
```

---

## ✅ Testing

### Test 1: Upload Logo

1. Login ke admin: `/auth`
2. Buka Settings: `/admin/settings`
3. Tab **Perusahaan**
4. Klik **Upload Logo**
5. Pilih file PNG/JPG
6. ✅ Harus muncul preview image
7. ✅ Logo harus tersimpan dan muncul di header

### Test 2: Upload CV

1. Buka halaman Karir: `/careers`
2. Klik **Apply** pada lowongan
3. Isi form aplikasi
4. Upload CV (PDF/DOC)
5. ✅ Upload harus berhasil tanpa error
6. ✅ Harus muncul konfirmasi "berhasil diupload"
7. Submit aplikasi
8. ✅ Aplikasi tersimpan dengan dokumen

---

## 🐛 Troubleshooting

### Error: "Bucket not found"

**Solusi:**

1. Cek di Dashboard → Storage apakah bucket `media` dan `documents` ada
2. Jika tidak ada, jalankan migration atau buat manual
3. Refresh browser setelah bucket dibuat

### Error: "File size exceeds limit"

**Solusi:**

- Logo: Maksimal 2MB (compress dulu jika lebih)
- Dokumen: Maksimal 5MB (compress PDF jika lebih)

### Error: "Invalid MIME type"

**Solusi:**

- Logo: Hanya JPG, PNG, SVG, WebP, GIF
- Dokumen: Hanya PDF, DOC, DOCX

### Error: "Access denied"

**Solusi:**

1. Cek apakah RLS policies sudah disetup
2. Untuk upload logo: Pastikan sudah login sebagai admin
3. Untuk upload CV: Tidak perlu login (public access)

### Preview Logo Tidak Muncul

**Solusi:**

1. Cek `logo_url` di table `site_settings`
2. Pastikan URL valid dan accessible
3. Cek bucket `media` bersifat public
4. Hard refresh browser (Ctrl+Shift+R)

---

## 📚 File Upload Flow

### Logo Upload (`/admin/settings`)

```
User → Click Upload Logo
  ↓
Select File (PNG/JPG/SVG)
  ↓
Frontend validates size & type
  ↓
Upload to bucket 'media'
  ↓
Get public URL
  ↓
Save URL to site_settings.logo_url
  ↓
Preview image shows immediately
  ↓
Header updates with new logo
```

### Document Upload (`/careers`)

```
Applicant → Click Apply
  ↓
Fill application form
  ↓
Upload CV/Cover Letter (PDF/DOC)
  ↓
Frontend validates size & type
  ↓
Upload to bucket 'documents'
  ↓
Get public URL
  ↓
Save URLs to applicants.documents JSONB
  ↓
Show success confirmation
  ↓
Submit application
```

---

## 🔗 Related Files

- **Migration**: `supabase/migrations/20260801_storage_buckets.sql`
- **Logo Component**: `src/routes/_authenticated/admin.settings.tsx`
- **Document Upload**: `src/components/site/DocumentUploader.tsx`
- **Upload API**: `src/lib/admin-api.ts` (uploadMedia function)

---

## 💡 Tips

1. **Gunakan format WebP** untuk logo (ukuran lebih kecil, kualitas sama)
2. **Compress PDF** sebelum upload jika ukuran >5MB
3. **Backup logo** di local sebelum ganti
4. **Test di berbagai browser** untuk memastikan kompatibilitas

---

## 📞 Need Help?

Jika masih ada masalah:

1. Cek console browser (F12) untuk error details
2. Cek Supabase Dashboard → Storage → Logs
3. Verifikasi bucket settings dan policies
4. Contact support dengan screenshot error
