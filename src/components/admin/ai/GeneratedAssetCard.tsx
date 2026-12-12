import {
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { AiGeneratedAsset } from "@/lib/ai-agent.types";

type Props = {
  asset: AiGeneratedAsset;
  onApplyAssetToSite?: (
    asset: AiGeneratedAsset,
    targetKey: "hero_image_url" | "hero_video_url" | "about_image_url",
  ) => void;
  onRetryAsset?: (asset: AiGeneratedAsset) => void;
};

export function GeneratedAssetCard({ asset, onApplyAssetToSite, onRetryAsset }: Props) {
  const isPending = asset.status === "generating" || asset.status === "client_fallback";
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-border bg-background shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b bg-surface px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          {asset.kind === "video" ? (
            <Film className="size-4 text-accent" />
          ) : (
            <ImageIcon className="size-4 text-accent" />
          )}
          <span>{asset.kind === "video" ? "Video AI" : "Gambar AI"}</span>
          <Badge variant="secondary" className="text-[10px]">
            {asset.model}
          </Badge>
        </div>
        {isPending ? (
          <Badge
            variant="outline"
            className="border-amber-300 bg-amber-50 text-amber-700 text-[10px]"
          >
            <Loader2 className="mr-1 size-3 animate-spin" /> Sedang Merender…
          </Badge>
        ) : asset.status === "failed" ? (
          <Badge variant="destructive" className="text-[10px]">
            Gagal
          </Badge>
        ) : (
          <Badge className="bg-emerald-600 text-[10px] text-white hover:bg-emerald-600">Siap</Badge>
        )}
      </div>

      <div className="p-3.5">
        {isPending ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/30 py-10 text-center">
            <Loader2 className="size-8 animate-spin text-accent" />
            <p className="mt-3 text-sm font-medium text-foreground">
              Sedang membuat {asset.kind === "video" ? "video" : "gambar"} di latar belakang…
            </p>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">
              {asset.error ||
                "Anda tetap bisa mengirim perintah lain (multitasking) sambil menunggu hasil selesai."}
            </p>
          </div>
        ) : asset.status === "failed" ? (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{asset.error || "Gagal membuat aset visual."}</span>
            </div>
            {onRetryAsset && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 border-destructive/40 bg-background text-xs text-foreground"
                onClick={() => onRetryAsset(asset)}
              >
                <RefreshCw className="mr-1.5 size-3" /> Coba Lagi
              </Button>
            )}
          </div>
        ) : asset.kind === "video" ? (
          <div className="overflow-hidden rounded-lg bg-black">
            <video src={asset.publicUrl} controls playsInline className="aspect-video w-full" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border bg-muted/20">
            <img
              src={asset.publicUrl}
              alt={asset.prompt}
              className="max-h-80 w-full object-contain"
            />
          </div>
        )}

        <p className="mt-2.5 text-xs text-muted-foreground">{asset.prompt}</p>

        {asset.status === "ready" && asset.publicUrl && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => {
                void navigator.clipboard.writeText(asset.publicUrl);
                toast.success("URL aset disalin");
              }}
            >
              <Copy className="mr-1.5 size-3" /> Salin URL
            </Button>
            <Button asChild size="sm" variant="outline" className="h-7 text-xs">
              <a href={asset.publicUrl} target="_blank" rel="noreferrer" download>
                <Download className="mr-1.5 size-3" /> Unduh
              </a>
            </Button>
            {onApplyAssetToSite && asset.kind === "image" && (
              <>
                <Button
                  type="button"
                  size="sm"
                  className="h-7 bg-accent text-xs font-semibold text-accent-foreground hover:bg-accent/90"
                  onClick={() => onApplyAssetToSite(asset, "hero_image_url")}
                >
                  <Sparkles className="mr-1.5 size-3" /> Pasang ke Hero
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="h-7 text-xs"
                  onClick={() => onApplyAssetToSite(asset, "about_image_url")}
                >
                  Pasang ke Tentang Kami
                </Button>
              </>
            )}
            {onApplyAssetToSite && asset.kind === "video" && (
              <Button
                type="button"
                size="sm"
                className="h-7 bg-accent text-xs font-semibold text-accent-foreground hover:bg-accent/90"
                onClick={() => onApplyAssetToSite(asset, "hero_video_url")}
              >
                <Sparkles className="mr-1.5 size-3" /> Pasang sebagai Video Hero
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
