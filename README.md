# PT Mahesa Pilar Utama - Corporate Website

Website korporat modern untuk PT Mahesa Pilar Utama dengan CMS lengkap, ATS (Applicant Tracking System), dan integrasi Supabase.

## 🚀 Features

### Public Website

- ✅ **Homepage** dengan hero banner, services, featured projects
- ✅ **About Us** dengan company profile dan team
- ✅ **Services** showcase dengan detail pages
- ✅ **Projects Portfolio** dengan gallery dan case studies
- ✅ **News/Blog** dengan categories dan search
- ✅ **Careers** dengan job listings dan online application
- ✅ **Contact Form** dengan email notifications
- ✅ **Media Gallery** untuk photos dan videos
- ✅ **Sustainability** page
- ✅ **SEO Optimized** dengan sitemap.xml dan robots.txt
- ✅ **Responsive Design** untuk semua devices

### Admin CMS Dashboard

- ✅ **Analytics Dashboard** dengan real-time stats
- ✅ **Content Management** untuk services, projects, articles
- ✅ **Media Library** dengan upload dan organization
- ✅ **SEO Manager** untuk meta tags per page
- ✅ **User & Role Management** dengan RBAC
- ✅ **Activity Logs** untuk audit trail
- ✅ **Site Settings** untuk company info

### Applicant Tracking System (ATS)

- ✅ **Kanban Board** untuk visual pipeline
- ✅ **Applicant Stages**: New → Screening → Interview → Offer → Hired/Rejected
- ✅ **Rating System** (1-5 stars)
- ✅ **Internal Notes** (private, tidak terlihat pelamar)
- ✅ **Email Notifications** untuk setiap aplikasi baru
- ✅ **CV Management** dengan file uploads
- ✅ **Contact Management** dengan status tracking

### Authentication

- ✅ **Email/Password** authentication
- ✅ **Google OAuth** login
- ✅ **Phone OTP** verification (optional)
- ✅ **Email Verification** untuk signup
- ✅ **Password Reset** flow
- ✅ **Role-Based Access Control (RBAC)**:
  - Super Admin (full access)
  - Admin (manage all content)
  - Editor (manage content)
  - HR (manage jobs & applicants)
  - Marketing (manage content & banners)

## 🛠 Tech Stack

