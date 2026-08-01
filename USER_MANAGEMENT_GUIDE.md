# 📖 User Management Guide - MPU Tama

Panduan lengkap mengelola user dan role di admin panel.

---

## 🎯 Features

### ✅ Yang Bisa Dilakukan:

1. **Lihat Daftar User**
   - Email
   - Nama lengkap
   - Role (Super Admin, Admin, HR, Editor, Marketing)
   - Tanggal bergabung
   - Last login

2. **Invite User Baru**
   - Buat akun by email
   - Set password temporary
   - Assign role langsung

3. **Edit User**
   - Update nama lengkap
   - Ganti role
   - Email tidak bisa diubah

4. **Hapus Role**
   - Revoke akses admin
   - User masih bisa login tapi tidak bisa akses admin

5. **Stats Dashboard**
   - Jumlah user per role
   - Visual cards dengan icon & color

---

## 🚀 Setup (WAJIB!)

### Migration #6: User Management View

**File:** `supabase/migrations/20260801_users_view.sql`

**Isi:**
- Database view: `users_with_roles`
- Function: `update_user_profile(user_id, full_name)`
- Function: `update_user_role(user_id, new_role)`

**Cara Jalankan:**

1. Login ke [Supabase Dashboard](https://supabase.com/dashboard)
2. Project: `syajhwfnxhkcceufdwst`
3. Klik **SQL Editor**
4. Copy isi file `20260801_users_view.sql`
5. Paste dan klik **RUN**
6. ✅ Done!

**Verify:**
```sql
-- Test view
SELECT * FROM users_with_roles;

-- Should show: user_id, email, full_name, role, created_at, last_sign_in_at

-- Test update function
SELECT update_user_profile(
  'user-id-here'::uuid,
  'John Doe'
);
```

---

## 📋 Urutan Migration Lengkap

```
1. ✅ 20260801_initial_schema.sql         (tables, functions)
2. ✅ 20260801_storage_buckets.sql        (media, documents)
3. ✅ 20260801_jobs_documents.sql         (document fields)
4. ✅ 20260801_site_settings_seed.sql     (default settings)
5. ✅ 20260801_fix_public_insert.sql      (contact & applicants)
6. ⚠️  20260801_users_view.sql             ← BARU! User management
```

---

## 🎨 Interface

### Halaman: `/admin/users`

**Akses:** Super Admin & Admin only

**Sections:**

1. **Stats Cards (Top)**
   ```
   ┌──────────┬──────────┬──────────┬──────────┬──────────┐
   │ 👑       │ 🛡️       │ 👥       │ 📝       │ 📢       │
   │ 2        │ 3        │ 5        │ 8        │ 4        │
   │ Super    │ Admin    │ HR       │ Editor   │ Marketing│
   └──────────┴──────────┴──────────┴──────────┴──────────┘
   ```

2. **User List (Table)**
   ```
   Nama / Email          | Role    | Bergabung  | Last Login | Actions
   ─────────────────────────────────────────────────────────────────────
   John Doe              | Admin   | 1 Jan 2026 | 15 Jan     | [Edit][Delete]
   john@perusahaan.com   |         |            |            |
   
   Jane Smith            | HR      | 5 Jan 2026 | 14 Jan     | [Edit][Delete]
   jane@perusahaan.com   |         |            |            |
   ```

3. **Action Buttons**
   - **Invite User Baru** - Buat akun baru
   - **Edit** (per user) - Update nama & role
   - **Delete** (per user) - Hapus role

---

## 🔧 How to Use

### A. Invite User Baru

**Steps:**

1. Klik tombol **"Invite User Baru"**
2. Isi form:
   - **Email:** user@perusahaan.com (wajib)
   - **Password:** temporary123 (min 6 karakter)
   - **Role:** Pilih dari dropdown
3. Klik **"Invite User"**

**Result:**
- ✅ Account dibuat di `auth.users`
- ✅ Role assigned di `user_roles`
- ✅ Email invite sent (jika email configured)
- ✅ User muncul di list
- ✅ Stats updated

**User First Login:**
```
1. User buka /auth
2. Login dengan email + password temporary
3. System prompt: "Ganti password"
4. User set password baru
5. Redirect to /admin
6. ✅ User bisa akses sesuai role
```

---

### B. Edit User

**Steps:**

1. Klik icon **Edit** (⚙️) di row user
2. Dialog muncul dengan:
   - Email (read-only, tidak bisa diubah)
   - Nama Lengkap (bisa diubah)
   - Role (bisa diubah)
3. Update nama atau role
4. Klik **"Simpan"**

**Result:**
- ✅ Nama updated di `auth.users.raw_user_meta_data`
- ✅ Role updated di `user_roles`
- ✅ Activity log recorded
- ✅ Changes reflected immediately
- ✅ User sees new name in profile

**Use Cases:**

- Promosi: Editor → Admin
- Demosi: Admin → Editor
- Fix typo di nama
- Update full name

---

### C. Hapus Role User

**Steps:**

1. Klik icon **Delete** (🗑️) di row user
2. Confirm dialog:
   ```
   Hapus role Admin dari john@perusahaan.com?
   
   User masih bisa login tapi tidak punya akses admin.
   
   [Batal] [Hapus]
   ```
3. Klik **"Hapus"**

**Result:**
- ✅ Role deleted dari `user_roles`
- ✅ User tidak bisa akses `/admin/*`
- ✅ User masih bisa login (account masih ada)
- ✅ Activity log recorded

**Note:**
- User masih ada di `auth.users`
- User bisa re-invited dengan role baru
- Untuk permanent delete, gunakan Supabase Dashboard

---

## 👥 Role Permissions

### Role Matrix

| Feature | Super Admin | Admin | HR | Editor | Marketing |
|---------|-------------|-------|----|---------| ----------|
| **User Management** |  |  |  |  |  |
| View users | ✅ | ✅ | ❌ | ❌ | ❌ |
| Invite users | ✅ | ✅ | ❌ | ❌ | ❌ |
| Edit user name | ✅ | ✅ | ❌ | ❌ | ❌ |
| Change user role | ✅ | ⚠️* | ❌ | ❌ | ❌ |
| Delete user role | ✅ | ⚠️* | ❌ | ❌ | ❌ |

*Admin can manage Editor, HR, Marketing. Cannot manage Super Admin or other Admins.

### Role Hierarchy

```
Super Admin (Top)
  └─ Admin
      ├─ HR
      ├─ Editor
      └─ Marketing
```

**Rules:**
- Super Admin bisa manage semua
- Admin bisa manage role dibawahnya
- Editor/HR/Marketing tidak bisa manage user

---

## 🔐 Security

### Database Functions

**1. `update_user_profile(user_id, full_name)`**
- **SECURITY DEFINER** - Runs with elevated privileges
- **Check:** Caller must be Super Admin or Admin
- **Action:** Updates `auth.users.raw_user_meta_data`
- **Log:** Records activity

**2. `update_user_role(user_id, new_role)`**
- **SECURITY DEFINER** - Elevated privileges
- **Check:** Caller must be Super Admin only
- **Validates:** Role must be valid
- **Action:** Updates `user_roles.role`
- **Log:** Records old → new role change

### View Access

**`users_with_roles` view:**
- Accessible by: Authenticated users
- Joins: `auth.users` + `user_roles`
- Shows: Email, name, role, login history
- Hidden: Password, tokens, sensitive data

---

## 🧪 Testing

### Test 1: Invite User ✅

```bash
# Steps:
1. Login sebagai Super Admin
2. Go to /admin/users
3. Klik "Invite User Baru"
4. Fill:
   - Email: editor@test.com
   - Password: test123
   - Role: Editor
5. Submit

# Verify:
- ✅ Toast: "User berhasil diundang"
- ✅ User muncul di list
- ✅ Stats card "Editor" +1
- ✅ User bisa login dengan email/password
- ✅ User hanya bisa akses editor pages
```

### Test 2: Edit User Name ✅

```bash
# Steps:
1. Click Edit icon on user row
2. Update "Nama Lengkap": John Doe
3. Click "Simpan"

# Verify:
- ✅ Toast: "User berhasil diupdate"
- ✅ Nama updated di table
- ✅ Query: SELECT * FROM users_with_roles WHERE user_id = '...';
- ✅ full_name field updated
```

### Test 3: Change Role ✅

```bash
# Steps:
1. Click Edit on Editor user
2. Change Role: Editor → Admin
3. Click "Simpan"

# Verify:
- ✅ Role updated in table
- ✅ Badge color changed
- ✅ Stats cards updated (Editor -1, Admin +1)
- ✅ User now has Admin permissions
- ✅ Activity log shows role change
```

### Test 4: Delete Role ✅

```bash
# Steps:
1. Click Delete icon
2. Confirm deletion
3. Wait for success toast

# Verify:
- ✅ User removed from list
- ✅ Stats card updated (-1)
- ✅ User cannot access /admin (redirect to /)
- ✅ User can still login (account exists)
- ✅ Re-invite works (can add role again)
```

---

## 🐛 Troubleshooting

### 1. "Unknown" di kolom email

**Problem:** Email shows "Unknown" instead of actual email

**Cause:** Migration #6 belum dijalankan

**Fix:**
```bash
# Run migration
supabase/migrations/20260801_users_view.sql

# Verify view exists
SELECT * FROM users_with_roles;

# Refresh page
```

---

### 2. Cannot edit user name

**Problem:** Update nama tidak berhasil

**Cause:** Function `update_user_profile` tidak ada

**Fix:**
```sql
-- Check function exists
SELECT proname FROM pg_proc WHERE proname = 'update_user_profile';

-- If not exists, run migration #6 again

-- Test function
SELECT update_user_profile(
  (SELECT user_id FROM user_roles LIMIT 1),
  'Test Name'
);
```

---

### 3. Role change tidak muncul

**Problem:** Ganti role tapi tidak update

**Cause:** Cache atau permission issue

**Fix:**
```sql
-- Check current role
SELECT * FROM user_roles WHERE user_id = 'user-id';

-- Check activity log
SELECT * FROM activity_logs 
WHERE table_name = 'user_roles' 
ORDER BY created_at DESC 
LIMIT 5;

-- Manual update (as super admin)
UPDATE user_roles 
SET role = 'admin' 
WHERE user_id = 'user-id';
```

---

### 4. Cannot invite user

**Problem:** Invite gagal dengan error

**Possible Causes:**

**A. Email sudah terdaftar:**
```
Error: "User already registered"
Fix: Use different email or reset existing user password
```

**B. Password terlalu pendek:**
```
Error: "Password should be at least 6 characters"
Fix: Use minimum 6 characters password
```

**C. Invalid role:**
```
Error: "Invalid role"
Fix: Select role from dropdown (super_admin, admin, hr, editor, marketing)
```

---

## 📊 Data Structure

### Database Schema

**View: `users_with_roles`**
```sql
CREATE VIEW users_with_roles AS
SELECT 
  u.id as user_id,
  u.email,
  u.raw_user_meta_data->>'full_name' as full_name,
  u.created_at,
  u.last_sign_in_at,
  ur.role,
  ur.created_at as role_assigned_at
FROM auth.users u
INNER JOIN user_roles ur ON u.id = ur.user_id;
```

**Function Signatures:**
```sql
-- Update user profile
update_user_profile(
  _user_id UUID,
  _full_name TEXT DEFAULT NULL,
  _avatar_url TEXT DEFAULT NULL
) RETURNS JSON

-- Update user role  
update_user_role(
  _user_id UUID,
  _new_role TEXT
) RETURNS JSON
```

---

## 📝 Best Practices

### 1. Naming Convention
- **Full Name:** Gunakan nama asli (John Doe)
- **Email:** Gunakan email perusahaan (@perusahaan.com)
- **Role:** Sesuaikan dengan tanggung jawab

### 2. Password Policy
- **Temporary:** Min 6 characters untuk invite
- **User:** Prompt ganti password saat first login
- **Secure:** Gunakan strong password

### 3. Role Assignment
- **Start Low:** Invite dengan role terendah dulu
- **Promote Gradually:** Upgrade role seiring waktu
- **Review Regularly:** Audit role setiap bulan

### 4. Access Control
- **Super Admin:** Maximum 2 orang
- **Admin:** Trusted staff only
- **HR:** Team recruitment
- **Editor:** Content team
- **Marketing:** Marketing team

---

## ✅ Checklist

### Setup:
- [ ] Run migration #6 (`users_view.sql`)
- [ ] Verify view exists (`SELECT * FROM users_with_roles`)
- [ ] Test functions work

### Testing:
- [ ] Invite new user works
- [ ] Email & nama muncul benar (bukan "Unknown")
- [ ] Edit nama works
- [ ] Change role works
- [ ] Delete role works
- [ ] Stats cards accurate

### Production:
- [ ] Create initial Super Admin
- [ ] Invite team members
- [ ] Assign appropriate roles
- [ ] Test permissions per role
- [ ] Document user credentials securely

---

## 🎉 Done!

User management system lengkap dengan:
- ✅ View user details (email, nama)
- ✅ Invite by email
- ✅ Edit nama & role
- ✅ Delete/revoke access
- ✅ Stats dashboard
- ✅ Activity logging
- ✅ Role-based permissions

Ready untuk manage team! 🚀
