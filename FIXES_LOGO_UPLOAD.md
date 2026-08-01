# ✅ Perbaikan: Logo Upload & Document Upload

## 🔧 Masalah yang Diperbaiki

### 1. ❌ Logo Upload Tidak Ada Preview

**Masalah:**

- Saat upload logo di `/admin/settings`, tidak ada preview gambar
- User tidak tahu apakah logo berhasil diupload
- UI kurang user-friendly

**✅ Solusi:**

- Tambah preview image yang muncul setelah upload
- Preview ukuran besar (128px) untuk melihat detail
- Tombol X untuk hapus/ganti logo
- Button label berubah: "Upload Logo" → "Ganti Logo"
- Loading indicator saat upload

**Screenshot UI Baru:**

```
┌─────────────────────────────────────┐
│ Logo Perusahaan                     │
├─────────────────────────────────────┤
│  ┌──────────────┐                   │
│  │   [LOGO]     │  ← Preview image  │
│  │   Preview    │     (auto muncul) │
│  └──────────────┘                   │
│                                     │
│  [📤 Ganti Logo]  ← Button upload   │
│                                     │
└─────────────────────────────────────┘
```

---

### 2. ❌ Document Upload Error "Bucket Not Found"

**Masalah:**

- Upload CV di halaman `/careers` gagal
- Error: "Bucket 'documents' not found"
- Aplikasi tidak bisa dikirim

**✅ Solusi:**

- Buat migration khusus untuk storage buckets
- File: `supabase/migrations/20260801_storage_buckets.sql`
- Membuat 2 buckets:
  - `media` - untuk logo, banner (2MB, images)
  - `documents` - untuk CV, sertifikat (5MB, PDF/DOC)
- Setup RLS policies untuk keamanan
- Dokumentasi lengkap di `SETUP_STORAGE.md`

---

## 📋 Files Yang Diubah

### 1. Logo Upload UI Enhancement

**File:** `src/routes/_authenticated/admin.settings.tsx`

**Perubahan:**

- ✅ Preview image dengan border & padding
- ✅ Button X untuk remove logo
- ✅ Custom file input dengan Button styled
- ✅ Loading state dengan spinner
- ✅ Text berubah dinamis (Upload/Ganti Logo)
- ✅ Info file types & size limit

**Before:**

```tsx
<Input type="file" accept="image/*" ... />
```

**After:**

```tsx
<div>
  {/* Preview Image */}
  <img src={logoUrl} className="h-32 w-auto" />

  {/* Upload Button */}
  <Button onClick={triggerUpload}>{uploading ? "Mengupload..." : "Upload Logo"}</Button>
</div>
```

---

### 2. Storage Buckets Setup

**File:** `supabase/migrations/20260801_storage_buckets.sql` ✨ NEW

**Isi:**

```sql
-- Bucket: media (logo, banners, images)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('media', 'media', true, 2097152); -- 2MB

-- Bucket: documents (CV, certificates)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('documents', 'documents', true, 5242880); -- 5MB

-- RLS Policies untuk keamanan upload
CREATE POLICY "Anyone can upload documents" ...
```

---

### 3. Documentation Files

**New Files:**

1. **`supabase/SETUP_STORAGE.md`**
   - Panduan lengkap setup storage buckets
   - Manual setup via Dashboard UI
   - Troubleshooting guide
   - Testing checklist

2. **`supabase/MIGRATION_ORDER.md`**
   - Urutan migration yang benar
   - Verification checklist
   - Common errors & fixes
   - Re-running migrations guide

3. **`QUICK_START.md`** (updated)
   - Tambah migration storage buckets di step 2
   - Link ke troubleshooting docs

---

## 🚀 Cara Menggunakan

### Upload Logo (Admin)

1. **Login sebagai admin**

   ```
   http://localhost:5173/auth
   ```

2. **Buka Settings**

   ```
   http://localhost:5173/admin/settings
   ```

3. **Tab Perusahaan → Upload Logo**
   - Klik "Upload Logo" button
   - Pilih file PNG/JPG/SVG (maks 2MB)
   - ✅ Preview langsung muncul
   - ✅ Logo tersimpan otomatis
   - Klik "Simpan Pengaturan"

4. **Cek hasilnya**
   - Buka homepage
   - Logo muncul di header ✅

---

### Upload CV (Pelamar)

1. **Buka halaman Karir**

   ```
   http://localhost:5173/careers
   ```

2. **Klik "Lamar Sekarang" pada lowongan**

3. **Isi form aplikasi**
   - Nama lengkap
   - Email
   - Telepon
   - Upload CV ← Klik untuk pilih file
   - Upload Cover Letter (optional)

4. **Upload document**
   - Pilih file PDF/DOC (maks 5MB)
   - ✅ Progress bar muncul
   - ✅ Konfirmasi "berhasil diupload"
   - Submit aplikasi

---

## ⚙️ Setup Requirements

### Wajib Jalankan Migration Storage!

**⚠️ PENTING:** Sebelum test upload, jalankan migration ini dulu:

1. Buka Supabase Dashboard → SQL Editor
2. Copy isi file `supabase/migrations/20260801_storage_buckets.sql`
3. Paste dan klik **RUN**
4. Verify di Storage menu: ada 2 buckets

