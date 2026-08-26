import { ImageOff } from "lucide-react";
import { safePublicUrl } from "@/lib/safe-url";

type ContentImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  placeholderClassName?: string;
  width?: number;
  height?: number;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function ContentImage({
  src,
  alt,
  className,
  placeholderClassName,
  width = 1280,
  height = 800,
  loading = "lazy",
  fetchPriority = "auto",
}: ContentImageProps) {
  const safeSrc = safePublicUrl(src);
  if (!safeSrc) {
    return (
      <div
        className={
          placeholderClassName ??
          "grid size-full place-items-center bg-gradient-to-br from-primary/10 to-accent/10 text-muted-foreground"
        }
        role="img"
        aria-label={`${alt} — gambar belum tersedia`}
      >
        <div className="flex flex-col items-center gap-2 text-xs">
          <ImageOff className="size-7" aria-hidden="true" />
          <span>Gambar belum tersedia</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      className={className}
    />
  );
}
