import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  UserPlus,
  Mail,
  Shield,
  Trash2,
  Users,
  Crown,
  UserCog,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: UsersPage,
});

type Role = "super_admin" | "admin" | "editor" | "hr" | "marketing";

interface UserWithRole {
  user_id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: Role;
  created_at: string;
  last_sign_in_at?: string;
  role_assigned_at: string;
}

const ROLES: Record<Role, { label: string; description: string; icon: any; color: string }> = {
  super_admin: {
    label: "Super Admin",
    description: "Akses penuh ke semua fitur",
    icon: Crown,
    color: "text-yellow-600 bg-yellow-50 border-yellow-200",
  },
  admin: {
    label: "Admin",
    description: "Manage konten dan user",
    icon: Shield,
    color: "text-blue-600 bg-blue-50 border-blue-200",
  },
  hr: {
    label: "HR",
    description: "Manage pelamar & rekrutmen",
    icon: Users,
    color: "text-green-600 bg-green-50 border-green-200",
  },
  editor: {
    label: "Editor",
    description: "Manage konten artikel & proyek",
    icon: FileText,
    color: "text-purple-600 bg-purple-50 border-purple-200",
  },
  marketing: {
    label: "Marketing",
    description: "Manage konten marketing",
    icon: UserCog,
    color: "text-orange-600 bg-orange-50 border-orange-200",
  },
};

