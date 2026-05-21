import { useState, useEffect } from "react";
import { Shield, RefreshCw, Users, UserCheck, GraduationCap, BookOpen, UserCog, Brain, Home, Building2 } from "lucide-react";
import { Button, Card, Badge } from "@/shared/components/ui";
import { LoadingScreen } from "@/shared/components/feedback";
import { userService } from "@/features/users/services/userService";
import { parseUserFromApi } from "@/features/users/models/userModel";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";
import { ROLE_LABELS } from "@/core/utils/constants";

const ROLE_CONFIG = [
  { role: "ADMINISTRADOR", icon: Shield, color: "bg-purple-100 text-purple-600", badge: "primary", description: "Gestión global del sistema" },
  { role: "DIRECTOR", icon: Building2, color: "bg-blue-100 text-blue-600", badge: "primary", description: "Dirección de institución educativa" },
  { role: "SUBDIRECTOR", icon: UserCheck, color: "bg-indigo-100 text-indigo-600", badge: "info", description: "Subdirección de institución" },
  { role: "SECRETARIA", icon: UserCog, color: "bg-green-100 text-green-600", badge: "success", description: "Gestión administrativa y matrículas" },
  { role: "DOCENTE", icon: BookOpen, color: "bg-yellow-100 text-yellow-700", badge: "warning", description: "Enseñanza y evaluación de estudiantes" },
  { role: "AUXILIAR", icon: Users, color: "bg-gray-100 text-gray-600", badge: "gray", description: "Apoyo y asistencia institucional" },
  { role: "PSICOLOGO", icon: Brain, color: "bg-red-100 text-red-600", badge: "danger", description: "Evaluaciones psicológicas" },
  { role: "PADRE", icon: Home, color: "bg-orange-100 text-orange-600", badge: "gray", description: "Padre de estudiante" },
  { role: "MADRE", icon: Home, color: "bg-pink-100 text-pink-600", badge: "gray", description: "Madre de estudiante" },
  { role: "TUTOR", icon: Home, color: "bg-teal-100 text-teal-600", badge: "gray", description: "Tutor legal de estudiante" },
  { role: "APODERADO", icon: Home, color: "bg-cyan-100 text-cyan-600", badge: "gray", description: "Apoderado de estudiante" },
];

export default function RolesPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchUsers() {
    setLoading(true);
    try {
      const res = await userService.getAll();
      const data = isSuccessResponse(res) ? extractData(res) : res;
      setUsers(Array.isArray(data) ? data.map(parseUserFromApi) : []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const countByRole = users.reduce((acc, u) => {
    const r = u.role || "SIN_ROL";
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});

  const totalUsers = users.length;

  if (loading && users.length === 0) return <LoadingScreen />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-100 rounded-xl">
            <Shield className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Roles del Sistema</h1>
            <p className="text-sm text-gray-500">Distribución de usuarios por rol</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchUsers} loading={loading}>
          Actualizar
        </Button>
      </div>

      {/* Resumen general */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card padding="p-4">
          <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
          <p className="text-sm text-gray-500 mt-0.5">Total de usuarios</p>
        </Card>
        <Card padding="p-4">
          <p className="text-2xl font-bold text-primary-600">{countByRole["DIRECTOR"] || 0}</p>
          <p className="text-sm text-gray-500 mt-0.5">Directores</p>
        </Card>
        <Card padding="p-4">
          <p className="text-2xl font-bold text-yellow-600">{countByRole["DOCENTE"] || 0}</p>
          <p className="text-sm text-gray-500 mt-0.5">Docentes</p>
        </Card>
        <Card padding="p-4">
          <p className="text-2xl font-bold text-green-600">
            {(countByRole["PADRE"] || 0) + (countByRole["MADRE"] || 0) + (countByRole["TUTOR"] || 0) + (countByRole["APODERADO"] || 0)}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">Apoderados</p>
        </Card>
      </div>

      {/* Tabla de roles */}
      <Card padding="p-0">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Detalle por Rol</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {ROLE_CONFIG.map(({ role, icon: Icon, color, badge, description }) => {
            const count = countByRole[role] || 0;
            return (
              <div key={role} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className={`p-2.5 rounded-xl shrink-0 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-800 text-sm">{ROLE_LABELS[role] || role}</p>
                    <Badge variant={badge} size="xs">{role}</Badge>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{description}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-bold text-gray-900">{count}</p>
                  <p className="text-[11px] text-gray-400">{count === 1 ? "usuario" : "usuarios"}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
