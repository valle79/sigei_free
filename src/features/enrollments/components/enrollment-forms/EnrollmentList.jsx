import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import { Eye, Edit, Trash2, CheckCircle, Clock } from "lucide-react";
import { ENROLLMENT_STATUS_LABELS } from "../../models/enrollmentModel";
import { ExportEnrollmentDetailButton, ExportEnrollmentsButton } from "../shared/EnrollmentReportButton";
import Badge from "@/shared/components/ui/Badge";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import EmptyState from "@/shared/components/feedback/EmptyState";
import SearchInput from "@/shared/components/form/SearchInput";
import Spinner from "@/shared/components/ui/Spinner";

/**
 * Lista de enrollments con componentes compartidos
 */
export function EnrollmentList({ enrollments, onEdit, onDelete, onView, onActivate, onSetPending, isLoading = false, institution = null }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [classroomFilter, setClassroomFilter] = useState("");
  const [deletingIds, setDeletingIds] = useState(new Set());
  const [activatingIds, setActivatingIds] = useState(new Set());
  const [pendingIds, setPendingIds] = useState(new Set());

  // Filtrar enrollments
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter((enrollment) => {
      // Filtro de búsqueda
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const studentId = enrollment.studentId?.toLowerCase() || "";
        const studentName = enrollment.studentFullName?.toLowerCase() || "";
        const studentDoc = enrollment.studentDocumentNumber?.toLowerCase() || "";
        const enrollmentCode = enrollment.enrollmentCode?.toLowerCase() || "";
        const institutionName = enrollment.institutionName?.toLowerCase() || "";
        
        const matches = studentId.includes(term) || 
                       studentName.includes(term) || 
                       studentDoc.includes(term) ||
                       enrollmentCode.includes(term) ||
                       institutionName.includes(term);
        
        if (!matches) {
          return false;
        }
      }

      // Filtro de estado
      if (statusFilter && enrollment.enrollmentStatus !== statusFilter) {
        return false;
      }

      // Filtro de año
      if (yearFilter && enrollment.academicYear !== yearFilter) {
        return false;
      }

      // Filtro de aula
      if (classroomFilter && enrollment.classroomId !== classroomFilter) {
        return false;
      }

      return true;
    });
  }, [enrollments, searchTerm, statusFilter, yearFilter, classroomFilter]);

  // Obtener años únicos para el filtro
  const uniqueYears = useMemo(() => {
    const years = [...new Set(enrollments.map((e) => e.academicYear))];
    return years.sort((a, b) => b.localeCompare(a));
  }, [enrollments]);

  // Obtener aulas únicas para el filtro
  const uniqueClassrooms = useMemo(() => {
    const classrooms = enrollments
      .filter(e => e.classroomId && e.classroomName)
      .map(e => ({ id: e.classroomId, name: e.classroomName }));
    
    // Eliminar duplicados por ID
    const uniqueMap = new Map();
    classrooms.forEach(c => uniqueMap.set(c.id, c));
    
    return Array.from(uniqueMap.values()).sort((a, b) => 
      a.name.localeCompare(b.name)
    );
  }, [enrollments]);

  const handleDelete = async (id) => {
    setDeletingIds(prev => new Set([...prev, id]));
    try {
      await onDelete(id);
    } finally {
      setDeletingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleActivate = async (id) => {
    setActivatingIds(prev => new Set([...prev, id]));
    try {
      await onActivate(id);
    } finally {
      setActivatingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleSetPending = async (id) => {
    setPendingIds(prev => new Set([...prev, id]));
    try {
      await onSetPending(id);
    } finally {
      setPendingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="text-gray-600 mt-4">Cargando matrículas...</p>
        </div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <EmptyState
        title="No hay matrículas"
        description="Comienza creando una nueva matrícula"
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros con componentes compartidos */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Búsqueda con SearchInput compartido */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Buscar</label>
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Nombre, DNI, código..."
            />
          </div>

          {/* Filtro de estado */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white"
            >
              <option value="">Todos los estados</option>
              {Object.entries(ENROLLMENT_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro de año */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Año Académico</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white"
            >
              <option value="">Todos los años</option>
              {uniqueYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro de aula */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Aula</label>
            <select
              value={classroomFilter}
              onChange={(e) => setClassroomFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white"
            >
              <option value="">Todas las aulas</option>
              {uniqueClassrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Contador de resultados, botón exportar y botón limpiar */}
        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Mostrando {filteredEnrollments.length} de {enrollments.length} matrículas
          </div>
          
          <div className="flex items-center gap-2">
            {/* Botón de exportar solo los datos filtrados */}
            {filteredEnrollments.length > 0 && institution && (
              <ExportEnrollmentsButton
                enrollments={filteredEnrollments}
                institution={institution}
                filters={{
                  searchTerm,
                  statusFilter,
                  yearFilter,
                  classroomFilter
                }}
                className="text-sm"
              />
            )}
            
            {(searchTerm || statusFilter || yearFilter || classroomFilter) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("");
                  setYearFilter("");
                  setClassroomFilter("");
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Tabla de enrollments */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Código
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estudiante
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Institución
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aula
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Turno
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEnrollments.map((enrollment) => (
                <tr key={enrollment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {enrollment.enrollmentCode || enrollment.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      <p className="font-medium">{enrollment.studentFullName || enrollment.studentId}</p>
                      {enrollment.studentDocumentNumber && (
                        <p className="text-xs text-gray-500">DNI: {enrollment.studentDocumentNumber}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>
                      <p className="font-medium">{enrollment.institutionName || enrollment.institutionId}</p>
                      {enrollment.institutionCode && (
                        <p className="text-xs text-gray-500">{enrollment.institutionCode}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>
                      <p className="font-medium">{enrollment.classroomName || enrollment.classroomId}</p>
                      {enrollment.classroomGrade && (
                        <p className="text-xs text-gray-500">Grado: {enrollment.classroomGrade}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {enrollment.shift}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getStatusVariant(enrollment.enrollmentStatus)} size="sm">
                      {ENROLLMENT_STATUS_LABELS[enrollment.enrollmentStatus] || enrollment.enrollmentStatus}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onView(enrollment.id)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Ver detalles"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => onEdit(enrollment.id)}
                        className="text-green-600 hover:text-green-900"
                        title="Editar"
                      >
                        <Edit size={16} />
                      </button>
                      {/* Botón de activar solo para matrículas PENDING */}
                      {enrollment.enrollmentStatus === "PENDING" && (
                        <button
                          onClick={() => handleActivate(enrollment.id)}
                          disabled={activatingIds.has(enrollment.id)}
                          className="text-orange-600 hover:text-orange-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                          title="Activar matrícula"
                        >
                          {activatingIds.has(enrollment.id) ? (
                            <div className="w-4 h-4 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <CheckCircle size={16} />
                          )}
                        </button>
                      )}
                      {/* Botón de cambiar a pendiente solo para matrículas INACTIVE */}
                      {enrollment.enrollmentStatus === "INACTIVE" && (
                        <button
                          onClick={() => handleSetPending(enrollment.id)}
                          disabled={pendingIds.has(enrollment.id)}
                          className="text-yellow-600 hover:text-yellow-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                          title="Cambiar a pendiente"
                        >
                          {pendingIds.has(enrollment.id) ? (
                            <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <Clock size={16} />
                          )}
                        </button>
                      )}
                      <ExportEnrollmentDetailButton
                        enrollment={enrollment}
                        student={enrollment.student}
                        institution={institution}
                        classroom={enrollment.classroom}
                        academicPeriod={enrollment.academicPeriod}
                        iconOnly={true}
                      />
                      {/* Botón de eliminar solo para matrículas que NO sean INACTIVE */}
                      {enrollment.enrollmentStatus !== "INACTIVE" && (
                        <button
                          onClick={() => handleDelete(enrollment.id)}
                          disabled={deletingIds.has(enrollment.id)}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                          title="Eliminar"
                        >
                          {deletingIds.has(enrollment.id) ? (
                            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mensaje cuando no hay resultados filtrados */}
        {filteredEnrollments.length === 0 && (
          <div className="text-center py-8">
            <EmptyState
              title="No se encontraron matrículas"
              description="Intenta con otros filtros"
            />
          </div>
        )}
      </div>
    </div>
  );
}

EnrollmentList.propTypes = {
  enrollments: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onActivate: PropTypes.func.isRequired,
  onSetPending: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  institution: PropTypes.object,
};

/**
 * Mapea el status de enrollment a variante de Badge compartido
 */
function getStatusVariant(status) {
  const variants = {
    ACTIVE: "success",
    INACTIVE: "gray",
    PENDING: "warning",
    CANCELLED: "danger",
  };
  return variants[status] || "gray";
}
