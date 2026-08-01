-- ENUMS
CREATE TYPE public.app_role AS ENUM ('super_admin','admin','editor','hr','marketing');
CREATE TYPE public.content_status AS ENUM ('draft','published','archived');
CREATE TYPE public.applicant_stage AS ENUM ('new','screening','interview','offer','hired','rejected');
CREATE TYPE public.contact_status AS ENUM ('new','in_progress','resolved','spam');

-- SHARED FUNCTIONS
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  job_title TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- USER ROLES
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID, _roles public.app_role[])
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = ANY(_roles));
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.can_manage_content(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id
    AND role = ANY (ARRAY['super_admin','admin','editor','marketing']::public.app_role[]));
$$;

CREATE OR REPLACE FUNCTION public.can_manage_hr(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id
    AND role = ANY (ARRAY['super_admin','admin','hr']::public.app_role[]));
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id
    AND role = ANY (ARRAY['super_admin','admin']::public.app_role[]));
$$;

CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_staff(auth.uid()));
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id OR public.is_admin(auth.uid())) WITH CHECK (auth.uid() = id OR public.is_admin(auth.uid()));
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "admin delete profile" ON public.profiles FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "admin manage roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "admin update roles" ON public.user_roles FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "admin delete roles" ON public.user_roles FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SERVICES
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  capabilities TEXT[] NOT NULL DEFAULT '{}',
  icon TEXT,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status public.content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.services TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO authenticated;
GRANT ALL ON public.services TO service_role;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "services public read" ON public.services FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "services staff read" ON public.services FOR SELECT TO authenticated USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "services manage" ON public.services FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER services_updated BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PROJECTS
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Construction',
  client TEXT,
  location TEXT,
  year INTEGER,
  value TEXT,
  scope TEXT,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  gallery TEXT[] NOT NULL DEFAULT '{}',
  featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status public.content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "projects public read" ON public.projects FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "projects staff read" ON public.projects FOR SELECT TO authenticated USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "projects manage" ON public.projects FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ARTICLES
CREATE TABLE public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Corporate News',
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  author TEXT NOT NULL DEFAULT 'Corporate Communication',
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  views INTEGER NOT NULL DEFAULT 0,
  status public.content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.articles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.articles TO authenticated;
GRANT ALL ON public.articles TO service_role;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "articles public read" ON public.articles FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "articles staff read" ON public.articles FOR SELECT TO authenticated USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "articles manage" ON public.articles FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER articles_updated BEFORE UPDATE ON public.articles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- JOBS
CREATE TABLE public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  employment_type TEXT NOT NULL DEFAULT 'Full-time',
  description TEXT NOT NULL DEFAULT '',
  requirements TEXT NOT NULL DEFAULT '',
  posted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closes_at TIMESTAMPTZ,
  status public.content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.jobs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT ALL ON public.jobs TO service_role;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "jobs public read" ON public.jobs FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "jobs staff read" ON public.jobs FOR SELECT TO authenticated USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "jobs manage" ON public.jobs FOR ALL TO authenticated USING (public.can_manage_hr(auth.uid())) WITH CHECK (public.can_manage_hr(auth.uid()));
CREATE TRIGGER jobs_updated BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- APPLICANTS (ATS)
CREATE TABLE public.applicants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  cv_url TEXT,
  cover_letter TEXT,
  linkedin_url TEXT,
  years_experience INTEGER,
  stage public.applicant_stage NOT NULL DEFAULT 'new',
  rating INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.applicants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applicants TO authenticated;
GRANT ALL ON public.applicants TO service_role;
ALTER TABLE public.applicants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "applicants public apply" ON public.applicants FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "applicants auth apply" ON public.applicants FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "applicants hr read" ON public.applicants FOR SELECT TO authenticated USING (public.can_manage_hr(auth.uid()));
CREATE POLICY "applicants hr update" ON public.applicants FOR UPDATE TO authenticated USING (public.can_manage_hr(auth.uid())) WITH CHECK (public.can_manage_hr(auth.uid()));
CREATE POLICY "applicants hr delete" ON public.applicants FOR DELETE TO authenticated USING (public.can_manage_hr(auth.uid()));
CREATE TRIGGER applicants_updated BEFORE UPDATE ON public.applicants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- TESTIMONIALS
CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT,
  company TEXT,
  avatar_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status public.content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "testimonials public read" ON public.testimonials FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "testimonials staff read" ON public.testimonials FOR SELECT TO authenticated USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "testimonials manage" ON public.testimonials FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER testimonials_updated BEFORE UPDATE ON public.testimonials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PARTNERS
CREATE TABLE public.partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  logo_url TEXT,
  website_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.partners TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partners TO authenticated;