- **Framework**: [TanStack Start](https://tanstack.com/start) (React SSR)
- **Backend**: [Supabase](https://supabase.com) (PostgreSQL + Auth + Storage)
- **UI**: [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- **Deployment**: [Vercel](https://vercel.com)
- **Email**: [Resend](https://resend.com) via Supabase Edge Functions
- **Package Manager**: Bun

## 📋 Prerequisites

- Node.js 18+ atau Bun
- Supabase account dan project
- (Optional) Google Cloud Console untuk OAuth
- (Optional) Twilio account untuk Phone OTP
- (Optional) Resend account untuk email notifications

## 🏗 Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd mputama
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Environment Variables

Copy `.env.example` ke `.env` dan update dengan credentials Anda:

```env
# Supabase Configuration
SUPABASE_URL=https://syajhwfnxhkcceufdwst.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_V9kVXrG6rjqK0lQ5MG8kew_wQSfRIJi
SUPABASE_SECRET_KEY=sb_secret_0QM3L...

# Vite Environment Variables
VITE_SUPABASE_URL=https://syajhwfnxhkcceufdwst.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_V9kVXrG6rjqK0lQ5MG8kew_wQSfRIJi

# Database Connection
DATABASE_URL=postgresql://postgres:password@db.syajhwfnxhkcceufdwst.supabase.co:5432/postgres
```

### 4. Setup Supabase Database

1. Login ke [Supabase Dashboard](https://supabase.com/dashboard)
2. Buka SQL Editor
3. Copy & paste isi `supabase/migrations/20260801_initial_schema.sql`
4. Run migration
5. Verify tables terbuat dengan benar

### 5. Configure Authentication

Ikuti panduan lengkap di `supabase/SETUP_AUTH.md` untuk setup:

- Email authentication
- Google OAuth
- Phone OTP (optional)

### 6. Create Super Admin

```sql
-- 1. Signup via /auth
-- 2. Get user ID dari auth.users table
-- 3. Run query ini (ganti USER_ID dengan ID Anda):

INSERT INTO user_roles (user_id, role)
VALUES ('USER_ID', 'super_admin');
```

## 🚀 Development

### Run Development Server

```bash
bun run dev
```

Website akan berjalan di `http://localhost:5173`

### Build for Production

```bash
bun run build
```

### Preview Production Build

```bash
bun run start
```

## 📁 Project Structure

```
mputama/
├── src/
│   ├── components/
│   │   ├── admin/          # Admin dashboard components
│   │   │   ├── AdminShell.tsx
│   │   │   ├── ATSBoard.tsx
│   │   │   ├── ResourceManager.tsx
│   │   │   └── RichTextEditor.tsx
│   │   ├── site/           # Public site components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── SiteLayout.tsx
│   │   └── ui/             # shadcn/ui components
│   ├── lib/
│   │   ├── admin-api.ts    # Admin API functions
│   │   ├── content.functions.ts  # Public content functions
│   │   ├── public-db.ts    # SSR database client
│   │   ├── seo.ts          # SEO utilities
│   │   └── utils.ts
│   ├── integrations/
│   │   └── supabase/
│   │       ├── client.ts   # Supabase client
│   │       └── types.ts    # Database types
│   ├── routes/
│   │   ├── _authenticated/ # Protected admin routes
│   │   │   ├── admin.index.tsx
│   │   │   ├── admin.applicants.tsx
│   │   │   ├── admin.services.tsx
│   │   │   └── ...
│   │   ├── index.tsx       # Homepage
│   │   ├── about.tsx
│   │   ├── services.tsx
│   │   ├── projects.tsx
│   │   ├── careers.tsx
│   │   ├── contact.tsx
│   │   ├── auth.tsx        # Login page
│   │   ├── sitemap[.]xml.ts
│   │   └── robots[.]txt.ts
│   └── router.tsx
├── supabase/
│   ├── migrations/
│   │   ├── 20260801_initial_schema.sql
│   │   └── 20260801_email_triggers.sql
│   ├── functions/
│   │   ├── send-contact-email/
│   │   └── send-applicant-email/
│   └── SETUP_AUTH.md
├── .env
├── DEPLOYMENT.md
├── package.json
└── README.md
```

## 🧪 Testing

### Manual Testing Checklist

#### Authentication

```bash
# Test email/password
1. Navigate to /auth
2. Create account dengan email & password
3. Check email untuk verification
4. Login dengan credentials
5. Test logout

# Test Google OAuth
1. Click "Login with Google"
2. Authorize aplikasi
3. Verify redirect ke /admin
4. Check profile created

# Test Phone OTP (jika enabled)
1. Switch ke Phone tab
2. Enter nomor +62xxx
3. Receive OTP code
4. Verify & login
```

#### Admin Dashboard

```bash
# Test CRUD operations
1. Login sebagai admin
2. Test create service/project/article
3. Upload images via media library
4. Update existing content
5. Delete content (verify confirmation)
6. Check activity logs

# Test ATS
1. Go to /admin/applicants
2. View kanban board
3. Drag applicant between stages
4. Rate applicant (1-5 stars)
5. Add internal notes
6. Switch to table view
```

#### Public Pages

```bash
# Test content display
1. Visit homepage
2. Navigate through services
3. View project details
4. Read articles
5. Browse careers
6. Submit contact form
7. Apply for job

# Test SEO
1. Visit /sitemap.xml
2. Visit /robots.txt
3. Check meta tags (View Source)
4. Test social sharing links
```

### Automated Testing (Optional)

Install testing libraries:

```bash
bun add -D @testing-library/react @testing-library/jest-dom vitest
```

Create test file `src/lib/__tests__/admin-api.test.ts`:

```typescript
import { describe, it, expect } from "vitest";
import { slugify } from "../admin-api";

describe("Admin API Utils", () => {
  it("should slugify text correctly", () => {
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("Test @ 123")).toBe("test-123");
  });
});
```

Run tests:

```bash
bun test
```

## 🐛 Common Issues & Solutions

### Issue: "Missing Supabase environment variable"

**Solution**: Check `.env` file dan pastikan semua variables defined:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

### Issue: "Row Level Security policy violation"

**Solution**:

1. Verify RLS policies di Supabase Dashboard
2. Check user memiliki role yang tepat
3. Run `SELECT * FROM user_roles WHERE user_id = 'YOUR_ID'`

### Issue: "Google OAuth redirect error"

**Solution**:

1. Verify redirect URIs di Google Cloud Console
2. Check Site URL di Supabase settings
3. Pastikan URIs match exactly (including https://)

### Issue: "Media upload fails"

**Solution**:

1. Check storage bucket permissions
2. Verify RLS policies untuk storage
3. Check file size limits (default 50MB)

### Issue: "Email notifications not sent"

**Solution**:

1. Verify Edge Functions deployed: `supabase functions list`
2. Check secrets set: `supabase secrets list`
3. Check Edge Function logs di Supabase Dashboard

## 📊 Database Schema

Main tables:

- `profiles` - User profiles (extends auth.users)
- `user_roles` - Role assignments
- `services` - Service offerings
- `projects` - Project portfolio
- `articles` - News/blog posts
- `jobs` - Job listings
- `applicants` - Job applications (ATS)
- `testimonials` - Client testimonials
- `partners` - Business partners
- `banners` - Homepage banners
- `media` - Media library
- `contacts` - Contact form submissions
- `activity_logs` - Audit trail
- `seo_meta` - SEO metadata per page
- `site_settings` - Global settings

## 🔒 Security Features

- ✅ Row Level Security (RLS) pada semua tables
- ✅ Role-based access control (RBAC)
- ✅ Environment variables untuk secrets
- ✅ HTTPS enforced
- ✅ CORS configured
- ✅ Rate limiting via Supabase
- ✅ Input validation & sanitization
- ✅ SQL injection prevention via parameterized queries
- ✅ XSS protection via React
- ✅ CSRF tokens (handled by Supabase Auth)

## 📈 Performance

- ✅ Server-side rendering (SSR) via TanStack Start
- ✅ Code splitting automatic
- ✅ Image lazy loading
- ✅ Database indexes pada columns yang sering di-query
- ✅ React Query caching
- ✅ CDN delivery via Vercel
- ✅ Optimized bundle size

## 🚢 Deployment

Lihat `DEPLOYMENT.md` untuk panduan lengkap deployment ke Vercel.

Quick deploy:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 📝 License

Proprietary - © 2026 PT Mahesa Pilar Utama. All rights reserved.

## 👥 Team

Developed for PT Mahesa Pilar Utama

## 📞 Support

Untuk support atau pertanyaan:

- Email: dev@mputama.com
- Internal Slack: #mpu-website
- Documentasi: Lihat `/docs` folder

## 🎯 Roadmap

### Phase 1 (Current) ✅

- [x] Website public pages
- [x] Admin CMS
- [x] Authentication & RBAC
- [x] ATS System
- [x] SEO Features

### Phase 2 (Future)

- [ ] Multi-language (EN/ID)
- [ ] Advanced analytics dashboard
- [ ] Document management system
- [ ] Client portal
- [ ] Mobile app (React Native)
- [ ] API documentation
- [ ] Automated testing suite
- [ ] Performance monitoring

### Phase 3 (Future)

- [ ] AI-powered content recommendations
- [ ] Advanced search with Algolia
- [ ] Real-time notifications
- [ ] Video testimonials
- [ ] Interactive project galleries
- [ ] Chatbot integration

## 🔄 Updates

### v1.0.0 (August 2026)

- Initial release
- Complete migration from Lovable to Supabase
- Full CMS implementation
- ATS system with kanban board
- SEO optimization

---

Made with ❤️ for PT Mahesa Pilar Utama
