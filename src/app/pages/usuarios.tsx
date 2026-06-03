/**
 * Página de Gestión de Usuarios (Solo ADMIN)
 */

import { useEffect, useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { apiService } from '../services/api.service';
import { User, UserRole } from '../types';
import { toast } from 'sonner';

interface NewUserForm {
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
}

function decodeTokenPayload(token: string) {
  try {
    const base64Url = token.split('.')[1];
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => '%' + ('00' + char.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function UsuariosPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState<NewUserForm>({
    full_name: '',
    email: '',
    password: '',
    role: 'user',
  });

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const usersResult = await apiService.getUsers();
      setUsers(usersResult);
    } catch (error) {
      toast.error('No se pudieron cargar los usuarios.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const normalized = searchQuery.trim().toLowerCase();
        return (
          user.full_name.toLowerCase().includes(normalized) ||
          user.email.toLowerCase().includes(normalized) ||
          user.role.toLowerCase().includes(normalized)
        );
      }),
    [searchQuery, users]
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setNewUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newUser.full_name.trim() || !newUser.email.trim() || !newUser.password.trim()) {
      toast.error('Complete todos los campos del usuario.');
      return;
    }

    if (newUser.password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    setIsSaving(true);

    try {
      const tokens = await apiService.registerUser({
        email: newUser.email,
        full_name: newUser.full_name,
        password: newUser.password,
      });

      const decoded = decodeTokenPayload(tokens.access_token);
      if (decoded?.sub && newUser.role === 'admin') {
        await apiService.updateUser(Number(decoded.sub), { role: 'admin' });
      }

      toast.success('Usuario registrado correctamente.');
      setNewUser({ full_name: '', email: '', password: '', role: 'user' });
      setIsDialogOpen(false);
      await loadUsers();
    } catch (error) {
      toast.error('No se pudo registrar el usuario.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Gestión de Usuarios</h1>
        <p className="text-sm text-slate-600">Administra los usuarios del sistema</p>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <Input
              icon={<Search className="w-4 h-4" />}
              iconPosition="left"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar usuarios..."
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button icon={<Plus />} className="whitespace-nowrap">
                Registrar usuario
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Registrar usuario</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <Input
                  label="Nombre completo"
                  name="full_name"
                  value={newUser.full_name}
                  onChange={handleInputChange}
                  placeholder="Ej. Ana Pérez"
                />
                <Input
                  label="Correo electrónico"
                  name="email"
                  type="email"
                  value={newUser.email}
                  onChange={handleInputChange}
                  placeholder="Ej. ana@empresa.com"
                />
                <Input
                  label="Contraseña"
                  name="password"
                  type="password"
                  value={newUser.password}
                  onChange={handleInputChange}
                  placeholder="Mínimo 8 caracteres"
                />
                <div>
                  <Label htmlFor="role-select">Rol</Label>
                  <select
                    id="role-select"
                    name="role"
                    value={newUser.role}
                    onChange={handleInputChange}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value="user">USER</option>
                    <option value="admin">ADMIN</option>
                  </select>
                </div>
                <DialogFooter>
                  <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? 'Guardando...' : 'Registrar usuario'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </Card>

      <Card className="p-6">
        {isLoading ? (
          <div className="text-center text-slate-600">Cargando usuarios...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center text-slate-600">No se encontraron usuarios.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">Activo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{user.id}</td>
                    <td className="px-4 py-3 text-slate-900">{user.full_name || user.username || 'Sin nombre'}</td>
                    <td className="px-4 py-3 text-slate-600">{user.email}</td>
                    <td className="px-4 py-3 text-slate-600">{user.role?.toUpperCase() ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{user.is_active ? 'Sí' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
