# MPU Tama — Catatan Implementasi

## Perubahan utama

- Halaman publik sekarang membaca layanan, proyek, artikel, lowongan, testimoni, mitra, banner, media, dan pengaturan perusahaan dari Supabase.
- Data contoh statis dan klaim yang tidak terverifikasi telah dihapus dari source.
- Pengaturan admin tidak lagi menyimpan string JSON berlapis dan form akan terisi setelah data selesai dimuat.
- SEO Manager digunakan untuk metadata per path, termasuk `noindex`, OG image, canonical URL, `robots.txt`, dan sitemap.
- Pendaftaran akun admin publik dihapus. Akses `/admin` memerlukan user terautentikasi yang memiliki role.
- Undangan admin diproses oleh Edge Function dengan service role di server dan hanya dapat dilakukan oleh `super_admin`.
- Dokumen lamaran disimpan pada bucket private. Pelamar hanya dapat upload ke prefix `applications/`; HR/admin membuka berkas dengan signed URL sementara.
- Form kontak dan lamaran divalidasi di server; kebijakan RLS membatasi nilai status dan target lowongan.

## Langkah deploy

1. Backup database Supabase produksi.
2. Terapkan migration terbaru:

   ```bash
   supabase db push
   ```

3. Deploy Edge Function undangan admin:

   ```bash
   supabase functions deploy invite-admin-user
   ```

4. Di Supabase Auth, nonaktifkan pendaftaran publik dan tambahkan URL berikut ke daftar redirect yang diizinkan:

   - `https://mputama.com/auth/callback`
   - `https://mputama.com/auth/callback?invite=1`

5. Pastikan environment Vercel memiliki `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` (atau pasangan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`). Jangan menaruh service-role key di environment client/Vite.
6. Deploy aplikasi ke Vercel.
7. Masuk ke `/admin/settings`, isi data perusahaan yang telah diverifikasi, lalu publish konten yang memang siap tampil.

## Verifikasi lokal

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run build
```

Build dapat dipreview dengan `npx vite preview`. Uji perubahan admin pada staging sebelum production, khususnya upload CV, undangan admin, formulir kontak, SEO per path, dan status publish/draft.