GRANT ALL ON public.partners TO service_role;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "partners public read" ON public.partners FOR SELECT TO anon USING (is_active);
CREATE POLICY "partners staff read" ON public.partners FOR SELECT TO authenticated USING (is_active OR public.is_staff(auth.uid()));
CREATE POLICY "partners manage" ON public.partners FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER partners_updated BEFORE UPDATE ON public.partners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- BANNERS
CREATE TABLE public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  cta_label TEXT,
  cta_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.banners TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.banners TO authenticated;
GRANT ALL ON public.banners TO service_role;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "banners public read" ON public.banners FOR SELECT TO anon USING (is_active);
CREATE POLICY "banners staff read" ON public.banners FOR SELECT TO authenticated USING (is_active OR public.is_staff(auth.uid()));
CREATE POLICY "banners manage" ON public.banners FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER banners_updated BEFORE UPDATE ON public.banners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- MEDIA
CREATE TABLE public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  alt_text TEXT,
  folder TEXT NOT NULL DEFAULT 'general',
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.media TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media TO authenticated;
GRANT ALL ON public.media TO service_role;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "media public read" ON public.media FOR SELECT TO anon USING (true);
CREATE POLICY "media staff read" ON public.media FOR SELECT TO authenticated USING (true);
CREATE POLICY "media manage" ON public.media FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER media_updated BEFORE UPDATE ON public.media FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- CONTACTS
CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status public.contact_status NOT NULL DEFAULT 'new',
  handled_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  internal_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contacts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contacts TO authenticated;
GRANT ALL ON public.contacts TO service_role;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contacts public insert" ON public.contacts FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "contacts auth insert" ON public.contacts FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "contacts staff read" ON public.contacts FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "contacts staff update" ON public.contacts FOR UPDATE TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "contacts admin delete" ON public.contacts FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));
CREATE TRIGGER contacts_updated BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ACTIVITY LOGS
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name TEXT,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "logs admin read" ON public.activity_logs FOR SELECT TO authenticated USING (public.is_admin(auth.uid()) OR user_id = auth.uid());
CREATE POLICY "logs staff insert" ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()) AND user_id = auth.uid());

-- SITE SETTINGS
CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings public read" ON public.site_settings FOR SELECT TO anon USING (true);
CREATE POLICY "settings staff read" ON public.site_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "settings admin manage" ON public.site_settings FOR ALL TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER settings_updated BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- SEO META
CREATE TABLE public.seo_meta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  keywords TEXT,
  og_image_url TEXT,
  no_index BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seo_meta TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_meta TO authenticated;
GRANT ALL ON public.seo_meta TO service_role;
ALTER TABLE public.seo_meta ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seo public read" ON public.seo_meta FOR SELECT TO anon USING (true);
CREATE POLICY "seo staff read" ON public.seo_meta FOR SELECT TO authenticated USING (true);
CREATE POLICY "seo manage" ON public.seo_meta FOR ALL TO authenticated USING (public.can_manage_content(auth.uid())) WITH CHECK (public.can_manage_content(auth.uid()));
CREATE TRIGGER seo_updated BEFORE UPDATE ON public.seo_meta FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- SEED DATA
INSERT INTO public.services (slug,title,short_description,description,capabilities,sort_order) VALUES
('construction','General Construction','Pembangunan gedung tinggi, kawasan industri, dan fasilitas publik.','Layanan konstruksi terpadu mulai dari design-build hingga turnkey project untuk gedung komersial, perkantoran, hotel, rumah sakit, dan kawasan industri.',ARRAY['High-rise Building','Industrial Estate','Hospital & Healthcare','Mixed-use Development'],1),
('infrastructure','Infrastructure Development','Jalan tol, jembatan, bandara, pelabuhan, dan bendungan.','Pengembangan infrastruktur strategis yang menghubungkan dan menggerakkan ekonomi nasional dengan standar kualitas internasional.',ARRAY['Toll Road & Highway','Bridge & Viaduct','Airport & Port','Dam & Water Resources'],2),
('engineering','Engineering, Procurement & Construction','EPC terintegrasi untuk sektor energi dan industri berat.','Solusi EPC end-to-end untuk pembangkit listrik, kilang, petrokimia, dan fasilitas energi terbarukan dengan track record on-time delivery.',ARRAY['Power Plant','Oil & Gas Facility','Petrochemical','Renewable Energy'],3),
('industrial-services','Industrial Services','Maintenance, fabrication, dan operational support.','Layanan industri jangka panjang termasuk plant maintenance, mechanical fabrication, dan inspection untuk menjaga keandalan aset klien.',ARRAY['Plant Maintenance','Mechanical Fabrication','NDT & Inspection','Shutdown Services'],4),
('project-management','Project Management Consultancy','Manajemen proyek dari studi kelayakan hingga commissioning.','Konsultansi manajemen proyek berbasis PMI dan FIDIC untuk memastikan proyek selesai tepat biaya, waktu, dan mutu.',ARRAY['Feasibility Study','Project Control','QA/QC Management','Commissioning Support'],5),
('procurement','Strategic Procurement','Sourcing dan supply chain untuk proyek skala besar.','Layanan procurement strategis dengan jaringan vendor global untuk memastikan material dan equipment sampai tepat waktu dan kompetitif.',ARRAY['Vendor Management','Global Sourcing','Logistics','Contract Administration'],6);

