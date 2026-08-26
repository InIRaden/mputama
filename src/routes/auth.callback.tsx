import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/callback")({
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const query = new URLSearchParams(window.location.search);
        const code = query.get("code");
        const isInvite = query.get("invite") === "1";
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
        } else {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (!session) throw new Error("Tautan autentikasi tidak valid atau sudah kedaluwarsa.");
        }

        toast.success("Email berhasil diverifikasi.");
        navigate({ to: isInvite ? "/auth/set-password" : "/admin" });
      } catch (error) {
        console.error("Auth callback error:", error);
        toast.error(error instanceof Error ? error.message : "Terjadi kesalahan saat autentikasi");
        navigate({ to: "/auth" });
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-gradient">
      <div className="text-center">
        <Loader2 className="mx-auto size-8 animate-spin text-accent" />
        <p className="mt-4 text-lg text-white">Memproses autentikasi...</p>
      </div>
    </div>
  );
}
