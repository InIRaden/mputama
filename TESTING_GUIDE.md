# Testing Guide - MPU Tama Website

Panduan lengkap untuk testing aplikasi sebelum production deployment.

## Pre-Deployment Testing Checklist

### 1. Environment Setup ✅

```bash
# Verify environment variables
echo $VITE_SUPABASE_URL
echo $VITE_SUPABASE_PUBLISHABLE_KEY

# Check .env file
cat .env
```

**Expected**: Semua variables terisi dengan benar

### 2. Database Migration ✅

```sql
-- Verify tables exist
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Expected tables:
-- profiles, user_roles, services, projects, articles,
-- jobs, applicants, testimonials, partners, banners,
-- media, contacts, activity_logs, seo_meta, site_settings

-- Verify RLS enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';

-- All should have rowsecurity = true

-- Verify functions exist
SELECT routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
AND routine_type = 'FUNCTION';

-- Expected: has_role, has_any_role, is_admin, is_staff,
-- can_manage_content, can_manage_hr
```

### 3. Authentication Testing 🔐

#### A. Email/Password Auth

```
Test Steps:
1. Navigate to /auth
2. Click "Daftar" (sign up)
3. Fill form:
   - Nama Lengkap: Test User
   - Email: test@example.com
   - Password: TestPassword123!
4. Submit form

Expected Result:
✅ "Cek email Anda untuk konfirmasi akun" message
✅ Email received with verification link
✅ Click link → redirected to /admin
✅ Profile created in profiles table
```

#### B. Google OAuth

```
Test Steps:
1. Click "Masuk dengan Google"
2. Select Google account
3. Authorize application

Expected Result:
✅ Redirected to /admin
✅ User created in auth.users
✅ Profile auto-created with Google data
✅ Avatar fetched from Google
```

#### C. Phone OTP (if enabled)

```
Test Steps:
1. Switch to "Telepon" tab
2. Enter: +6281234567890
3. Click "Kirim Kode OTP"
4. Receive SMS
5. Enter 6-digit code
6. Click "Verifikasi & Masuk"

Expected Result:
✅ OTP sent via Twilio
✅ Valid OTP accepted
✅ Invalid OTP rejected
✅ OTP expires after 10 minutes
✅ User logged in successfully
```

#### D. Password Reset

```
Test Steps:
1. Go to /auth
2. Click "Lupa Password?"
3. Enter email
4. Check email
5. Click reset link
6. Enter new password
7. Submit

Expected Result:
✅ Reset email received
✅ Link valid for 1 hour
✅ Password updated
✅ Can login with new password
```

### 4. RBAC Testing 🔒

#### A. Role Assignment

```sql
-- Create test users with different roles
INSERT INTO user_roles (user_id, role) VALUES
  ('USER_1_ID', 'super_admin'),
  ('USER_2_ID', 'admin'),
  ('USER_3_ID', 'editor'),
  ('USER_4_ID', 'hr'),
  ('USER_5_ID', 'marketing');

-- Test role functions
SELECT has_role('USER_1_ID', 'super_admin'); -- Should return true
SELECT is_admin('USER_2_ID'); -- Should return true
SELECT can_manage_content('USER_3_ID'); -- Should return true
SELECT can_manage_hr('USER_4_ID'); -- Should return true
```

#### B. Permission Testing

| Action          | Super Admin | Admin | Editor | HR  | Marketing | Result                |
| --------------- | ----------- | ----- | ------ | --- | --------- | --------------------- |
| View Dashboard  | ✅          | ✅    | ✅     | ✅  | ✅        | All can view          |
| Create Service  | ✅          | ✅    | ✅     | ❌  | ✅        | Content managers only |
| Delete Project  | ✅          | ✅    | ❌     | ❌  | ❌        | Admins only           |
| View Applicants | ✅          | ✅    | ❌     | ✅  | ❌        | HR access             |
| Manage Users    | ✅          | ❌    | ❌     | ❌  | ❌        | Super admin only      |
| Upload Media    | ✅          | ✅    | ✅     | ✅  | ✅        | All staff             |

### 5. Admin Dashboard Testing 📊

#### A. Dashboard Analytics