INSERT INTO public.projects (slug,name,category,client,location,year,value,description,featured,sort_order) VALUES
('tol-trans-sumatera-seksi-7','Jalan Tol Trans-Sumatera Seksi 7','Infrastructure','Hutama Karya (Persero)','Lampung – Sumatera Selatan',2024,'Rp 4,8 Triliun','Pembangunan ruas tol sepanjang 87 km termasuk 12 jembatan utama dan 4 simpang susun, diselesaikan 3 bulan lebih cepat dari jadwal.',true,1),
('refinery-balikpapan-upgrade','Refinery Balikpapan Phase II Upgrade','EPC','Pertamina Refinery Unit V','Balikpapan, Kalimantan Timur',2023,'USD 320 Juta','EPC modernisasi unit pengolahan dengan kapasitas 360.000 BPD termasuk instalasi RFCC dan utilities baru.',true,2),
('menara-cipta-jakarta','Menara Cipta Jakarta','Construction','Cipta Property Group','Jakarta Selatan',2024,'Rp 1,9 Triliun','Mixed-use tower 52 lantai dengan sertifikasi LEED Gold, menggabungkan kantor premium, residential, dan retail podium.',true,3),
('bendungan-cikadu','Bendungan Cikadu','Infrastructure','Kementerian PUPR','Jawa Barat',2022,'Rp 1,3 Triliun','Bendungan multifungsi dengan kapasitas tampung 68 juta m³ untuk irigasi dan PLTA 12 MW.',false,4),
('plant-petrokimia-cilegon','Petrochemical Plant Cilegon','EPC','Chandra Asri Petrochemical','Cilegon, Banten',2023,'USD 180 Juta','EPC unit polyethylene baru dengan kapasitas 400.000 ton per tahun.',false,5),
('kantor-pusat-bumn-energi','Kantor Pusat BUMN Energi','Construction','Confidential BUMN Client','Jakarta Pusat',2021,'Rp 980 Miliar','Headquarters 28 lantai dengan green building certification dan smart building technology.',false,6);

INSERT INTO public.articles (slug,title,category,excerpt,content,author,published_at) VALUES
('mpu-raih-penghargaan-kontraktor-terbaik-2025','MPU Raih Penghargaan Kontraktor Terbaik 2025 dari Kementerian PUPR','Corporate News','Mahesa Pilar Utama dianugerahi penghargaan Kontraktor Terbaik kategori infrastruktur jalan dan jembatan atas konsistensi kualitas dan ketepatan waktu.','<p>PT Mahesa Pilar Utama terus berkomitmen menghadirkan eksekusi proyek bertaraf internasional dengan standar QHSE yang ketat.</p><p>Pencapaian ini merupakan buah dari kolaborasi seluruh tim, mitra, dan klien strategis kami di seluruh Indonesia.</p>','Corporate Communication','2025-11-12'),
('groundbreaking-bendungan-multifungsi','Groundbreaking Bendungan Multifungsi di Sulawesi Tenggara','Project Update','Proyek bendungan dengan kapasitas 95 juta m³ resmi dimulai, ditargetkan selesai 2028 untuk mendukung ketahanan pangan dan energi.','<p>Proyek strategis nasional ini akan mendukung irigasi 12.000 hektare lahan pertanian serta pembangkit listrik tenaga air.</p>','Project Division','2025-10-28'),
('sustainability-report-2024','Sustainability Report 2024: Net-Zero Roadmap MPU','Sustainability','Laporan keberlanjutan menunjukkan penurunan emisi karbon operasional sebesar 28% dibanding 2022, serta target net-zero 2045.','<p>Roadmap net-zero MPU mencakup elektrifikasi armada, penggunaan material rendah karbon, dan efisiensi energi di seluruh site proyek.</p>','ESG Division','2025-09-15'),
('kemitraan-strategis-teknologi-bim','Kemitraan Strategis Adopsi Teknologi BIM Level 3','Innovation','MPU menggandeng penyedia teknologi global untuk mengimplementasikan Building Information Modeling Level 3 di seluruh proyek aktif.','<p>Adopsi BIM Level 3 memungkinkan kolaborasi real-time antar disiplin dan mengurangi rework hingga 30%.</p>','Digital Transformation','2025-08-30');

