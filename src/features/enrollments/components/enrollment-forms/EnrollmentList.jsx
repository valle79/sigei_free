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
import PaginatedTable from "@/shared/components/ui/PaginatedTable";
import { alertConfirmAction } from "@/shared/components/feedback";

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
        
        if (!matches) return false;
      }

      if (statusFilter && enrollment.enrollmentStatus !== statusFilter) return false;
      if (yearFilter && enrollment.academicYear !== yearFilter) return false;
      if (classroomFilter && enrollment.classroomId !== classroomFilter) return false;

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
    const uniqueMap = new Map();
    classrooms.forEach(c => uniqueMap.set(c.id, c));
    return Array.from(uniqueMap.values()).sort((a, b) => a.name.localeCompare(b.name));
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

  const showActivateConfirm = async (id) => {
    const result = await alertConfirmAction({
      title: "Activar matrícula",
      message: "¿Estás seguro de activar esta matrícula?",
      confirmText: "Activar",
      cancelText: "Cancelar",
      icon: "warning",
      confirmColor: "amber",
    });
    if (result.isConfirmed) {
      await handleActivate(id);
    }
  };

  const showSetPendingConfirm = async (id) => {
    const result = await alertConfirmAction({
      title: "Cambiar a pendiente",
      message: "¿Estás seguro de cambiar esta matrícula a pendiente?",
      confirmText: "Cambiar",
      cancelText: "Cancelar",
      icon: "warning",
      confirmColor: "amber",
    });
    if (result.isConfirmed) {
      await handleSetPending(id);
    }
  };

  const columns = [
    {
      key: "code",
      label: "Código",
      render: (row) => (
        <span className="font-medium text-gray-900">{row.enrollmentCode || row.id}</span>
      ),
    },
    {
      key: "student",
      label: "Estudiante",
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.studentFullName || row.studentId}</p>
          {row.studentDocumentNumber && (
            <p className="text-xs text-gray-500">DNI: {row.studentDocumentNumber}</p>
          )}
        </div>
      ),
    },
    {
      key: "institution",
      label: "Institución",
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.institutionName || row.institutionId}</p>
          {row.institutionCode && (
            <p className="text-xs text-gray-500">{row.institutionCode}</p>
          )}
        </div>
      ),
    },
    {
      key: "classroom",
      label: "Aula",
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.classroomName || row.classroomId}</p>
          {row.classroomGrade && (
            <p className="text-xs text-gray-500">Grado: {row.classroomGrade}</p>
          )}
        </div>
      ),
    },
    { key: "shift", label: "Turno" },
    {
      key: "status",
      label: "Estado",
      render: (row) => (
        <Badge variant={getStatusVariant(row.enrollmentStatus)} size="sm">
          {ENROLLMENT_STATUS_LABELS[row.enrollmentStatus] || row.enrollmentStatus}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Acciones",
      width: "1%",
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button onClick={() => onView(row.id)} className="p-1.5 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-colors" title="Ver detalles">
            <Eye size={16} />
          </button>
          <button onClick={() => onEdit(row.id)} className="p-1.5 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg transition-colors" title="Editar">
            <Edit size={16} />
          </button>
          {row.enrollmentStatus === "PENDING" && (
            <button
              onClick={() => showActivateConfirm(row.id)}
              disabled={activatingIds.has(row.id)}
              className="p-1.5 text-orange-600 hover:text-orange-900 hover:bg-orange-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Activar matrícula"
            >
              {activatingIds.has(row.id) ? (
                <div className="w-4 h-4 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <CheckCircle size={16} />
              )}
            </button>
          )}
          {row.enrollmentStatus === "INACTIVE" && (
            <button
              onClick={() => showSetPendingConfirm(row.id)}
              disabled={pendingIds.has(row.id)}
              className="p-1.5 text-yellow-600 hover:text-yellow-900 hover:bg-yellow-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Cambiar a pendiente"
            >
              {pendingIds.has(row.id) ? (
                <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Clock size={16} />
              )}
            </button>
          )}
          <ExportEnrollmentDetailButton
            enrollment={row}
            student={row.student}
            institution={institution}
            classroom={row.classroom}
            academicPeriod={row.academicPeriod}
            iconOnly={true}
          />
          {row.enrollmentStatus !== "INACTIVE" && (
            <button
              onClick={() => handleDelete(row.id)}
              disabled={deletingIds.has(row.id)}
              className="p-1.5 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Eliminar"
            >
              {deletingIds.has(row.id) ? (
                <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Trash2 size={16} />
              )}
            </button>
          )}
        </div>
      ),
    },
  ];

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
      {/* Filtros */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Buscar</label>
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Nombre, DNI, código..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
            >
              <option value="">Todos los estados</option>
              {Object.entries(ENROLLMENT_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Año Académico</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
            >
              <option value="">Todos los años</option>
              {uniqueYears.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Aula</label>
            <select
              value={classroomFilter}
              onChange={(e) => setClassroomFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
            >
              <option value="">Todas las aulas</option>
              {uniqueClassrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>{classroom.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Mostrando {filteredEnrollments.length} de {enrollments.length} matrículas
          </div>
          <div className="flex items-center gap-2">
            {filteredEnrollments.length > 0 && institution && (
              <ExportEnrollmentsButton
                enrollments={filteredEnrollments}
                institution={institution}
                filters={{ searchTerm, statusFilter, yearFilter, classroomFilter }}
                className="text-sm"
              />
            )}
            {(searchTerm || statusFilter || yearFilter || classroomFilter) && (
              <Button variant="ghost" size="sm" onClick={() => {
                setSearchTerm("");
                setStatusFilter("");
                setYearFilter("");
                setClassroomFilter("");
              }}>
                Limpiar filtros
              </Button>
            )}
          </div>
        </div>
      </Card>

      <PaginatedTable
        columns={columns}
        data={filteredEnrollments}
        showStatusFilter={false}
        pageSize={10}
        pageSizeOptions={[10, 20, 50]}
        emptyMessage="No se encontraron matrículas"
      />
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