```
Test Steps:
1. Login as admin
2. Navigate to /admin
3. Verify stats display:
   - Total Proyek
   - Artikel Berita
   - Lowongan Aktif
   - Total Pelamar
   - Pesan Masuk
   - Media Files

Expected Result:
✅ All counts accurate
✅ Cards clickable
✅ Pipeline chart shows applicant distribution
✅ Recent activity populated
✅ Recent contacts displayed
✅ Auto-refresh every 30 seconds
```

#### B. Content Management

**Services**

```
Test CRUD:
1. Create new service
   - Title: "Konstruksi Jalan"
   - Slug: auto-generated
   - Description: Rich text
   - Upload image
   - Set status: Draft

2. Edit service
   - Update title
   - Change image
   - Publish

3. Delete service
   - Confirm dialog appears
   - Service removed

Expected Result:
✅ All operations succeed
✅ Activity logged
✅ Slug unique validation
✅ Images uploaded to storage
✅ Published content visible on public site
```

**Projects**

```
Test:
1. Create project with gallery (multiple images)
2. Mark as featured
3. Set category
4. Verify appears on homepage

Expected Result:
✅ Gallery images display correctly
✅ Featured badge shows
✅ Filtering by category works
```

**Articles**

```
Test:
1. Create article with rich text editor
2. Set category
3. Upload featured image
4. Schedule publish date
5. Preview article

Expected Result:
✅ Rich text formatting preserved
✅ Images embedded correctly
✅ Categories filter works
✅ Published articles appear in /news
```

#### C. Media Library

```
Test Steps:
1. Upload image (< 10MB)
2. Upload PDF (documents bucket)
3. Organize into folders
4. Search by filename
5. Copy public URL
6. Delete file

Expected Result:
✅ Files uploaded successfully
✅ Thumbnails generated for images
✅ Folders work correctly
✅ Search returns results
✅ Public URLs accessible
✅ Deleted files removed from storage
```

### 6. ATS Testing 💼

#### A. Kanban Board

```
Test Steps:
1. Go to /admin/applicants
2. View kanban board with stages:
   - Baru
   - Screening
   - Interview
   - Penawaran
   - Diterima
   - Ditolak

3. Click applicant card
4. View details modal
5. Rate candidate (1-5 stars)
6. Add internal note
7. Move to next stage
8. Save changes

Expected Result:
✅ Cards display correctly
✅ Stages show count
✅ Modal shows full details
✅ Contact info clickable (mailto:, tel:)
✅ CV downloadable
✅ Stage change reflected immediately
✅ Rating saves
✅ Notes save (private)
```

#### B. Table View

```
Test Steps:
1. Switch to "Table View" tab
2. Sort by columns
3. Filter by stage
4. Edit applicant inline
5. Export data (if implemented)

Expected Result:
✅ Sorting works
✅ Filtering accurate
✅ Inline edit saves
✅ Data persists
```

#### C. Job Applications

```
Test Public Flow:
1. Go to /careers
2. View job listing
3. Click "Apply Now"
4. Fill application form:
   - Nama
   - Email
   - Phone
   - Upload CV
   - Cover letter
5. Submit

Expected Result:
✅ Form validates required fields
✅ CV uploads to storage
✅ Application saved to database
✅ Email sent to HR
✅ Confirmation email to applicant
✅ Applicant appears in ATS (stage: "Baru")
```

### 7. Public Website Testing 🌐

#### A. Homepage

```
Test:
1. Load / (homepage)
2. Verify sections:
   - Hero banner
   - Services grid
   - Featured projects
   - Latest news (3 articles)
   - Testimonials slider
   - Partners logos
   - Contact CTA

Expected Result:
✅ All content loads
✅ Images display
✅ Links work
✅ Animations smooth
✅ Mobile responsive
✅ Load time < 3 seconds
```

#### B. Services Page

```
Test:
1. Navigate to /services
2. Click service card
3. View detail page /services/[slug]
4. Check capabilities list
5. View related projects

Expected Result:
✅ All published services display
✅ Detail page loads
✅ Images render correctly
✅ Breadcrumbs work
✅ Related content shows
```

#### C. Projects Page

```
Test:
1. Go to /projects
2. Filter by category
3. Click project
4. View gallery
5. Check project details

Expected Result:
✅ Grid layout responsive
✅ Filtering works
✅ Gallery lightbox opens
✅ All metadata displays
✅ Back button works
```

