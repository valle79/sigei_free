import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FileText } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useEnrollments } from "../hooks/useEnrollments";
import { institutionService } from "@/features/institutions/services/institutionService";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";
import { EnrollmentList } from "../components/enrollment-forms/EnrollmentList";
import { ExportEnrollmentsButton } from "../components/shared/EnrollmentReportButton";
import Button from "@/shared/components/ui/Button";

/**
 * Página principal de lista de matrículas con componentes compartidos
 */
export default function EnrollmentsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enrollments, loading, fetchAll, fetchByInstitution, deleteEnrollment, activateEnrollment, setPendingEnrollment } = useEnrollments();
  const [institution, setInstitution] = useState(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      if (user?.institutionId) {
        fetchByInstitution(user.institutionId);
        loadInstitution(user.institutionId);
      } else {
        fetchAll();
      }
    }
  }, [fetchAll, fetchByInstitution, user?.institutionId]);

  const loadInstitution = async (institutionId) => {
    try {
      const response = await institutionService.getById(institutionId);
      const data = isSuccessResponse(response) ? extractData(response) : response;
      setInstitution(data);
    } catch (error) {
      console.error("Error al cargar institución:", error);
      setInstitution({ 
        name: "Sistema SIGEI",
        logoUrl: null,
        colorInstitution: null
      });
    }
  };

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
      if (result === true) {
        fetchAll();
      }
    } catch (error) {
      console.error("Error inesperado al eliminar:", error);
    }
  };

  const handleActivate = async (id) => {
    try {
      const result = await activateEnrollment(id);
      if (result === true) {
        fetchAll();
      }
    } catch (error) {
      console.error("Error inesperado al activar:", error);
    }
  };

  const handleSetPending = async (id) => {
    try {
      const result = await setPendingEnrollment(id);
      if (result === true) {
        fetchAll();
      }
    } catch (error) {
      console.error("Error inesperado al cambiar a pendiente:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header minimalista con componentes compartidos */}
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
              {/* Botón de exportar PDF */}
              {enrollments.length > 0 && institution && (
                <ExportEnrollmentsButton
                  enrollments={enrollments}
                  institution={institution}
                  filters={{}}
                  className="text-sm"
                />
              )}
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