INSERT INTO public.jobs (slug,title,department,location,employment_type,description,requirements,posted_at) VALUES
('senior-project-manager','Senior Project Manager – Infrastructure','Project Management','Jakarta / Site Project','Full-time','Memimpin proyek infrastruktur skala nasional dengan nilai >Rp 1T.','Minimal 10 tahun pengalaman EPC/infrastruktur, SKA Utama, kemampuan manajemen stakeholder tingkat direksi.','2025-11-10'),
('civil-engineer','Civil Engineer – Highway & Bridge','Engineering','Sumatera','Full-time','Engineering desain dan supervisi struktur jembatan.','Minimal 4 tahun pengalaman, SKA Madya, menguasai SAP2000/Midas.','2025-11-05'),
('qhse-manager','QHSE Manager','QHSE','Jakarta','Full-time','Mengelola sistem QHSE terintegrasi.','ISO 9001, 14001, 45001; pengalaman 8+ tahun di kontraktor utama; sertifikasi AK3 Umum.','2025-11-01'),
('procurement-specialist','Procurement Specialist – EPC','Procurement','Jakarta','Full-time','Sourcing equipment dan material EPC global.','Kemampuan negosiasi kontrak FIDIC, pengalaman 5 tahun procurement proyek EPC.','2025-10-25'),
('esg-analyst','ESG & Sustainability Analyst','Corporate Affairs','Jakarta','Full-time','Mengelola pelaporan ESG dan inisiatif keberlanjutan korporat.','Menguasai GRI Standards, pengalaman 3 tahun di bidang ESG/sustainability reporting.','2025-10-20'),
('site-supervisor','Site Supervisor – High-rise','Construction','Jakarta','Contract','Supervisi pekerjaan struktur gedung tinggi.','Pengalaman minimal 5 tahun di proyek high-rise, mampu membaca shop drawing.','2025-10-15');

INSERT INTO public.testimonials (quote,name,role,company,sort_order) VALUES
('Eksekusi MPU pada proyek Tol Trans-Sumatera Seksi 7 sangat profesional. Selesai 3 bulan lebih cepat dengan kualitas di atas spesifikasi.','Ir. Bambang Suryadi','Direktur Operasi','Hutama Karya',1),
('Kompetensi EPC tim Mahesa Pilar Utama adalah salah satu yang terbaik di Indonesia, terutama untuk proyek strategis sektor energi.','Dr. Andini Pratama','Project Director','Pertamina',2),
('Komitmen terhadap QHSE dan governance membuat MPU menjadi mitra long-term yang sangat kami percaya.','Hendra Wijaya','VP Engineering','Chandra Asri',3);

INSERT INTO public.partners (name,sort_order) VALUES
('Pertamina',1),('PLN',2),('Hutama Karya',3),('Wijaya Karya',4),('Adhi Karya',5),('Waskita',6),
('Chandra Asri',7),('PUPR',8),('Jasa Marga',9),('Pelindo',10),('Angkasa Pura',11),('Krakatau Steel',12);

INSERT INTO public.site_settings (key,value) VALUES
('company', '{"name":"PT Mahesa Pilar Utama","short":"MPU","tagline":"Membangun Pilar Kekuatan Bangsa","email":"corporate@mahesapilarutama.co.id","phone":"+62 21 5790 1234","address":"Menara Mahesa, Jl. Jenderal Sudirman Kav. 52-53, Jakarta Selatan 12190","linkedin":"#","instagram":"#","youtube":"#"}'::jsonb),
('stats', '{"items":[{"value":"16+","label":"Tahun Pengalaman"},{"value":"240+","label":"Proyek Diselesaikan"},{"value":"34","label":"Provinsi Cakupan"},{"value":"1.800+","label":"Tenaga Profesional"}]}'::jsonb);

INSERT INTO public.seo_meta (path,title,description) VALUES
('/','PT Mahesa Pilar Utama — Konstruksi, Infrastruktur & EPC','Penyedia layanan konstruksi, infrastruktur, engineering, procurement, dan project management berskala nasional.'),
('/about','Tentang Kami — PT Mahesa Pilar Utama','Profil, visi misi, kepemimpinan, dan sertifikasi PT Mahesa Pilar Utama.'),
('/services','Layanan — PT Mahesa Pilar Utama','Konstruksi, infrastruktur, EPC, industrial services, dan project management.'),
('/projects','Proyek — PT Mahesa Pilar Utama','Portofolio proyek konstruksi, infrastruktur, dan EPC di seluruh Indonesia.'),
('/news','Berita & Media — PT Mahesa Pilar Utama','Berita korporat, update proyek, dan publikasi terbaru MPU.'),
('/careers','Karir — PT Mahesa Pilar Utama','Lowongan kerja dan pengembangan karir di PT Mahesa Pilar Utama.'),
('/contact','Kontak — PT Mahesa Pilar Utama','Hubungi tim PT Mahesa Pilar Utama untuk konsultasi proyek.');