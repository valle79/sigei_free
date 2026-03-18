import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import { Edit, Trash2, CheckCircle, XCircle } from "lucide-react";
import { PERIOD_STATUS_LABELS, getEnrollmentPeriodStatus } from "../../models/academicPeriodModel";

/**
 * Lista de períodos académicos con acciones
 */
export function AcademicPeriodList({
  periods,
  onEdit,
  onDelete,
  onActivate,
  onClose,
  isLoading = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Filtrar períodos
  const filteredPeriods = useMemo(() => {
    return periods.filter((period) => {
      // Filtro de búsqueda
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const periodName = period.periodName?.toLowerCase() || "";
        const academicYear = period.academicYear?.toLowerCase() || "";
        if (!periodName.includes(term) && !academicYear.includes(term)) {
          return false;
        }
      }

      // Filtro de estado
      if (statusFilter && period.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [periods, searchTerm, statusFilter]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <svg
            className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="text-gray-600">Cargando períodos académicos...</p>
        </div>
      </div>
    );
  }

  if (periods.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No hay períodos académicos</h3>
        <p className="mt-1 text-sm text-gray-500">Comienza creando un nuevo período académico.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Búsqueda */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nombre o año académico..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Filtro de estado */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos los estados</option>
              {Object.entries(PERIOD_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Contador de resultados */}
        <div className="mt-3 text-sm text-gray-600">
          Mostrando {filteredPeriods.length} de {periods.length} períodos
        </div>
      </div>

      {/* Lista de períodos */}
      <div className="grid grid-cols-1 gap-4">
        {filteredPeriods.map((period) => {
          const enrollmentStatus = getEnrollmentPeriodStatus(period);
          return (
            <div
              key={period.id}
              className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{period.periodName}</h3>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeClass(
                        period.status
                      )}`}
                    >
                      {PERIOD_STATUS_LABELS[period.status] || period.status}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${getEnrollmentStatusBadgeClass(
                        enrollmentStatus
                      )}`}
                    >
                      {getEnrollmentStatusLabel(enrollmentStatus)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Año Académico:</span> {period.academicYear}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Período:</span>{" "}
                        {new Date(period.startDate).toLocaleDateString("es-PE")} -{" "}
                        {new Date(period.endDate).toLocaleDateString("es-PE")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Matrícula:</span>{" "}
                        {new Date(period.enrollmentPeriodStart).toLocaleDateString("es-PE")} -{" "}
                        {new Date(period.enrollmentPeriodEnd).toLocaleDateString("es-PE")}
                      </p>
                      {period.allowLateEnrollment && period.lateEnrollmentEndDate && (
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Matrícula Tardía hasta:</span>{" "}
                          {new Date(period.lateEnrollmentEndDate).toLocaleDateString("es-PE")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => onEdit(period)}
                    className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded"
                    title="Editar"
                  >
                    <Edit size={18} />
                  </button>

                  {period.status !== "ACTIVE" && (
                    <button
                      onClick={() => onActivate(period.id)}
                      className="p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded"
                      title="Activar"
                    >
                      <CheckCircle size={18} />
                    </button>
                  )}

                  {period.status === "ACTIVE" && (
                    <button
                      onClick={() => onClose(period.id)}
                      className="p-2 text-orange-600 hover:text-orange-900 hover:bg-orange-50 rounded"
                      title="Cerrar"
                    >
                      <XCircle size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => onDelete(period.id)}
                    className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mensaje cuando no hay resultados filtrados */}
      {filteredPeriods.length === 0 && (
        <div className="text-center py-8 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500">No se encontraron períodos con los filtros aplicados.</p>
        </div>
      )}
    </div>
  );
}

AcademicPeriodList.propTypes = {
  periods: PropTypes.array.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onActivate: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};

/**
 * Obtiene las clases CSS para el badge de estado
 */
function getStatusBadgeClass(status) {
  const classes = {
    ACTIVE: "bg-green-100 text-green-800",
    INACTIVE: "bg-gray-100 text-gray-800",
    PENDING: "bg-yellow-100 text-yellow-800",
    CLOSED: "bg-red-100 text-red-800",
  };
  return classes[status] || "bg-gray-100 text-gray-800";
}

/**
 * Obtiene las clases CSS para el badge de estado de matrícula
 */
function getEnrollmentStatusBadgeClass(status) {
  const classes = {
    open: "bg-blue-100 text-blue-800",
    late: "bg-orange-100 text-orange-800",
    closed: "bg-gray-100 text-gray-800",
    upcoming: "bg-purple-100 text-purple-800",
  };
  return classes[status] || "bg-gray-100 text-gray-800";
}

/**
 * Obtiene la etiqueta para el estado de matrícula
 */
function getEnrollmentStatusLabel(status) {
  const labels = {
    open: "Matrícula Abierta",
    late: "Matrícula Tardía",
    closed: "Matrícula Cerrada",
    upcoming: "Próximamente",
  };
  return labels[status] || status;
}
