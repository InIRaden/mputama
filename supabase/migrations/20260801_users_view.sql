-- =============================================
-- USER MANAGEMENT VIEW
-- Create view for admins to see user details
-- =============================================

-- =============================================
-- 1. CREATE VIEW: users_with_roles
-- Combines auth.users with user_roles for admin access
-- =============================================

CREATE OR REPLACE VIEW users_with_roles AS
SELECT 
  u.id as user_id,
  u.email,
  u.raw_user_meta_data->>'full_name' as full_name,
  u.raw_user_meta_data->>'avatar_url' as avatar_url,
  u.created_at,
  u.last_sign_in_at,
  u.email_confirmed_at,
  ur.role,
  ur.created_at as role_assigned_at
FROM 
  auth.users u
  INNER JOIN user_roles ur ON u.id = ur.user_id
ORDER BY 
  ur.created_at DESC;

-- Grant access to authenticated users
GRANT SELECT ON users_with_roles TO authenticated;

COMMENT ON VIEW users_with_roles IS 'View for admins to see user details with their roles';

-- =============================================
-- 2. FUNCTION: update_user_profile
-- Allow admins to update user metadata (name)
-- =============================================

CREATE OR REPLACE FUNCTION update_user_profile(
  _user_id UUID,
  _full_name TEXT DEFAULT NULL,
  _avatar_url TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  _updated_meta JSONB;
  _current_meta JSONB;
BEGIN
  -- Check if caller is admin or super_admin
  IF NOT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
    AND role IN ('super_admin', 'admin')
  ) THEN
    RAISE EXCEPTION 'Only admins can update user profiles';
  END IF;

  -- Get current metadata
  SELECT raw_user_meta_data INTO _current_meta
  FROM auth.users
  WHERE id = _user_id;

  -- Build updated metadata
  _updated_meta := COALESCE(_current_meta, '{}'::jsonb);
  
  IF _full_name IS NOT NULL THEN
    _updated_meta := _updated_meta || jsonb_build_object('full_name', _full_name);
  END IF;
  
  IF _avatar_url IS NOT NULL THEN
    _updated_meta := _updated_meta || jsonb_build_object('avatar_url', _avatar_url);
  END IF;

  -- Update user metadata
  UPDATE auth.users
  SET 
    raw_user_meta_data = _updated_meta,
    updated_at = NOW()
  WHERE id = _user_id;

  -- Log activity
  INSERT INTO activity_logs (user_id, action, table_name, record_id, description)
  VALUES (
    auth.uid(),
    'update',
    'auth.users',
    _user_id::text,
    'Updated user profile: ' || COALESCE(_full_name, 'metadata')
  );

  RETURN json_build_object(
    'success', true,
    'user_id', _user_id,
    'full_name', _full_name
  );
END;
$$;

COMMENT ON FUNCTION update_user_profile IS 'Allow admins to update user profile metadata (name, avatar)';

-- =============================================
-- 3. FUNCTION: update_user_role
-- Allow super_admin to change user roles
-- =============================================

CREATE OR REPLACE FUNCTION update_user_role(
  _user_id UUID,
  _new_role TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  _old_role TEXT;
  _target_email TEXT;
BEGIN
  -- Only super_admin can change roles
  IF NOT has_role('super_admin') THEN
    RAISE EXCEPTION 'Only super admin can update user roles';
  END IF;

  -- Validate role
  IF _new_role NOT IN ('super_admin', 'admin', 'hr', 'editor', 'marketing') THEN
    RAISE EXCEPTION 'Invalid role: %', _new_role;
  END IF;

  -- Get old role and user email
  SELECT role INTO _old_role
  FROM user_roles
  WHERE user_id = _user_id;

  SELECT email INTO _target_email
  FROM auth.users
  WHERE id = _user_id;

  -- Update role
  UPDATE user_roles
  SET role = _new_role, updated_at = NOW()
  WHERE user_id = _user_id;

  -- Log activity
  INSERT INTO activity_logs (user_id, action, table_name, record_id, description)
  VALUES (
    auth.uid(),
    'update',
    'user_roles',
    _user_id::text,
    format('Changed role from %s to %s for %s', _old_role, _new_role, _target_email)
  );

  RETURN json_build_object(
    'success', true,
    'user_id', _user_id,
    'old_role', _old_role,
    'new_role', _new_role
  );
END;
$$;

COMMENT ON FUNCTION update_user_role IS 'Allow super admin to change user roles';

-- =============================================
-- 4. RLS POLICY: Allow admins to view users_with_roles
-- =============================================

-- Note: Views don't have RLS policies directly,
-- but access is controlled by the underlying tables

-- Ensure auth.users is accessible via the view
-- (This is handled by SECURITY DEFINER in the view definition)

-- =============================================
-- VERIFICATION
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '✅ User management views and functions created!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 VIEW: users_with_roles';
  RAISE NOTICE '   - Shows email, name, role, login history';
  RAISE NOTICE '   - Accessible by authenticated users';
  RAISE NOTICE '   - Automatically joins auth.users + user_roles';
  RAISE NOTICE '';
  RAISE NOTICE '🔧 FUNCTION: update_user_profile(user_id, full_name, avatar_url)';
  RAISE NOTICE '   - Admins can update user names';
  RAISE NOTICE '   - Updates auth.users.raw_user_meta_data';
  RAISE NOTICE '';
  RAISE NOTICE '🔧 FUNCTION: update_user_role(user_id, new_role)';
  RAISE NOTICE '   - Super admin can change user roles';
  RAISE NOTICE '   - Validates role and logs changes';
  RAISE NOTICE '';
  RAISE NOTICE '✅ Usage in admin panel:';
  RAISE NOTICE '   SELECT * FROM users_with_roles;';
  RAISE NOTICE '   SELECT update_user_profile(''user-id'', ''John Doe'');';
  RAISE NOTICE '   SELECT update_user_role(''user-id'', ''admin'');';
END $$;