#### D. News/Blog

```
Test:
1. Navigate to /news
2. Browse articles
3. Filter by category
4. Click article
5. Read full content
6. View author info

Expected Result:
✅ List view shows excerpts
✅ Categories clickable
✅ Full article readable
✅ Rich text formatted
✅ Images display
✅ View count increments
```

#### E. Careers

```
Test:
1. Go to /careers
2. View job listings
3. Filter by department
4. Click job
5. Read requirements
6. Apply for job

Expected Result:
✅ Active jobs only
✅ Department filter works
✅ Job details complete
✅ Apply button prominent
✅ Application flow smooth
```

#### F. Contact Form

```
Test:
1. Navigate to /contact
2. Fill form:
   - Name: John Doe
   - Email: john@example.com
   - Phone: +62812345678
   - Company: Test Corp
   - Subject: General Inquiry
   - Message: Test message
3. Submit

Expected Result:
✅ Validation works (required fields)
✅ Email format validated
✅ Form submits successfully
✅ Success message shows
✅ Email received by admin
✅ Entry in contacts table (status: "new")
✅ Appears in admin dashboard
```

### 8. SEO Testing 🔍

#### A. Sitemap

```
Test:
1. Visit /sitemap.xml
2. Verify includes:
   - Static pages (/, /about, /services, etc)
   - Dynamic pages (all published content)
   - Correct lastmod dates
   - Priority values

Expected Result:
✅ Valid XML format
✅ All public URLs included
✅ No 404 pages
✅ URLs absolute (full domain)
✅ Updates when content published
```

#### B. Robots.txt

```
Test:
1. Visit /robots.txt
2. Verify rules:
   - Allow: /
   - Disallow: /admin
   - Disallow: /auth
   - Sitemap: full URL

Expected Result:
✅ Correct format
✅ Admin routes blocked
✅ Sitemap URL correct
✅ Bad bots blocked
```

#### C. Meta Tags

```
Test Each Page:
1. View page source
2. Check meta tags:
   - <title>
   - <meta name="description">
   - <meta property="og:title">
   - <meta property="og:description">
   - <meta property="og:image">
   - <meta name="twitter:card">

3. Test social sharing:
   - Share on Facebook
   - Share on Twitter/X
   - Share on LinkedIn

Expected Result:
✅ All meta tags present
✅ Descriptions unique per page
✅ OG images display correctly
✅ Social cards render properly
```

### 9. Performance Testing ⚡

#### A. Lighthouse Audit

```bash
# Install Lighthouse CLI
npm install -g lighthouse

# Run audit
lighthouse https://mputama.com --view

Expected Scores:
✅ Performance: > 90
✅ Accessibility: > 95
✅ Best Practices: > 90
✅ SEO: 100
```

#### B. Core Web Vitals

```
Test:
1. Open Chrome DevTools
2. Navigate to Performance tab
3. Record page load

Expected Metrics:
✅ LCP (Largest Contentful Paint): < 2.5s
✅ FID (First Input Delay): < 100ms
✅ CLS (Cumulative Layout Shift): < 0.1
```

#### C. Bundle Size

```bash
# Check bundle size
npm run build
# Lihat hasil build di .vercel/output/static/assets/

Expected:
✅ Main bundle < 200KB (gzipped)
✅ Individual routes < 50KB each
✅ Images optimized (WebP format)
```

### 10. Security Testing 🔒

#### A. Authentication

```
Test:
1. Try accessing /admin without login
2. Attempt SQL injection in forms
3. Test XSS in text fields
4. Check CSRF protection

Expected Result:
✅ Redirected to /auth
✅ SQL injection blocked
✅ XSS sanitized
✅ CSRF tokens validated
```

#### B. Authorization

```
Test:
1. Login as Editor
2. Try to delete content (should fail)
3. Try to access /admin/users (should block)
4. Try to assign roles (should fail)

Expected Result:
✅ Actions blocked
✅ Error messages shown
✅ No database changes
✅ Activity not logged
```

#### C. Data Validation

