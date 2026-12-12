import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Upload, FileText, X, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface DocumentUploaderProps {
  documentType: string;
  label: string;
  description?: string;
  required?: boolean;
  accept?: string;
  maxSize?: number; // in MB
  value?: string; // stored path
  onChange: (path: string) => void;
}

export function DocumentUploader({
  documentType,
  label,
  description,
  required = false,
  accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp",
  maxSize = 10,
  value,
  onChange,
}: DocumentUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setFileName(null);
      setError(null);
    }
  }, [value]);

  const uploadFile = async (file: File) => {
    try {
      setUploading(true);
      setProgress(10);
      setError(null);

      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > maxSize) {
        throw new Error(`Ukuran file maksimal ${maxSize}MB. File Anda: ${fileSizeMB.toFixed(2)}MB`);
      }

      const fileExt = file.name.split(".").pop()?.toLowerCase() ?? "";
      const allowedExts = accept
        .split(",")
        .map((ext) => ext.trim().replace(/^\./, "").toLowerCase())
        .filter(Boolean);
      if (!fileExt || !allowedExts.includes(fileExt)) {
        throw new Error(
          `Tipe file tidak didukung. Gunakan: ${allowedExts.join(", ").toUpperCase()}`,
        );
      }

      const sanitizedDocType = documentType.replace(/[^a-z0-9]/gi, "_");
      const filePath = `applications/${crypto.randomUUID()}/${sanitizedDocType}.${fileExt}`;

      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 12, 88));
      }, 180);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file, {
          contentType: file.type || undefined,
          cacheControl: "3600",
          upsert: false,
        });

      clearInterval(progressInterval);

      if (uploadError) {
        console.error("Document upload error:", uploadError);
        throw new Error(uploadError.message || "Gagal mengunggah berkas ke server");
      }

      setProgress(100);
      setFileName(file.name);
      onChange(uploadData.path);
      toast.success(`${file.name} berhasil diunggah`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Gagal mengunggah file";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 900);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
    e.target.value = "";
  };

  const removeFile = () => {
    setFileName(null);
    setError(null);
    onChange("");
    toast.success("Berkas dihapus");
  };

  const hasFile = Boolean(value);
  const inputId = `doc-upload-${documentType}`;

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="flex items-center gap-1.5 text-sm font-medium">
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}

      {error && (
        <Alert variant="destructive" className="py-2.5">
          <AlertCircle className="size-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        {!hasFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file && !uploading) void uploadFile(file);
            }}
          >
            <input
              type="file"
              id={inputId}
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
            <label
              htmlFor={inputId}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-all ${
                uploading
                  ? "cursor-not-allowed border-muted opacity-60"
                  : dragging
                    ? "border-accent bg-accent/10"
                    : "border-border hover:border-accent hover:bg-accent/5"
              }`}
            >
              {uploading ? (
                <Loader2 className="size-8 animate-spin text-accent" />
              ) : (
                <Upload className="size-8 text-muted-foreground" />
              )}
              <p className="mt-2 text-sm font-medium text-foreground">
                {uploading ? "Mengunggah berkas…" : "Klik atau seret file ke sini"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()} · Maks. {maxSize}MB
              </p>
            </label>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-600/15 text-emerald-700">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {fileName || value?.split("/").pop() || "Berkas terunggah"}
                </p>
                <p className="text-xs text-emerald-700">Siap dikirim bersama lamaran</p>
              </div>
              <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={removeFile}
              aria-label={`Hapus ${label}`}
              className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <X className="size-4" />
            </Button>
          </div>
        )}

        {uploading && progress > 0 && (
          <div className="space-y-1">
            <Progress value={progress} className="h-1.5" />
            <p className="text-center text-[11px] text-muted-foreground">{progress}% mengunggah…</p>
          </div>
        )}
      </div>
    </div>
  );
}
