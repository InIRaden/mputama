-- =============================================
-- FIX: Allow Public Insert to Contacts & Applicants
-- Enable anonymous users to submit contact forms and job applications
-- =============================================

-- =============================================
-- 1. CONTACTS TABLE - Allow Anonymous Insert
-- =============================================

-- Drop restrictive insert policy
DROP POLICY IF EXISTS "Authenticated users can create contacts" ON contacts;

-- Create new policy allowing anonymous insert
CREATE POLICY "Anyone can submit contact form"
  ON contacts FOR INSERT
  WITH CHECK (true);

-- Keep read-only for authenticated admin users
DROP POLICY IF EXISTS "Admin can view all contacts" ON contacts;
CREATE POLICY "Admin can view all contacts"
  ON contacts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('super_admin', 'admin', 'hr', 'marketing')
    )
  );

-- Admin can update status
DROP POLICY IF EXISTS "Admin can update contacts" ON contacts;
CREATE POLICY "Admin can update contacts"
  ON contacts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('super_admin', 'admin', 'hr', 'marketing')
    )
  );

-- Admin can delete spam
DROP POLICY IF EXISTS "Admin can delete contacts" ON contacts;
CREATE POLICY "Admin can delete contacts"
  ON contacts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('super_admin', 'admin')
    )
  );

-- =============================================
-- 2. APPLICANTS TABLE - Allow Anonymous Insert
-- =============================================

-- Drop restrictive insert policy
DROP POLICY IF EXISTS "Authenticated users can create applicants" ON applicants;

-- Create new policy allowing anonymous insert
CREATE POLICY "Anyone can submit job application"
  ON applicants FOR INSERT
  WITH CHECK (true);

-- Keep read-only for authenticated admin users (HR)
DROP POLICY IF EXISTS "Admin and HR can view all applicants" ON applicants;
CREATE POLICY "HR can view all applicants"
  ON applicants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('super_admin', 'admin', 'hr')
    )
  );

-- HR can update applicant stage and notes
DROP POLICY IF EXISTS "HR can update applicants" ON applicants;
CREATE POLICY "HR can update applicants"
  ON applicants FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role IN ('super_admin', 'admin', 'hr')
    )
  );

-- Only super admin can delete applicants
DROP POLICY IF EXISTS "Super admin can delete applicants" ON applicants;
CREATE POLICY "Super admin can delete applicants"
  ON applicants FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'super_admin'
    )
  );

-- =============================================
-- 3. JOBS TABLE - Allow Public Read
-- =============================================

-- Drop existing select policy
DROP POLICY IF EXISTS "Anyone can view published jobs" ON jobs;

-- Create comprehensive public read policy
CREATE POLICY "Anyone can view published jobs"
  ON jobs FOR SELECT
  USING (status = 'published');

-- Admin policies remain unchanged (already exist)

-- =============================================
-- VERIFICATION
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '✅ Public insert policies updated!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 CONTACTS TABLE:';
  RAISE NOTICE '   - Insert: Anyone (anonymous + authenticated)';
  RAISE NOTICE '   - Select: Admin, HR, Marketing only';
  RAISE NOTICE '   - Update: Admin, HR, Marketing only';
  RAISE NOTICE '   - Delete: Super Admin, Admin only';
  RAISE NOTICE '';
  RAISE NOTICE '📋 APPLICANTS TABLE:';
  RAISE NOTICE '   - Insert: Anyone (anonymous + authenticated)';
  RAISE NOTICE '   - Select: Super Admin, Admin, HR only';
  RAISE NOTICE '   - Update: Super Admin, Admin, HR only';
  RAISE NOTICE '   - Delete: Super Admin only';
  RAISE NOTICE '';
  RAISE NOTICE '📋 JOBS TABLE:';
  RAISE NOTICE '   - Select: Anyone (status = published)';
  RAISE NOTICE '';
  RAISE NOTICE '✅ Now users can:';
  RAISE NOTICE '   1. Submit contact form without login';
  RAISE NOTICE '   2. Apply for jobs without login';
  RAISE NOTICE '   3. Admin can view/manage all submissions';
END $$;