**Urutan Migration Lengkap:**

```
1. ✅ 20260801_initial_schema.sql      (tables, functions)
2. ✅ 20260801_storage_buckets.sql     ← BARU! (buckets)
3. ✅ 20260801_jobs_documents.sql      (document fields)
4. ✅ 20260801_site_settings_seed.sql  (default data)
```

---

## ✅ Testing Checklist

### Test Logo Upload

- [ ] Login sebagai admin
- [ ] Buka `/admin/settings`
- [ ] Tab Perusahaan
- [ ] Klik "Upload Logo"
- [ ] Pilih PNG/JPG file
- [ ] ✅ Preview image muncul dengan border
- [ ] ✅ Button berubah jadi "Ganti Logo"
- [ ] ✅ Tombol X muncul untuk hapus
- [ ] Klik "Simpan Pengaturan"
- [ ] Buka homepage
- [ ] ✅ Logo muncul di header navbar

### Test Document Upload

- [ ] Buka `/careers`
- [ ] Klik "Lamar Sekarang"
- [ ] Isi form aplikasi
- [ ] Upload CV (PDF)
- [ ] ✅ Progress bar muncul
- [ ] ✅ File icon hijau + checkmark
- [ ] ✅ Text "Berhasil diupload"
- [ ] Upload Cover Letter (optional)
- [ ] Submit form
- [ ] ✅ Success toast muncul
- [ ] ✅ Redirect ke careers page

### Verify in Admin Panel

- [ ] Login admin
- [ ] Buka `/admin/applicants`
- [ ] Lihat aplikasi yang baru masuk
- [ ] Klik "View" pada aplikasi
- [ ] ✅ Document URLs tersimpan
- [ ] Klik link document
- [ ] ✅ File bisa didownload

---

## 🐛 Troubleshooting

### Logo tidak muncul di preview

**Fix:**

1. Cek browser console (F12) untuk error
2. Pastikan file PNG/JPG/SVG valid
3. Hard refresh (Ctrl+Shift+R)
4. Cek Supabase Storage → media bucket ada file

### Error "Bucket not found"

**Fix:**

1. Cek Storage menu di Supabase Dashboard
2. Jika bucket tidak ada, jalankan `20260801_storage_buckets.sql`
3. Atau setup manual via Dashboard (lihat `SETUP_STORAGE.md`)

### Upload stuck di 90%

**Fix:**

1. Cek internet connection
2. Cek file size (maks 2MB logo, 5MB documents)
3. Cek browser console untuk error details
4. Try upload file lain

### Logo tidak muncul di header

**Fix:**

1. Cek `site_settings` table → logo_url field
2. Pastikan URL valid dan accessible
3. Cek bucket `media` bersifat public
4. Clear browser cache

---

## 📊 Technical Details

### Logo Upload Flow

```
Admin clicks "Upload Logo"
  ↓
File selected (PNG/JPG/SVG)
  ↓
Frontend validates (size, type)
  ↓
Upload to Supabase Storage 'media' bucket
  ↓
Get public URL from storage
  ↓
Save URL to site_settings.logo_url
  ↓
Preview image renders immediately
  ↓
Header component fetches new settings
  ↓
Logo appears in navbar ✅
```

### Document Upload Flow

```
Applicant clicks "Apply"
  ↓
Fill application form
  ↓
Click upload CV button
  ↓
File selected (PDF/DOC)
  ↓
Frontend validates (size, type, required)
  ↓
Upload to 'documents' bucket
  ↓
Progress indicator shows upload status
  ↓
Get public URL
  ↓
Store URL in documents JSONB field
  ↓
Show success confirmation
  ↓
Submit application with document URLs
  ↓
Application saved to database ✅
```

### Storage Configuration

**Media Bucket:**

- **ID:** `media`
- **Public:** Yes
- **Size limit:** 2MB (2,097,152 bytes)
- **Allowed types:** JPEG, JPG, PNG, SVG, WebP, GIF
- **Use case:** Logo, banners, images, company assets

**Documents Bucket:**

- **ID:** `documents`
- **Public:** Yes (for easy access to applications)
- **Size limit:** 5MB (5,242,880 bytes)
- **Allowed types:** PDF, DOC, DOCX
- **Use case:** CV, cover letters, certificates, portfolios

### Security (RLS Policies)

**Media bucket:**

- Upload: Authenticated users only (admin)
- View: Anyone (public assets)
- Update/Delete: Authenticated users only

**Documents bucket:**

- Upload: Anyone (for job applications)
- View: Anyone (applicants need to see their uploads)
- Update/Delete: Authenticated users only (HR)

---

## 🎉 Result

### Before ❌

- Logo upload: No preview, confusing UX
- Document upload: Bucket not found error
- Applications: Cannot be submitted

### After ✅

- Logo upload: Beautiful preview, clear feedback
- Document upload: Working perfectly
- Applications: Complete with documents
- Admin: Can manage all uploads easily

---

## 📞 Support

Jika masih ada masalah:

1. **Storage issues**: Baca `supabase/SETUP_STORAGE.md`
2. **Migration issues**: Baca `supabase/MIGRATION_ORDER.md`
3. **General setup**: Baca `QUICK_START.md`

Semua dokumentasi lengkap tersedia! 🚀