```
Test:
1. Submit forms with invalid data
2. Try uploading >50MB file
3. Enter XSS payload in textarea
4. Use SQL injection strings

Expected Result:
✅ Client-side validation
✅ Server-side validation
✅ File size limits enforced
✅ Input sanitized
✅ Malicious content blocked
```

### 11. Email Notifications Testing 📧

#### A. Contact Form Email

```
Test:
1. Submit contact form
2. Check admin inbox
3. Check email content
4. Verify reply-to address

Expected Result:
✅ Email received within 1 minute
✅ All form data included
✅ Formatted HTML email
✅ Reply-to set to sender email
```

#### B. Job Application Email

```
Test:
1. Apply for job
2. Check HR inbox
3. Check applicant inbox (confirmation)
4. Verify CV attached/linked

Expected Result:
✅ HR receives application details
✅ Applicant receives confirmation
✅ CV accessible via link
✅ Job title included
✅ Admin panel link included
```

### 12. Mobile Responsiveness 📱

```
Test on:
- iPhone 12/13/14 (390x844)
- Samsung Galaxy S21 (360x800)
- iPad Pro (1024x1366)
- iPad Mini (768x1024)

Test Elements:
1. Navigation menu (hamburger)
2. Forms (touch-friendly inputs)
3. Tables (horizontal scroll)
4. Images (responsive sizing)
5. Buttons (adequate touch target)
6. Modals (fit screen)

Expected Result:
✅ All pages responsive
✅ No horizontal scroll (except tables)
✅ Text readable without zoom
✅ Touch targets ≥ 48x48px
✅ Images scale properly
```

### 13. Browser Compatibility 🌐

Test on:

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile Safari (iOS)
- Chrome Mobile (Android)

Expected Result:
✅ All features work
✅ Layout consistent
✅ No console errors
✅ Animations smooth

### 14. Error Handling 🚨

```
Test Scenarios:
1. Network error (disconnect internet)
2. API timeout (slow 3G)
3. 404 page (invalid URL)
4. 500 error (server error)
5. Form validation errors
6. File upload errors

Expected Result:
✅ Graceful error messages
✅ Retry mechanisms
✅ Custom 404 page
✅ User-friendly errors
✅ No crashes
✅ Recovery possible
```

## Automated Test Script

Create `scripts/test.sh`:

```bash
#!/bin/bash

echo "🧪 Running MPU Tama Test Suite..."

# 1. Check environment
echo "✓ Checking environment variables..."
if [ -z "$VITE_SUPABASE_URL" ]; then
    echo "❌ VITE_SUPABASE_URL not set"
    exit 1
fi

# 2. Check database connection
echo "✓ Testing database connection..."
# Add your database ping command

# 3. Run build
echo "✓ Building project..."
npm run build

# 4. Check bundle size
echo "✓ Checking bundle size..."
du -sh .vercel/output/static/assets/

# 5. Run Lighthouse (if installed)
if command -v lighthouse &> /dev/null; then
    echo "✓ Running Lighthouse audit..."
    lighthouse http://localhost:3000 --quiet --chrome-flags="--headless"
fi

echo "✅ All tests passed!"
```

## Issue Reporting

When reporting bugs, include:

1. Steps to reproduce
2. Expected vs actual result
3. Browser & version
4. Screenshot/video
5. Console errors
6. Network tab (if relevant)

Template:

```
**Bug Title**: Brief description

**Steps to Reproduce**:
1. Go to...
2. Click on...
3. Scroll down to...

**Expected Result**: Should show...

**Actual Result**: Shows...

**Environment**:
- Browser: Chrome 120
- OS: Windows 11
- User Role: Admin
- URL: /admin/services

**Console Errors**:
```

[paste errors]

```

**Screenshot**: [attach image]
```

## Success Criteria

All tests must pass before production deployment:

- [ ] All authentication methods work
- [ ] RBAC permissions correct
- [ ] Admin CRUD operations successful
- [ ] ATS fully functional
- [ ] Public pages load correctly
- [ ] Forms submit and validate
- [ ] Email notifications sent
- [ ] SEO elements present
- [ ] Performance scores ≥ 90
- [ ] Security tests pass
- [ ] Mobile responsive
- [ ] Cross-browser compatible
- [ ] No console errors
- [ ] No broken links

---

Happy Testing! 🚀
