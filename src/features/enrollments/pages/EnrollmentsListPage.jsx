import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FileText, CheckCircle, Clock, XCircle } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useEnrollments } from "../hooks/useEnrollments";
import { institutionService } from "@/features/institutions/services/institutionService";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";
import { EnrollmentList } from "../components/enrollment-forms/EnrollmentList";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

/**
 * Página principal de lista de matrículas con componentes compartidos
 */
export default function EnrollmentsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enrollments, loading, fetchByInstitution, deleteEnrollment, activateEnrollment, setPendingEnrollment } = useEnrollments();
  const [institution, setInstitution] = useState(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    if (!user?.institutionId) return;

    const initInstitution = async () => {
      try {
        const response = await institutionService.getById(user.institutionId);
        const data = isSuccessResponse(response) ? extractData(response) : response;
        setInstitution(data);
      } catch (error) {
        console.error("Error al cargar institución:", error);
        setInstitution({ name: "Sistema SIGEI", logoUrl: null, colorInstitution: null });
      }
    };

    fetchByInstitution(user.institutionId);
    initInstitution();
  }, [fetchByInstitution, user?.institutionId]);

  const handleCreate = () => {
    navigate("/secretaria/matriculas/create");
  };

  const handleEdit = (id) => {
    navigate(`/secretaria/matriculas/${id}/edit`);
  };

  const handleView = (id) => {
    navigate(`/secretaria/matriculas/${id}`);
  };

  const handleDelete = async (id) => {
    try {
      const result = await deleteEnrollment(id);
      if (result === true && user?.institutionId) {
        fetchByInstitution(user.institutionId);
      }
    } catch (error) {
      console.error("Error inesperado al eliminar:", error);
    }
  };

  const handleActivate = async (id) => {
    try {
      const result = await activateEnrollment(id);
      if (result === true && user?.institutionId) {
        fetchByInstitution(user.institutionId);
      }
    } catch (error) {
      console.error("Error inesperado al activar:", error);
    }
  };

  const handleSetPending = async (id) => {
    try {
      const result = await setPendingEnrollment(id);
      if (result === true && user?.institutionId) {
        fetchByInstitution(user.institutionId);
      }
    } catch (error) {
      console.error("Error inesperado al cambiar a pendiente:", error);
    }
  };

  const stats = {
    total: enrollments.length,
    active: enrollments.filter(e => e.enrollmentStatus === "ACTIVE").length,
    pending: enrollments.filter(e => e.enrollmentStatus === "PENDING").length,
    inactive: enrollments.filter(e => e.enrollmentStatus === "INACTIVE").length,
  };

  const statCards = [
    { label: "Total", value: stats.total, icon: FileText, color: "blue" },
    { label: "Activas", value: stats.active, icon: CheckCircle, color: "green" },
    { label: "Pendientes", value: stats.pending, icon: Clock, color: "yellow" },
    { label: "Inactivas", value: stats.inactive, icon: XCircle, color: "red" },
  ];

  const colorMap = {
    blue: "bg-blue-50 text-blue-600 bg-blue-100",
    green: "bg-green-50 text-green-600 bg-green-100",
    yellow: "bg-yellow-50 text-yellow-600 bg-yellow-100",
    red: "bg-red-50 text-red-600 bg-red-100",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-900 rounded-lg">
                <FileText className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Matrículas</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {enrollments.length} {enrollments.length === 1 ? 'matrícula' : 'matrículas'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="md"
                icon={Plus}
                onClick={handleCreate}
              >
                Nueva Matrícula
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat) => {
            const colors = colorMap[stat.color].split(" ");
            return (
              <Card key={stat.label} padding="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${colors[2]}`}>
                    <stat.icon className={`w-5 h-5 ${colors[1]}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Lista de matrículas */}
        <EnrollmentList
          enrollments={enrollments}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
          onActivate={handleActivate}
          onSetPending={handleSetPending}
          isLoading={loading}
          institution={institution}
        />
      </div>
    </div>
  );
}
