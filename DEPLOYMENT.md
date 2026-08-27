# MPU Tama - Deployment Guide

Panduan lengkap untuk deploy aplikasi MPU Tama ke production menggunakan Vercel dan Supabase.

## Prerequisites

- Node.js 18+ atau Bun
- Account Vercel (https://vercel.com)
- Account Supabase (https://supabase.com)
- Git repository sudah di-push ke GitHub/GitLab

## 1. Setup Supabase Database

### A. Run Database Migration

1. Login ke Supabase Dashboard: https://supabase.com/dashboard
2. Buka project: `syajhwfnxhkcceufdwst`
3. Navigate ke **SQL Editor**
4. Copy & paste isi file `supabase/migrations/20260801_initial_schema.sql`
5. Click **Run** untuk execute migration
6. Tunggu sampai semua tables, functions, dan policies terbuat

### B. Configure Authentication

Ikuti panduan di `supabase/SETUP_AUTH.md`:

1. **Email Authentication**: Sudah aktif by default
2. **Google OAuth**:
   - Setup Google Cloud Console
   - Enable Google provider di Supabase
   - Add Client ID & Secret
3. **Phone OTP** (Optional):
   - Setup Twilio account
   - Configure Twilio credentials di Supabase

### C. Setup Storage Buckets

Storage buckets untuk media sudah dibuat otomatis via migration. Verify di **Storage** section:

- `media` (public) - untuk images, videos
- `documents` (private) - untuk CVs, files

### D. Create First Super Admin

```sql
-- 1. Signup via /auth atau Supabase Dashboard
-- 2. Get user ID
SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;

-- 3. Assign super_admin role (ganti USER_ID_HERE dengan ID dari step 2)
INSERT INTO user_roles (user_id, role)
VALUES ('USER_ID_HERE', 'super_admin');

-- 4. Verify
SELECT
  u.email,
  p.full_name,
  ur.role
FROM auth.users u
JOIN profiles p ON p.id = u.id
LEFT JOIN user_roles ur ON ur.user_id = u.id
WHERE u.id = 'USER_ID_HERE';
```

## 2. Deploy to Vercel

### A. Connect Repository

1. Login ke Vercel: https://vercel.com
2. Click **Add New Project**
3. Import repository MPU Tama dari Git provider
4. Vercel akan auto-detect TanStack Start framework

### B. Configure Environment Variables

Di Vercel project settings → Environment Variables, tambahkan:

```env
# Supabase
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# Vite (untuk client-side)
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY

# Database Connection (optional, untuk direct connection jika diperlukan)
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

### C. Build Settings

Vercel akan auto-detect, tapi verify settings:

```
Framework Preset: Other
Build Command: npm run build
Output Directory: kosongkan (jangan isi .output/public atau dist)
Install Command: npm ci
Node.js Version: 22.x
```

Nitro akan menghasilkan `.vercel/output` menggunakan Vercel Build Output API. Jangan mengatur
Output Directory manual karena hal tersebut dapat membuat fungsi SSR tidak ikut ter-deploy dan
seluruh route berakhir 404.

### D. Deploy

1. Click **Deploy**
2. Tunggu build selesai (sekitar 2-5 menit)
3. Vercel akan memberikan URL deployment (e.g., `mputama.vercel.app`)

### E. Custom Domain (Optional)

1. Di Vercel project settings → **Domains**
2. Add custom domain: `mputama.com`
3. Update DNS records sesuai instruksi Vercel:
   - A record: `76.76.21.21`
   - CNAME: `cname.vercel-dns.com`

## 3. Post-Deployment Configuration

### A. Update Supabase Redirect URLs

Di Supabase Dashboard → **Authentication** → **URL Configuration**:

```
Site URL: https://mputama.com (atau mputama.vercel.app)

Redirect URLs:
- https://mputama.com/**
- https://mputama.vercel.app/**
- http://localhost:5173/** (untuk development)
```

### B. Update Google OAuth Redirect URIs

Di Google Cloud Console → Credentials:

```
Authorized redirect URIs:
- https://syajhwfnxhkcceufdwst.supabase.co/auth/v1/callback
- https://mputama.com/auth/callback
- https://mputama.vercel.app/auth/callback
```

## 4. Setup Email Notifications (Optional)

### A. Install Resend

Untuk email notifications via Edge Functions:

1. Create account: https://resend.com
2. Get API key
3. Setup Edge Functions:

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref syajhwfnxhkcceufdwst

# Deploy functions
supabase functions deploy send-contact-email
supabase functions deploy send-applicant-email

# Set secrets
supabase secrets set RESEND_API_KEY=re_...
```

### B. Alternative: Database Webhooks

Jika tidak menggunakan Edge Functions, setup webhooks:

1. Supabase Dashboard → **Database** → **Webhooks**
2. Create webhook untuk:
   - Table: `contacts`
   - Events: `INSERT`
   - URL: `https://your-email-service.com/webhook/contact`
3. Repeat untuk `applicants` table

## 5. Testing Checklist

Setelah deployment, test semua fitur:

### ✅ Authentication

- [ ] Email/Password login
- [ ] Google OAuth login
- [ ] Phone OTP (jika diaktifkan)
- [ ] Password reset
- [ ] Email verification

### ✅ Public Pages

- [ ] Homepage (/)
- [ ] About (/about)
- [ ] Services (/services)
- [ ] Projects (/projects)
- [ ] News (/news)
- [ ] Careers (/careers)
- [ ] Contact (/contact)

### ✅ Admin Dashboard

- [ ] Dashboard analytics
- [ ] CRUD Services
- [ ] CRUD Projects
- [ ] CRUD Articles
- [ ] CRUD Jobs
- [ ] ATS Kanban Board
- [ ] Media Library upload
- [ ] Contact messages
- [ ] User & Role management
- [ ] SEO Manager
- [ ] Activity logs

### ✅ Forms

- [ ] Contact form submission
- [ ] Job application submission
- [ ] Email notifications received

### ✅ SEO

- [ ] /sitemap.xml accessible
- [ ] /robots.txt accessible
- [ ] Meta tags correct
- [ ] OG tags for social sharing

### ✅ Performance

- [ ] Page load < 3 seconds
- [ ] Images optimized
- [ ] No console errors
- [ ] Mobile responsive

## 6. Monitoring & Maintenance

### A. Vercel Analytics

Enable di Vercel dashboard:

- Web Analytics untuk traffic insights
- Speed Insights untuk performance monitoring

### B. Supabase Monitoring

Check di Supabase Dashboard:

- **Database** → **Logs** untuk SQL errors
- **Authentication** → **Logs** untuk auth issues
- **Storage** → **Usage** untuk storage monitoring
- **API** → **Logs** untuk API requests

### C. Error Tracking

Optional: Setup Sentry atau LogRocket:

```bash
bun add @sentry/react
```

```typescript
// src/router.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
});
```

## 7. Backup Strategy

### Database Backups

Supabase otomatis backup setiap hari (Pro plan).

Manual backup via CLI:

```bash
# Dump database
supabase db dump -f backup.sql

# Restore
supabase db reset --db-url "postgresql://..."
```

### Storage Backups

Download all storage via CLI atau setup periodic backup script.

## 8. Security Checklist

- [ ] Environment variables tidak di-commit ke Git
- [ ] RLS policies aktif di semua tables
- [ ] CORS configured dengan benar
- [ ] Rate limiting enabled di Supabase
- [ ] HTTPS enforced (automatic di Vercel)
- [ ] CSP headers configured
- [ ] Secret keys rotated regularly

## 9. Performance Optimization

### A. Image Optimization

Gunakan Vercel Image Optimization:

```tsx
import Image from "next/image"; // atau custom image component

<Image src={imageUrl} alt="description" width={800} height={600} loading="lazy" />;
```

### B. Caching Strategy

- Static pages: Cache di CDN (automatic)
- API routes: Set appropriate Cache-Control headers
- Database queries: Use React Query dengan stale time

### C. Code Splitting

TanStack Start sudah melakukan automatic code splitting.

## 10. Scaling Considerations

### When to Upgrade Supabase Plan

- Free tier: 500MB database, 1GB storage, 2GB bandwidth
- Pro tier: 8GB database, 100GB storage, 250GB bandwidth

### When to Upgrade Vercel Plan

- Hobby: 100GB bandwidth/month
- Pro: 1TB bandwidth/month
- Enterprise: Custom limits

## 11. Rollback Procedure

Jika ada issues setelah deployment:

### A. Vercel Rollback

1. Vercel Dashboard → **Deployments**
2. Find previous working deployment
3. Click **...** → **Promote to Production**

### B. Database Rollback

```bash
# Restore dari backup
supabase db reset --db-url "postgresql://..."
```

## 12. Support & Resources

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **TanStack Start**: https://tanstack.com/start
- **Project Repository**: [Your GitHub URL]

## 🎉 Deployment Complete!

Selamat! Website MPU Tama sudah live di production.

Next steps:

1. Add initial content via admin panel
2. Setup Google Analytics
3. Submit sitemap ke Google Search Console
4. Monitor performance & errors
5. Collect user feedback
