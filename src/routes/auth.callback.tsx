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
        // Get the hash fragment from URL
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const type = hashParams.get("type");

        if (accessToken && refreshToken) {
          // Set the session
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) throw error;

          // Check if this is a new user (signup)
          if (type === "signup") {
            toast.success("Akun berhasil dibuat! Selamat datang.");
          } else {
            toast.success("Berhasil masuk!");
          }

          // Redirect to admin
          navigate({ to: "/admin" });
        } else {
          // No tokens found, might be email confirmation
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session) {
            toast.success("Email terverifikasi! Selamat datang.");
            navigate({ to: "/admin" });
          } else {
            toast.error("Gagal memverifikasi autentikasi");
            navigate({ to: "/auth" });
          }
        }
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
