import { useState } from "react";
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
  value?: string; // existing file URL
  onChange: (url: string) => void;
}

export function DocumentUploader({
  documentType,
  label,
  description,
  required = false,
  accept = ".pdf,.doc,.docx",
  maxSize = 5, // 5MB default
  value,
  onChange,
}: DocumentUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = async (file: File) => {
    try {
      setUploading(true);
      setProgress(0);
      setError(null);

      // Validate file size
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > maxSize) {
        throw new Error(`Ukuran file maksimal ${maxSize}MB. File Anda: ${fileSizeMB.toFixed(2)}MB`);
      }

      // Validate file type
      const fileExt = file.name.split(".").pop()?.toLowerCase();
      const allowedExts = accept.split(",").map((ext) => ext.trim().replace(".", ""));
      if (fileExt && !allowedExts.includes(fileExt)) {
        throw new Error(`Tipe file tidak didukung. Hanya ${allowedExts.join(", ").toUpperCase()}`);
      }

      // Generate unique file path
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(2, 8);
      const sanitizedDocType = documentType.replace(/[^a-z0-9]/gi, "_");
      const filePath = `${sanitizedDocType}_${timestamp}_${randomStr}.${fileExt}`;

      console.log("Uploading to path:", filePath);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      clearInterval(progressInterval);

      if (uploadError) {
        console.error("Upload error:", uploadError);
        throw new Error(uploadError.message || "Gagal upload file");
      }

      console.log("Upload success:", uploadData);

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(filePath);

      console.log("Public URL:", publicUrl);

      setProgress(100);
      setFileName(file.name);
      onChange(publicUrl);

      toast.success(`${file.name} berhasil diupload`);
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage = error instanceof Error ? error.message : "Gagal upload file";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      console.log("File selected:", file.name, file.size, file.type);
      uploadFile(file);
    }
    // Reset input untuk allow upload file yang sama lagi
    e.target.value = "";
  };

  const removeFile = () => {
    setFileName(null);
    setError(null);
    onChange("");
    toast.success("File dihapus");
  };

  const hasFile = value || fileName;

  return (
    <div className="space-y-2">
      <Label htmlFor={documentType} className="flex items-center gap-2">
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        {!hasFile ? (
          <div className="relative">
            <input
              type="file"
              id={documentType}
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
            <label
              htmlFor={documentType}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors ${
                uploading
                  ? "cursor-not-allowed opacity-60 border-muted"
                  : "hover:border-accent hover:bg-accent/5 border-border"
              }`}
            >
              {uploading ? (
                <Loader2 className="size-10 animate-spin text-accent" />
              ) : (
                <Upload className="size-10 text-muted-foreground" />
              )}
              <p className="mt-2 text-sm font-medium">
                {uploading ? "Mengupload..." : "Klik untuk upload file"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {accept.replace(/\./g, "").replace(/,/g, ", ").toUpperCase()} (maks. {maxSize}MB)
              </p>
            </label>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="rounded-md bg-accent/10 p-2 flex-shrink-0">
                <FileText className="size-5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{fileName || "File uploaded"}</p>
                <p className="text-xs text-muted-foreground">Berhasil diupload</p>
              </div>
              <CheckCircle2 className="size-5 text-green-600 flex-shrink-0" />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={removeFile}
              className="ml-2 hover:bg-destructive/10 hover:text-destructive flex-shrink-0"
            >
              <X className="size-4" />
            </Button>
          </div>
        )}

        {uploading && progress > 0 && (
          <div className="space-y-1">
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">
              {progress}% - Sedang mengupload...
            </p>
          </div>
        )}
      </div>

      {hasFile && value && (
        <Button type="button" variant="outline" size="sm" asChild className="w-full">
          <a href={value} target="_blank" rel="noopener noreferrer">
            <FileText className="mr-2 size-4" />
            Lihat File
          </a>
        </Button>
      )}
    </div>
  );
}
