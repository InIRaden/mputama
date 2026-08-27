-- Pastikan formulir publik dapat membuat pesan baru dan staf dapat membacanya.
BEGIN;

ALTER TABLE public.contacts
  ALTER COLUMN status SET DEFAULT 'new';

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT ON public.contacts TO anon;
GRANT SELECT, INSERT, UPDATE ON public.contacts TO authenticated;

DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contacts;
DROP POLICY IF EXISTS "Anyone can submit contact form" ON public.contacts;
DROP POLICY IF EXISTS "contacts public insert" ON public.contacts;
DROP POLICY IF EXISTS "contacts auth insert" ON public.contacts;
DROP POLICY IF EXISTS "Visitors can submit new contacts" ON public.contacts;

CREATE POLICY "Visitors can submit new contacts"
  ON public.contacts FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND handled_by IS NULL
    AND internal_note IS NULL
  );

DROP POLICY IF EXISTS "Staff can view contacts" ON public.contacts;
DROP POLICY IF EXISTS "Admin can view all contacts" ON public.contacts;
DROP POLICY IF EXISTS "contacts staff read" ON public.contacts;

CREATE POLICY "contacts staff read"
  ON public.contacts FOR SELECT
  TO authenticated
  USING (public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "Staff can update contacts" ON public.contacts;
DROP POLICY IF EXISTS "Admin can update contacts" ON public.contacts;
DROP POLICY IF EXISTS "contacts staff update" ON public.contacts;

CREATE POLICY "contacts staff update"
  ON public.contacts FOR UPDATE
  TO authenticated
  USING (public.is_staff(auth.uid()))
  WITH CHECK (public.is_staff(auth.uid()));

COMMIT;

NOTIFY pgrst, 'reload schema';