function UsersPage() {
  const queryClient = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("editor");
  const [invitePassword, setInvitePassword] = useState("");
  
  // Edit user state
  const [editOpen, setEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserWithRole | null>(null);
  const [editFullName, setEditFullName] = useState("");
  const [editRole, setEditRole] = useState<Role>("editor");

  // Fetch users with roles
  const { data: users, isLoading } = useQuery({
    queryKey: ["admin", "users-with-roles"],
    queryFn: async () => {
      // Use the database view to get users with roles
      const { data, error } = await supabase
        .from("users_with_roles")
        .select("*")
        .order("role_assigned_at", { ascending: false });

      if (error) {
        console.error("Error fetching users:", error);
        throw error;
      }

      return data as UserWithRole[];
    },
  });

  // Count by role
  const roleCounts = users?.reduce(
    (acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Invite user mutation
  const inviteMutation = useMutation({
    mutationFn: async ({ email, role, password }: { email: string; role: Role; password: string }) => {
      // 1. Create auth user (requires service role or admin API)
      // For now, we'll create signup instructions for manual process
      
      // Note: In production, you should use Supabase Admin API or Edge Function
      // to create users server-side with service role key
      
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("Failed to create user");

      // 2. Assign role
      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({
          user_id: authData.user.id,
          role,
        });

      if (roleError) throw roleError;

      return { email, role };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      toast.success(`User ${data.email} berhasil diundang sebagai ${ROLES[data.role].label}`);
      setInviteOpen(false);
      setInviteEmail("");
      setInvitePassword("");
      setInviteRole("editor");
    },
    onError: (error) => {
      console.error("Invite error:", error);
      toast.error(error instanceof Error ? error.message : "Gagal invite user");
    },
  });

  // Delete user mutation
  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      // Delete role assignment
      const { error } = await supabase.from("user_roles").delete().eq("user_id", userId);

      if (error) throw error;

      // Note: Deleting from auth.users requires service role
      // In production, use Edge Function or Supabase Admin API
      toast.info("Role removed. User masih bisa login tapi tidak punya akses admin.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      toast.success("User role berhasil dihapus");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Gagal hapus user");
    },
  });

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: async ({
      userId,
      fullName,
      role,
    }: {
      userId: string;
      fullName?: string;
      role?: Role;
    }) => {
      // Update full name if provided
      if (fullName) {
        const { error: nameError } = await supabase.rpc("update_user_profile", {
          _user_id: userId,
          _full_name: fullName,
        });

        if (nameError) throw nameError;
      }

      // Update role if provided and different
      if (role) {
        const { error: roleError } = await supabase.rpc("update_user_role", {
          _user_id: userId,
          _new_role: role,
        });

        if (roleError) throw roleError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users-with-roles"] });
      toast.success("User berhasil diupdate");
      setEditOpen(false);
      setEditingUser(null);
    },
    onError: (error) => {
      console.error("Update error:", error);
      toast.error(error instanceof Error ? error.message : "Gagal update user");
    },
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();

    if (!inviteEmail || !invitePassword) {
      toast.error("Email dan password wajib diisi");
      return;
    }

    if (invitePassword.length < 6) {
      toast.error("Password minimal 6 karakter");
      return;
    }

    inviteMutation.mutate({
      email: inviteEmail,
      role: inviteRole,
      password: invitePassword,
    });
  };

  const handleEdit = (user: UserWithRole) => {
    setEditingUser(user);
    setEditFullName(user.full_name || "");
    setEditRole(user.role);
    setEditOpen(true);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingUser) return;

    updateMutation.mutate({
      userId: editingUser.user_id,
      fullName: editFullName !== editingUser.full_name ? editFullName : undefined,
      role: editRole !== editingUser.role ? editRole : undefined,
    });
  };

  return (
    <div>
      <PageTitle
        title="Pengguna & Peran"
        description="Kelola akses dan peran tim admin website"
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5 mb-6">
        {Object.entries(ROLES).map(([roleKey, roleInfo]) => {
          const Icon = roleInfo.icon;
          const count = roleCounts?.[roleKey] || 0;

          return (
            <Card key={roleKey}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${roleInfo.color}`}>
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-xs text-muted-foreground">{roleInfo.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Role Descriptions */}
      <Alert className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <strong>Catatan:</strong> Hanya user dengan role yang sudah ditentukan yang bisa mengakses
          admin panel. User tanpa role tidak bisa login ke admin.
        </AlertDescription>
      </Alert>

      {/* Actions */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">Daftar Pengguna</h2>
          <p className="text-sm text-muted-foreground">
            {users?.length || 0} user terdaftar dengan akses admin
          </p>
        </div>

        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 size-4" />
              Invite User Baru
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite User Baru</DialogTitle>
              <DialogDescription>
                Buat akun baru untuk karyawan dan assign role sesuai tanggung jawab mereka.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleInvite} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invite-email">
                  Email <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="nama@perusahaan.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Email invite akan dikirim ke alamat ini
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="invite-password">
                  Password Sementara <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="invite-password"
                  type="password"
                  placeholder="Minimal 6 karakter"
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  required
                  minLength={6}
                />
                <p className="text-xs text-muted-foreground">
                  User akan diminta ganti password saat pertama kali login
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="invite-role">
                  Role <span className="text-destructive">*</span>
                </Label>
                <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as Role)}>
                  <SelectTrigger id="invite-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROLES).map(([roleKey, roleInfo]) => (
                      <SelectItem key={roleKey} value={roleKey}>
                        <div className="flex items-center gap-2">
                          <roleInfo.icon className="size-4" />
                          <div>
                            <div className="font-medium">{roleInfo.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {roleInfo.description}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInviteOpen(false)}
                  className="flex-1"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={inviteMutation.isPending}
                  className="flex-1"
                >
                  {inviteMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Mail className="mr-2 size-4" />
                      Invite User
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit User Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>
                Update nama dan role untuk {editingUser?.email}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editingUser?.email || ""}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">Email tidak bisa diubah</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-name">Nama Lengkap</Label>
                <Input
                  id="edit-name"
                  type="text"
                  placeholder="John Doe"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Nama yang ditampilkan di sistem</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select value={editRole} onValueChange={(v) => setEditRole(v as Role)}>
                  <SelectTrigger id="edit-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ROLES).map(([roleKey, roleInfo]) => (
                      <SelectItem key={roleKey} value={roleKey}>
                        <div className="flex items-center gap-2">
                          <roleInfo.icon className="size-4" />
                          <div>
                            <div className="font-medium">{roleInfo.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {roleInfo.description}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditOpen(false)}
                  className="flex-1"
                >
                  Batal
                </Button>
                <Button type="submit" disabled={updateMutation.isPending} className="flex-1">
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-8 animate-spin text-muted-foreground" />
            </div>
          ) : users && users.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama / Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Bergabung</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const roleInfo = ROLES[user.role];
                  const Icon = roleInfo.icon;

                  return (
                    <TableRow key={user.user_id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {user.full_name || user.email.split("@")[0]}
                          </div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={roleInfo.color}>
                          <Icon className="mr-1.5 size-3.5" />
                          {roleInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString("id-ID", {
                          dateStyle: "medium",
                        })}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.last_sign_in_at
                          ? new Date(user.last_sign_in_at).toLocaleDateString("id-ID", {
                              dateStyle: "short",
                            })
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(user)}
                            title="Edit user"
                          >
                            <UserCog className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              if (
                                confirm(
                                  `Hapus role ${roleInfo.label} dari ${user.email}?\n\nUser masih bisa login tapi tidak punya akses admin.`,
                                )
                              ) {
                                deleteMutation.mutate(user.user_id);
                              }
                            }}
                            disabled={deleteMutation.isPending}
                            title="Hapus role"
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              <Users className="mx-auto size-12 text-muted-foreground/50" />
              <p className="mt-3">Belum ada user. Invite user pertama Anda!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Permissions Info */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Hierarki Role</CardTitle>
            <CardDescription>Tingkat akses dari tertinggi ke terendah</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.entries(ROLES).map(([roleKey, roleInfo]) => {
              const Icon = roleInfo.icon;
              return (
                <div key={roleKey} className="flex items-start gap-3">
                  <div className={`p-2 rounded ${roleInfo.color}`}>
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <div className="font-medium">{roleInfo.label}</div>
                    <div className="text-sm text-muted-foreground">{roleInfo.description}</div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Catatan Penting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <strong>Super Admin:</strong>
              <p className="text-muted-foreground">
                Akses penuh, bisa manage semua user dan konten
              </p>
            </div>
            <div>
              <strong>Admin:</strong>
              <p className="text-muted-foreground">Bisa manage konten dan user (kecuali Super Admin)</p>
            </div>
            <div>
              <strong>HR:</strong>
              <p className="text-muted-foreground">Fokus ke recruitment - manage jobs & applicants</p>
            </div>
            <div>
              <strong>Editor:</strong>
              <p className="text-muted-foreground">
                Manage artikel, proyek, dan konten (tidak bisa manage user)
              </p>
            </div>
            <div>
              <strong>Marketing:</strong>
              <p className="text-muted-foreground">Manage konten marketing, testimonial, partner</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
