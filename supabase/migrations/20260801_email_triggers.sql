-- =============================================
-- Email Notification Triggers
-- Automatically send email when contact or application submitted
-- =============================================

-- Trigger for contact form submissions
CREATE OR REPLACE FUNCTION notify_contact_submission()
RETURNS TRIGGER AS $$
BEGIN
  -- Call Edge Function via pg_net extension
  PERFORM
    net.http_post(
      url := current_setting('app.settings.supabase_url') || '/functions/v1/send-contact-email',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.supabase_anon_key')
      ),
      body := jsonb_build_object('record', to_jsonb(NEW))
    );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_contact_submitted
  AFTER INSERT ON contacts
  FOR EACH ROW
  EXECUTE FUNCTION notify_contact_submission();

-- Trigger for job application submissions
CREATE OR REPLACE FUNCTION notify_applicant_submission()
RETURNS TRIGGER AS $$
BEGIN
  -- Call Edge Function via pg_net extension
  PERFORM
    net.http_post(
      url := current_setting('app.settings.supabase_url') || '/functions/v1/send-applicant-email',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.supabase_anon_key')
      ),
      body := jsonb_build_object('record', to_jsonb(NEW))
    );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_applicant_submitted
  AFTER INSERT ON applicants
  FOR EACH ROW
  EXECUTE FUNCTION notify_applicant_submission();

-- =============================================
-- SETUP INSTRUCTIONS
-- =============================================

-- Run these commands in Supabase SQL Editor:

-- 1. Set configuration (replace with your actual values)
-- ALTER DATABASE postgres SET app.settings.supabase_url = 'https://syajhwfnxhkcceufdwst.supabase.co';
-- ALTER DATABASE postgres SET app.settings.supabase_anon_key = 'your_anon_key';

-- 2. Deploy Edge Functions:
-- supabase functions deploy send-contact-email
-- supabase functions deploy send-applicant-email

-- 3. Set Edge Function secrets:
-- supabase secrets set RESEND_API_KEY=your_resend_api_key

-- Note: Alternative - use Database Webhooks instead of triggers if pg_net not available
-- Navigate to Database → Webhooks in Supabase Dashboard
