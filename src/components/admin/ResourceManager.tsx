import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, Search as SearchIcon, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { logActivity, slugify, uploadMedia } from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RichTextEditor } from "./RichTextEditor";

const db = supabase as unknown as SupabaseClient;

export type FieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "number"
  | "select"
  | "multiselect"
  | "switch"
  | "tags"
  | "image"
  | "date";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  placeholder?: string;
  description?: string;
  required?: boolean;
  fromTitle?: string;
  colSpan?: 1 | 2;
};

export type Column = {
  name: string;
  label: string;
  render?: (row: Record<string, unknown>) => React.ReactNode;
};

type Props = {
  table: string;
  title: string;
  description?: string;
  columns: Column[];
  fields: Field[];
  orderBy?: { column: string; ascending?: boolean };
  searchKeys?: string[];
  canWrite?: boolean;
  defaults?: Record<string, unknown>;
};

export function ResourceManager({
  table,
  title,
  description,
  columns,
  fields,
  orderBy = { column: "created_at", ascending: false },
  searchKeys = [],
  canWrite = true,
  defaults = {},
}: Props) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const { data, error } = await db
        .from(table)
        .select("*")
        .order(orderBy.column, { ascending: orderBy.ascending ?? false });
      if (error) throw error;
      return (data ?? []) as Record<string, unknown>[];
    },
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      (searchKeys.length ? searchKeys : columns.map((c) => c.name)).some((k) =>
        String(r[k] ?? "")
          .toLowerCase()
          .includes(q),
      ),
    );
  }, [rows, search, searchKeys, columns]);

  const save = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (editing) {
        const { error } = await db
          .from(table)
          .update(payload)
          .eq("id", editing["id"] as string);
        if (error) throw error;
        await logActivity("update", table, editing["id"] as string, title);
      } else {
        const { data, error } = await db.from(table).insert(payload).select("id").single();
        if (error) throw error;
        await logActivity("create", table, data?.id as string, title);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", table] });
      toast.success(editing ? "Data diperbarui" : "Data ditambahkan");
      setOpen(false);
      setEditing(null);
      setForm({});
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from(table).delete().eq("id", id);
      if (error) throw error;
      await logActivity("delete", table, id, title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", table] });
      toast.success("Data dihapus");
      setDeleteId(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const startCreate = () => {
    setEditing(null);
    setForm({ ...defaults });
    setOpen(true);
  };

  const startEdit = (row: Record<string, unknown>) => {
    setEditing(row);
    setForm({ ...row });
    setOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      let value = form[f.name];
      if (f.type === "number") value = value === "" || value == null ? null : Number(value);
      if (f.type === "date")
        value = typeof value === "string" && value.trim() === "" ? null : value;
      if (f.type === "tags" && typeof value === "string") {
        value = value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
      if (f.type === "multiselect" && !Array.isArray(value)) {
        value = [];
      }
      if (f.name === "slug" && !String(value ?? "").trim() && f.fromTitle) {
        value = slugify(String(form[f.fromTitle] ?? ""));
      }
      if (f.type === "richtext" || f.type === "textarea" || f.type === "text") {
        if (value == null && f.required) value = "";
      }
      payload[f.name] = value ?? (f.type === "switch" ? false : null);
    }
    save.mutate(payload);
  };

  const handleUpload = async (fieldName: string, file: File) => {
    setUploading(fieldName);
    try {
      const destinationFolder = table === "media" ? String(form["folder"] || "website") : table;
      const media = await uploadMedia(file, destinationFolder);
      if (table === "media") {
        queryClient.invalidateQueries({ queryKey: ["admin", table] });
        setOpen(false);
        setEditing(null);
        setForm({});
        toast.success("Berkas diunggah ke Media Library");
        return;
      }
      setForm((f) => ({ ...f, [fieldName]: media.public_url }));
      toast.success("Gambar diunggah");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah");
    } finally {
      setUploading(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {canWrite && (
          <Button onClick={startCreate}>
            <Plus className="mr-1.5 size-4" /> Tambah
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-border/70 bg-background shadow-2xs">
        <div className="flex items-center gap-2 border-b bg-muted/20 px-3 py-2.5">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari data…"
            className="h-8 border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
          {search && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 shrink-0"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
            >
              <X className="size-3.5" />
            </Button>
          )}
          <Badge variant="secondary" className="shrink-0">
            {filtered.length} data
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead key={c.name}>{c.label}</TableHead>
                ))}
                {canWrite && <TableHead className="w-24 text-right">Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (canWrite ? 1 : 0)}
                    className="py-12 text-center text-muted-foreground"
                  >
                    Memuat data…
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + (canWrite ? 1 : 0)}
                    className="py-12 text-center text-muted-foreground"
                  >
                    {search ? "Tidak ada data yang cocok dengan pencarian." : "Belum ada data."}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((row) => (
                  <TableRow key={row["id"] as string}>
                    {columns.map((c) => (
                      <TableCell key={c.name} className="max-w-72 truncate">
                        {c.render ? c.render(row) : String(row[c.name] ?? "—")}
                      </TableCell>
                    ))}
                    {canWrite && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => startEdit(row)}
                            aria-label={`Ubah ${title}`}
                            title={`Ubah ${title}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(row["id"] as string)}
                            aria-label={`Hapus ${title}`}
                            title={`Hapus ${title}`}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? `Ubah ${title}` : `Tambah ${title}`}</DialogTitle>
            <DialogDescription>Lengkapi data di bawah lalu simpan.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {fields.map((f) => (
              <div
                key={f.name}
                className={`space-y-2 ${f.colSpan === 2 || f.type === "richtext" || f.type === "textarea" ? "md:col-span-2" : ""}`}
              >
                <Label htmlFor={f.name}>{f.label}</Label>
                {f.type === "textarea" ? (
                  <Textarea
                    id={f.name}
                    value={String(form[f.name] ?? "")}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    placeholder={f.placeholder}
                    required={f.required}
                    rows={4}
                  />
                ) : f.type === "richtext" ? (
                  <RichTextEditor
                    value={String(form[f.name] ?? "")}
                    onChange={(html) => setForm({ ...form, [f.name]: html })}
                  />
                ) : f.type === "select" ? (
                  <Select
                    value={String(form[f.name] ?? "")}
                    onValueChange={(v) => setForm({ ...form, [f.name]: v })}
                  >
                    <SelectTrigger id={f.name}>
                      <SelectValue placeholder="Pilih…" />
                    </SelectTrigger>
                    <SelectContent>
                      {f.options?.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : f.type === "multiselect" ? (
                  <div className="space-y-2">
                    {f.description && (
                      <p className="text-xs text-muted-foreground">{f.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 rounded-md border p-3 min-h-[100px]">
                      {f.options?.map((o) => {
                        const selected = Array.isArray(form[f.name])
                          ? (form[f.name] as string[]).includes(o.value)
                          : false;
                        return (
                          <Button
                            key={o.value}
                            type="button"
                            size="sm"
                            variant={selected ? "default" : "outline"}
                            onClick={() => {
                              const current = Array.isArray(form[f.name])
                                ? (form[f.name] as string[])
                                : [];
                              const updated = selected
                                ? current.filter((v) => v !== o.value)
                                : [...current, o.value];
                              setForm({ ...form, [f.name]: updated });
                            }}
                          >
                            {o.label}
                          </Button>
                        );
                      })}
                    </div>
                    {Array.isArray(form[f.name]) && (form[f.name] as string[]).length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {(form[f.name] as string[]).length} item dipilih
                      </p>
                    )}
                  </div>
                ) : f.type === "switch" ? (
                  <div className="flex h-9 items-center">
                    <Switch
                      id={f.name}
                      checked={Boolean(form[f.name])}
                      onCheckedChange={(v) => setForm({ ...form, [f.name]: v })}
                    />
                  </div>
                ) : f.type === "tags" ? (
                  <Input
                    id={f.name}
                    value={
                      Array.isArray(form[f.name])
                        ? (form[f.name] as string[]).join(", ")
                        : String(form[f.name] ?? "")
                    }
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    placeholder="Pisahkan dengan koma"
                  />
                ) : f.type === "image" ? (
                  <div className="space-y-2">
                    <Input
                      id={f.name}
                      value={String(form[f.name] ?? "")}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      placeholder="URL gambar"
                    />
                    <div className="flex items-center gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        className="h-9"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleUpload(f.name, file);
                        }}
                      />
                      {uploading === f.name && <Loader2 className="size-4 animate-spin" />}
                    </div>
                    {form[f.name] ? (
                      <img
                        src={String(form[f.name])}
                        alt="Pratinjau"
                        className="h-24 w-40 rounded border object-cover"
                      />
                    ) : null}
                  </div>
                ) : (
                  <Input
                    id={f.name}
                    type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                    value={
                      f.type === "date"
                        ? String(form[f.name] ?? "").slice(0, 10)
                        : String(form[f.name] ?? "")
                    }
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    placeholder={f.placeholder}
                    required={f.required}
                  />
                )}
              </div>
            ))}
            <DialogFooter className="md:col-span-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending && <Loader2 className="mr-2 size-4 animate-spin" />} Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data ini?</AlertDialogTitle>
            <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && remove.mutate(deleteId)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Terbit" },
  { value: "archived", label: "Arsip" },
];

export function StatusBadge({ status }: { status: unknown }) {
  const s = String(status ?? "");
  return (
    <Badge variant={s === "published" ? "default" : s === "draft" ? "secondary" : "outline"}>
      {s === "published" ? "Terbit" : s === "draft" ? "Draft" : "Arsip"}
    </Badge>
  );
}
