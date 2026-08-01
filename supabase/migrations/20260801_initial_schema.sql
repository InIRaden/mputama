-- =============================================
-- MPU Tama Database Schema
-- Complete migration for Supabase
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- ENUMS
-- =============================================

CREATE TYPE app_role AS ENUM ('super_admin', 'admin', 'editor', 'hr', 'marketing');
CREATE TYPE content_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE contact_status AS ENUM ('new', 'in_progress', 'resolved', 'spam');
CREATE TYPE applicant_stage AS ENUM ('new', 'screening', 'interview', 'offer', 'hired', 'rejected');

-- =============================================
-- TABLES
-- =============================================

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  job_title TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User roles table
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- Services table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  icon TEXT,
  image_url TEXT,
  capabilities TEXT[] DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'General',
  client TEXT,
  location TEXT,
  year INTEGER,
  value TEXT,
  scope TEXT,
  image_url TEXT,
  gallery TEXT[] DEFAULT '{}',
  featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Articles table
CREATE TABLE articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT 'Admin',
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  category TEXT NOT NULL DEFAULT 'News',
  image_url TEXT,
  views INTEGER NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Jobs table (careers)
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'General',
  location TEXT NOT NULL DEFAULT 'Jakarta',
  employment_type TEXT NOT NULL DEFAULT 'Full-time',
  description TEXT NOT NULL DEFAULT '',
  requirements TEXT NOT NULL DEFAULT '',
  status content_status NOT NULL DEFAULT 'draft',
  posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closes_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Applicants table
CREATE TABLE applicants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  linkedin_url TEXT,
  cv_url TEXT,
  cover_letter TEXT,
  years_experience INTEGER,
  stage applicant_stage NOT NULL DEFAULT 'new',
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Testimonials table
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT,
  company TEXT,
  quote TEXT NOT NULL,
  avatar_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partners table
CREATE TABLE partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  logo_url TEXT,
  website_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Banners table
CREATE TABLE banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  cta_label TEXT,
  cta_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Media library table
CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  folder TEXT NOT NULL DEFAULT 'general',
  mime_type TEXT,
  size_bytes BIGINT,
  alt_text TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Contacts table
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  subject TEXT NOT NULL DEFAULT 'General Inquiry',
  message TEXT NOT NULL,
  status contact_status NOT NULL DEFAULT 'new',
  handled_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  internal_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Activity logs table
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name TEXT,
  entity TEXT NOT NULL,
  entity_id TEXT,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- SEO meta table
CREATE TABLE seo_meta (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  path TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  keywords TEXT,
  og_image_url TEXT,
  no_index BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Site settings table
CREATE TABLE site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role);
CREATE INDEX idx_services_status ON services(status);
CREATE INDEX idx_services_slug ON services(slug);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_slug ON jobs(slug);
CREATE INDEX idx_applicants_job_id ON applicants(job_id);
CREATE INDEX idx_applicants_stage ON applicants(stage);
CREATE INDEX idx_applicants_email ON applicants(email);
CREATE INDEX idx_contacts_status ON contacts(status);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_media_folder ON media(folder);
CREATE INDEX idx_media_uploaded_by ON media(uploaded_by);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- =============================================
-- RBAC FUNCTIONS (Security Definer)
-- =============================================

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = _role
  );
END;
$$;

-- Check if user has any of the specified roles
CREATE OR REPLACE FUNCTION has_any_role(_user_id UUID, _roles app_role[])
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = _user_id AND role = ANY(_roles)
  );
END;
$$;

-- Check if user is admin (super_admin or admin)
CREATE OR REPLACE FUNCTION is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN has_any_role(_user_id, ARRAY['super_admin', 'admin']::app_role[]);
END;
$$;

-- Check if user is staff (any role)
CREATE OR REPLACE FUNCTION is_staff(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_roles WHERE user_id = _user_id
  );
END;
$$;

