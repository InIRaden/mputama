-- =============================================
-- MPU AI Agent Studio: Storage + Multi-Provider Config + Chat History + Rollback Snapshots
-- =============================================

-- 1. Expand media storage bucket so authenticated content staff can upload
--    images, videos, PDFs, documents, spreadsheets, and AI-generated assets.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  52428800,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = NULL;

-- 2. Admin-only AI provider configuration (NEVER readable by anon/public)
CREATE TABLE IF NOT EXISTS public.ai_provider_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider TEXT NOT NULL UNIQUE CHECK (provider IN ('gemini', 'openai', 'openrouter', 'custom')),
  display_name TEXT NOT NULL DEFAULT '',
  api_key TEXT NOT NULL DEFAULT '',
  base_url TEXT NOT NULL DEFAULT '',
  default_model TEXT NOT NULL DEFAULT '',
  image_model TEXT NOT NULL DEFAULT '',
  video_model TEXT NOT NULL DEFAULT '',
  is_default BOOLEAN NOT NULL DEFAULT false,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_provider_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_provider_configs admin select" ON public.ai_provider_configs;
DROP POLICY IF EXISTS "ai_provider_configs admin insert" ON public.ai_provider_configs;
DROP POLICY IF EXISTS "ai_provider_configs admin update" ON public.ai_provider_configs;
DROP POLICY IF EXISTS "ai_provider_configs admin delete" ON public.ai_provider_configs;

CREATE POLICY "ai_provider_configs admin select"
  ON public.ai_provider_configs FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "ai_provider_configs admin insert"
  ON public.ai_provider_configs FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "ai_provider_configs admin update"
  ON public.ai_provider_configs FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "ai_provider_configs admin delete"
  ON public.ai_provider_configs FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- 3. Persistent AI chat sessions
CREATE TABLE IF NOT EXISTS public.ai_chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Percakapan Baru',
  provider TEXT NOT NULL DEFAULT 'gemini',
  model TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_sessions_user_updated
  ON public.ai_chat_sessions(user_id, updated_at DESC);

ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_chat_sessions owner select" ON public.ai_chat_sessions;
DROP POLICY IF EXISTS "ai_chat_sessions owner insert" ON public.ai_chat_sessions;
DROP POLICY IF EXISTS "ai_chat_sessions owner update" ON public.ai_chat_sessions;
DROP POLICY IF EXISTS "ai_chat_sessions owner delete" ON public.ai_chat_sessions;

CREATE POLICY "ai_chat_sessions owner select"
  ON public.ai_chat_sessions FOR SELECT TO authenticated
  USING (public.can_manage_content(auth.uid()) AND (user_id = auth.uid() OR public.is_admin(auth.uid())));

CREATE POLICY "ai_chat_sessions owner insert"
  ON public.ai_chat_sessions FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_content(auth.uid()) AND user_id = auth.uid());

CREATE POLICY "ai_chat_sessions owner update"
  ON public.ai_chat_sessions FOR UPDATE TO authenticated
  USING (public.can_manage_content(auth.uid()) AND (user_id = auth.uid() OR public.is_admin(auth.uid())))
  WITH CHECK (public.can_manage_content(auth.uid()) AND (user_id = auth.uid() OR public.is_admin(auth.uid())));

CREATE POLICY "ai_chat_sessions owner delete"
  ON public.ai_chat_sessions FOR DELETE TO authenticated
  USING (public.can_manage_content(auth.uid()) AND (user_id = auth.uid() OR public.is_admin(auth.uid())));

-- 4. Persistent AI chat messages
CREATE TABLE IF NOT EXISTS public.ai_chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.ai_chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL DEFAULT '',
  provider TEXT,
  model TEXT,
  attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
  change_plan JSONB,
  generated_assets JSONB NOT NULL DEFAULT '[]'::jsonb,
  snapshot_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_session_created
  ON public.ai_chat_messages(session_id, created_at ASC);

ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_chat_messages access" ON public.ai_chat_messages;

CREATE POLICY "ai_chat_messages access"
  ON public.ai_chat_messages FOR ALL TO authenticated
  USING (
    public.can_manage_content(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.ai_chat_sessions s
      WHERE s.id = session_id
        AND (s.user_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  )
  WITH CHECK (
    public.can_manage_content(auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.ai_chat_sessions s
      WHERE s.id = session_id
        AND (s.user_id = auth.uid() OR public.is_admin(auth.uid()))
    )
  );

-- 5. Rollback snapshots for every applied AI change plan
CREATE TABLE IF NOT EXISTS public.ai_change_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.ai_chat_sessions(id) ON DELETE SET NULL,
  message_id UUID REFERENCES public.ai_chat_messages(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  summary TEXT NOT NULL DEFAULT '',
  operations JSONB NOT NULL DEFAULT '[]'::jsonb,
  rollback_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'rolled_back')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  rolled_back_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_ai_change_snapshots_created
  ON public.ai_change_snapshots(created_at DESC);

ALTER TABLE public.ai_change_snapshots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_change_snapshots staff all" ON public.ai_change_snapshots;

CREATE POLICY "ai_change_snapshots staff all"
  ON public.ai_change_snapshots FOR ALL TO authenticated
  USING (public.can_manage_content(auth.uid()))
  WITH CHECK (public.can_manage_content(auth.uid()));
