# 🚀 Quick Start Guide - MPU Tama Website

## ⚡ 5-Minute Setup

### Step 1: Database Setup (2 minutes)

1. **Login ke Supabase Dashboard**
   - Go to: https://supabase.com/dashboard
   - Select project: `syajhwfnxhkcceufdwst`

2. **Run SQL Migrations**
   - Navigate to **SQL Editor**
   - Copy & paste each file content:

   ```bash
   # Run IN ORDER (lihat detail: supabase/MIGRATION_ORDER.md):
   1. supabase/migrations/20260801_initial_schema.sql
   2. supabase/migrations/20260801_storage_buckets.sql  # BARU! Wajib untuk upload
   3. supabase/migrations/20260801_jobs_documents.sql
   4. supabase/migrations/20260801_site_settings_seed.sql
   ```

   - Click **RUN** for each file
   - Wait for "Success" message

3. **Verify Storage Buckets Created**
   - Go to **Storage** section in Supabase Dashboard
   - Must have 2 buckets:
     - ✅ `media` bucket (for logo, banners)
     - ✅ `documents` bucket (for CV, certificates)
   - **Jika bucket tidak ada**: Lihat `supabase/SETUP_STORAGE.md` untuk manual setup

---

### Step 2: Create Admin User (1 minute)

1. **Signup**
   - Go to: http://localhost:5173/auth (or your deployed URL)
   - Create account dengan email & password

2. **Assign Super Admin Role**
   - Back to Supabase **SQL Editor**
   - Run this (replace with your email):

   ```sql
   -- Get your user ID
   SELECT id, email FROM auth.users WHERE email = 'your@email.com';

   -- Copy the ID, then run:
   INSERT INTO user_roles (user_id, role)
   VALUES ('PASTE_ID_HERE', 'super_admin');
   ```

3. **Verify**
   - Refresh your page
   - Go to `/admin`
   - Should see dashboard ✅

---

### Step 3: Configure Website (2 minutes)

1. **Upload Logo & Set Info**
   - Go to `/admin/settings`
   - **Company Tab:**
     - Upload logo
     - Set company name
     - Set tagline
   - **Contact Tab:**
     - Set email
     - Set phone
     - Set address
   - Click **"Simpan Pengaturan"**

2. **Verify Changes**
   - Go to homepage
   - Header should show your logo & info ✅

---

## ✅ You're Done!

Website is now ready to use:

- ✅ Admin panel accessible
- ✅ Settings editable
- ✅ Document upload working
- ✅ Logo showing

---

## 🎯 Next Steps

### Add Content:

1. **Services** → `/admin/services`
2. **Projects** → `/admin/projects`
3. **Jobs** → `/admin/jobs`
4. **Articles** → `/admin/articles`

### Test Features:

1. **Job Application**:
   - Go to `/careers`
   - Click "Lamar Sekarang"
   - Upload documents
   - Submit ✅

2. **ATS**:
   - Go to `/admin/applicants`
   - View kanban board
   - Move applicants between stages ✅

3. **Responsive**:
   - Open on mobile
   - Check all pages
   - Should work perfectly ✅

---

## 🐛 Troubleshooting

### Problem: Can't upload documents

**Solution:**

```sql
-- Run this in Supabase SQL Editor:
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('documents', 'documents', false, 5242880)
ON CONFLICT (id) DO NOTHING;
```

### Problem: Logo not showing

**Solution:**

1. Go to `/admin/settings`
2. Re-upload logo
3. Click "Simpan Pengaturan"
4. Refresh homepage

### Problem: Settings not saving

**Solution:**

```sql
-- Verify you have admin role:
SELECT u.email, ur.role
FROM auth.users u
LEFT JOIN user_roles ur ON ur.user_id = u.id
WHERE u.email = 'your@email.com';

-- Should show 'super_admin'
```

---

## 📞 Need Help?

- Check `FIXES_APPLIED.md` for detailed fixes
- Check `TESTING_GUIDE.md` for testing steps
- Check `DEPLOYMENT.md` for full deployment guide
- Check browser console for errors

---

## 🎉 Happy Building!

Your MPU Tama website is ready for production. All features tested and working.

**Deployment Time**: ~5 minutes  
**Status**: ✅ READY TO LAUNCH