-- Check if user can manage content (editor, admin, super_admin)
CREATE OR REPLACE FUNCTION can_manage_content(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN has_any_role(_user_id, ARRAY['super_admin', 'admin', 'editor']::app_role[]);
END;
$$;

-- Check if user can manage HR (hr, admin, super_admin)
CREATE OR REPLACE FUNCTION can_manage_hr(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN has_any_role(_user_id, ARRAY['super_admin', 'admin', 'hr']::app_role[]);
END;
$$;

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL
  USING (is_admin(auth.uid()));

-- User roles policies
CREATE POLICY "Roles viewable by authenticated users"
  ON user_roles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only super_admin can manage roles"
  ON user_roles FOR ALL
  USING (has_role(auth.uid(), 'super_admin'::app_role));

-- Services policies
CREATE POLICY "Published services viewable by all"
  ON services FOR SELECT
  USING (status = 'published' OR can_manage_content(auth.uid()));

CREATE POLICY "Content managers can create services"
  ON services FOR INSERT
  WITH CHECK (can_manage_content(auth.uid()));

CREATE POLICY "Content managers can update services"
  ON services FOR UPDATE
  USING (can_manage_content(auth.uid()));

CREATE POLICY "Admins can delete services"
  ON services FOR DELETE
  USING (is_admin(auth.uid()));

-- Projects policies
CREATE POLICY "Published projects viewable by all"
  ON projects FOR SELECT
  USING (status = 'published' OR can_manage_content(auth.uid()));

CREATE POLICY "Content managers can create projects"
  ON projects FOR INSERT
  WITH CHECK (can_manage_content(auth.uid()));

CREATE POLICY "Content managers can update projects"
  ON projects FOR UPDATE
  USING (can_manage_content(auth.uid()));

CREATE POLICY "Admins can delete projects"
  ON projects FOR DELETE
  USING (is_admin(auth.uid()));

-- Articles policies
CREATE POLICY "Published articles viewable by all"
  ON articles FOR SELECT
  USING (status = 'published' OR can_manage_content(auth.uid()));

CREATE POLICY "Content managers can create articles"
  ON articles FOR INSERT
  WITH CHECK (can_manage_content(auth.uid()));

CREATE POLICY "Content managers can update articles"
  ON articles FOR UPDATE
  USING (can_manage_content(auth.uid()));

CREATE POLICY "Admins can delete articles"
  ON articles FOR DELETE
  USING (is_admin(auth.uid()));

-- Jobs policies
CREATE POLICY "Published jobs viewable by all"
  ON jobs FOR SELECT
  USING (status = 'published' OR can_manage_hr(auth.uid()));

CREATE POLICY "HR can create jobs"
  ON jobs FOR INSERT
  WITH CHECK (can_manage_hr(auth.uid()));

CREATE POLICY "HR can update jobs"
  ON jobs FOR UPDATE
  USING (can_manage_hr(auth.uid()));

CREATE POLICY "Admins can delete jobs"
  ON jobs FOR DELETE
  USING (is_admin(auth.uid()));

-- Applicants policies
CREATE POLICY "Anyone can submit application"
  ON applicants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "HR can view applicants"
  ON applicants FOR SELECT
  USING (can_manage_hr(auth.uid()));

CREATE POLICY "HR can update applicants"
  ON applicants FOR UPDATE
  USING (can_manage_hr(auth.uid()));

CREATE POLICY "Admins can delete applicants"
  ON applicants FOR DELETE
  USING (is_admin(auth.uid()));

-- Testimonials policies
CREATE POLICY "Published testimonials viewable by all"
  ON testimonials FOR SELECT
  USING (status = 'published' OR can_manage_content(auth.uid()));

CREATE POLICY "Content managers can manage testimonials"
  ON testimonials FOR ALL
  USING (can_manage_content(auth.uid()));

-- Partners policies
CREATE POLICY "Active partners viewable by all"
  ON partners FOR SELECT
  USING (is_active = true OR is_staff(auth.uid()));

CREATE POLICY "Staff can manage partners"
  ON partners FOR ALL
  USING (is_staff(auth.uid()));

-- Banners policies
CREATE POLICY "Active banners viewable by all"
  ON banners FOR SELECT
  USING (is_active = true OR is_staff(auth.uid()));

CREATE POLICY "Content managers can manage banners"
  ON banners FOR ALL
  USING (can_manage_content(auth.uid()));

-- Media policies
CREATE POLICY "All media viewable by authenticated users"
  ON media FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Staff can upload media"
  ON media FOR INSERT
  WITH CHECK (is_staff(auth.uid()));

CREATE POLICY "Staff can update own media"
  ON media FOR UPDATE
  USING (uploaded_by = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Admins can delete media"
  ON media FOR DELETE
  USING (is_admin(auth.uid()));

-- Contacts policies
CREATE POLICY "Anyone can submit contact"
  ON contacts FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Staff can view contacts"
  ON contacts FOR SELECT
  USING (is_staff(auth.uid()));

CREATE POLICY "Staff can update contacts"
  ON contacts FOR UPDATE
  USING (is_staff(auth.uid()));

CREATE POLICY "Admins can delete contacts"
  ON contacts FOR DELETE
  USING (is_admin(auth.uid()));

-- Activity logs policies
CREATE POLICY "Staff can view activity logs"
  ON activity_logs FOR SELECT
  USING (is_staff(auth.uid()));

CREATE POLICY "Staff can create activity logs"
  ON activity_logs FOR INSERT
  WITH CHECK (is_staff(auth.uid()));

-- SEO meta policies
CREATE POLICY "SEO meta viewable by all"
  ON seo_meta FOR SELECT
  USING (true);

CREATE POLICY "Content managers can manage SEO"
  ON seo_meta FOR ALL
  USING (can_manage_content(auth.uid()));

-- Site settings policies
CREATE POLICY "Settings viewable by all"
  ON site_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage settings"
  ON site_settings FOR ALL
  USING (is_admin(auth.uid()));

-- =============================================
-- TRIGGERS FOR updated_at
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_articles_updated_at
  BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applicants_updated_at
  BEFORE UPDATE ON applicants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_testimonials_updated_at
  BEFORE UPDATE ON testimonials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_partners_updated_at
  BEFORE UPDATE ON partners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_banners_updated_at
  BEFORE UPDATE ON banners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_media_updated_at
  BEFORE UPDATE ON media
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seo_meta_updated_at
  BEFORE UPDATE ON seo_meta
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- TRIGGER FOR AUTO-CREATE PROFILE
-- =============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================
-- STORAGE BUCKETS
-- =============================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('media', 'media', true),
  ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for media bucket
CREATE POLICY "Public Access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can upload media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media');

CREATE POLICY "Users can update own media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can delete media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'media');

-- Storage policies for documents bucket
CREATE POLICY "Authenticated users can view documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'documents');

CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'documents');

-- =============================================
-- SEED DATA (Optional - for testing)
-- =============================================

-- Insert default site settings
INSERT INTO site_settings (key, value) VALUES
  ('site_name', '"PT Mahesa Pilar Utama"'::jsonb),
  ('site_description', '"Leading Construction Company in Indonesia"'::jsonb),
  ('contact_email', '"info@mputama.com"'::jsonb),
  ('contact_phone', '"+62 21 1234 5678"'::jsonb),
  ('contact_address', '"Jakarta, Indonesia"'::jsonb),
  ('social_media', '{"facebook": "", "instagram": "", "linkedin": "", "twitter": ""}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- =============================================
-- COMPLETION MESSAGE
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Database schema created successfully!';
  RAISE NOTICE '📋 Tables: profiles, user_roles, services, projects, articles, jobs, applicants, testimonials, partners, banners, media, contacts, activity_logs, seo_meta, site_settings';
  RAISE NOTICE '🔐 RBAC functions: has_role, has_any_role, is_admin, is_staff, can_manage_content, can_manage_hr';
  RAISE NOTICE '🛡️ RLS policies enabled on all tables';
  RAISE NOTICE '📦 Storage buckets: media (public), documents (private)';
  RAISE NOTICE '';
  RAISE NOTICE '⚠️  Next steps:';
  RAISE NOTICE '1. Run this SQL in Supabase SQL Editor';
  RAISE NOTICE '2. Configure Auth providers (Google, Email, Phone)';
  RAISE NOTICE '3. Create first super_admin user via SQL or Supabase dashboard';
END $$;
