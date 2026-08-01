# Setup Supabase Authentication

Dokumen ini menjelaskan cara mengkonfigurasi Auth providers di Supabase untuk MPU Tama project.

## 1. Email Authentication (Magic Link & Password)

### Langkah-langkah:

1. Buka Supabase Dashboard: https://supabase.com/dashboard
2. Pilih project: `syajhwfnxhkcceufdwst`
3. Navigate ke **Authentication** → **Providers**
4. **Email provider** sudah aktif secara default

### Konfigurasi Email:

- Enable Email confirmations: **ON**
- Enable Email change confirmations: **ON**
- Secure email change: **ON**

### Email Templates:

Customize email templates di **Authentication** → **Email Templates**:

- Confirm signup
- Invite user
- Magic link
- Change email address
- Reset password

## 2. Phone Authentication (SMS OTP)

### Langkah-langkah:

1. Navigate ke **Authentication** → **Providers**
2. Enable **Phone** provider
3. Pilih SMS provider (recommended: **Twilio** atau **MessageBird**)

### Setup dengan Twilio:

1. Buat akun di https://www.twilio.com/
2. Dapatkan credentials:
   - Account SID
   - Auth Token
   - Twilio Phone Number
3. Input credentials di Supabase Phone Provider settings
4. Test dengan nomor telepon Indonesia (+62)

### Konfigurasi:

```
Phone Provider: Twilio
Account SID: [Your Twilio Account SID]
Auth Token: [Your Twilio Auth Token]
Sender Phone Number: [Your Twilio Phone Number]
```

## 3. Google OAuth

### Langkah-langkah:

#### A. Setup Google Cloud Console

1. Buka https://console.cloud.google.com/
2. Buat project baru atau pilih existing project
3. Enable **Google+ API**
4. Navigate ke **APIs & Services** → **Credentials**
5. Click **Create Credentials** → **OAuth 2.0 Client IDs**

#### B. Configure OAuth Consent Screen

1. User Type: **External**
2. App name: **MPU Tama**
3. User support email: **info@mputama.com**
4. Developer contact: **info@mputama.com**
5. Scopes: `email`, `profile`, `openid`

#### C. Create OAuth Client ID

1. Application type: **Web application**
2. Name: **MPU Tama Web**
3. Authorized JavaScript origins:
   ```
   https://mputama.com
   http://localhost:5173
   ```
4. Authorized redirect URIs:
   ```
   https://syajhwfnxhkcceufdwst.supabase.co/auth/v1/callback
   http://localhost:5173/auth/callback
   ```
5. Copy **Client ID** dan **Client Secret**

#### D. Enable di Supabase

1. Navigate ke **Authentication** → **Providers**
2. Enable **Google** provider
3. Input credentials:
   ```
   Client ID: [Your Google Client ID]
   Client Secret: [Your Google Client Secret]
   ```
4. Authorized Client IDs: (kosongkan atau tambahkan mobile client IDs jika ada)

## 4. Additional OAuth Providers (Optional)

### Facebook Login:

1. Create Facebook App: https://developers.facebook.com/
2. Enable Facebook Login product
3. Add redirect URI: `https://syajhwfnxhkcceufdwst.supabase.co/auth/v1/callback`
4. Copy App ID & App Secret ke Supabase

### Apple Sign In:

1. Apple Developer Account required
2. Create Service ID
3. Configure Sign in with Apple
4. Add Supabase callback URL

### Microsoft / Azure AD:

1. Azure Portal: https://portal.azure.com/
2. Register application
3. Configure redirect URIs
4. Copy credentials to Supabase

## 5. Site URL Configuration

Navigate ke **Authentication** → **URL Configuration**:

```
Site URL: https://mputama.com
Redirect URLs (additional):
  - http://localhost:5173/**
  - https://mputama.vercel.app/**
```

## 6. Email Rate Limits

Untuk production, configure rate limits:

- **Authentication** → **Rate Limits**
- Recommended:
  - Email signups: 50 per hour
  - Password resets: 10 per hour
  - SMS OTP: 20 per hour

## 7. Security Settings

### Password Requirements:

- Minimum password length: **8 characters**
- Enable hibp: **ON** (check against breached passwords)

### Session Settings:

- JWT expiry: **3600 seconds** (1 hour)
- Refresh token expiry: **2592000 seconds** (30 days)

## 8. Hooks (Optional)

Setup custom hooks untuk custom logic:

- **Send Email Hook**: Custom email sending via external service
- **Send SMS Hook**: Custom SMS sending
- **Password Verification Hook**: Custom password validation

## 9. Testing Authentication

Setelah setup, test dengan:

```typescript
// Email signup
const { data, error } = await supabase.auth.signUp({
  email: "test@example.com",
  password: "securepassword123",
  options: {
    data: {
      full_name: "Test User",
    },
  },
});

// Phone OTP
const { data, error } = await supabase.auth.signInWithOtp({
  phone: "+6281234567890",
});

// Google OAuth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: "google",
  options: {
    redirectTo: "http://localhost:5173/auth/callback",
  },
});
```

## 10. Create First Super Admin

Setelah database schema di-run, create super admin user:

```sql
-- 1. Signup user via Supabase Auth UI atau programmatically
-- 2. Setelah user created, run SQL berikut:

-- Get user ID dari auth.users
SELECT id, email FROM auth.users ORDER BY created_at DESC LIMIT 5;

-- Insert super_admin role (ganti USER_ID_HERE)
INSERT INTO user_roles (user_id, role)
VALUES ('USER_ID_HERE', 'super_admin');

-- Verify
SELECT
  u.email,
  p.full_name,
  ur.role
FROM auth.users u
JOIN profiles p ON p.id = u.id
LEFT JOIN user_roles ur ON ur.user_id = u.id
WHERE u.id = 'USER_ID_HERE';
```

## 11. Environment Variables Check

Pastikan `.env` sudah berisi:

```env
VITE_SUPABASE_URL=https://syajhwfnxhkcceufdwst.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_V9kVXrG6rjqK0lQ5MG8kew_wQSfRIJi
```

## Troubleshooting

### Email tidak terkirim:

- Check spam folder
- Verify email templates
- Check SMTP settings di Supabase

### Google OAuth gagal:

- Verify redirect URIs match exactly
- Check OAuth consent screen status
- Ensure Google+ API enabled

### Phone OTP tidak terkirim:

- Verify Twilio credentials
- Check Twilio balance
- Verify phone number format (+62 for Indonesia)

### RLS Policy errors:

- Verify user memiliki role yang tepat
- Check RLS policies di SQL editor
- Use `auth.uid()` untuk debugging

## Next Steps

Setelah auth dikonfigurasi:

1. ✅ Test signup/login dengan semua providers
2. ✅ Create super admin user
3. ✅ Build admin dashboard
4. ✅ Implement role-based access control
5. ✅ Setup email notifications untuk contact form
