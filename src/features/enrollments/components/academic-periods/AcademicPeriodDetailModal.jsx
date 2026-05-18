import PropTypes from "prop-types";
import { Calendar, Clock, Users, AlertCircle, CheckCircle, XCircle, Info } from "lucide-react";
import { PERIOD_STATUS_LABELS, getEnrollmentPeriodStatus } from "../../models/academicPeriodModel";

/**
 * Modal para ver detalles completos de un período académico
 */
export function AcademicPeriodDetailModal({ period, enrollmentCount = 0, onClose }) {
  if (!period) return null;

  const enrollmentStatus = getEnrollmentPeriodStatus(period);
  const hasEnrollments = enrollmentCount > 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75 backdrop-blur-sm"
          onClick={onClose}
        ></div>

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
          {/* Header con gradiente */}
          <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 px-6 py-8 text-white overflow-hidden">
            {/* Patrón decorativo */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -mr-20 -mt-20"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full -ml-16 -mb-16"></div>
            </div>

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                      <Calendar size={28} />
                    </div>
                    <h2 className="text-2xl font-bold">{period.periodName}</h2>
                  </div>
                  <p className="text-blue-100 text-base font-medium flex items-center gap-2">
                    <Clock size={16} />
                    Año Académico {period.academicYear}
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-xl transition-colors"
                >
                  <XCircle size={24} />
                </button>
              </div>

              {/* Badges de estado */}
              <div className="flex flex-wrap gap-2 mt-4">
                <span className={`px-4 py-2 text-sm font-bold rounded-xl shadow-lg ${getStatusBadgeClass(period.status)}`}>
                  {PERIOD_STATUS_LABELS[period.status] || period.status}
                </span>
                <span className={`px-4 py-2 text-sm font-bold rounded-xl shadow-lg ${getEnrollmentStatusBadgeClass(enrollmentStatus)}`}>
                  {getEnrollmentStatusLabel(enrollmentStatus)}
                </span>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Users size={16} />
                  <span className="text-sm font-bold">{enrollmentCount}</span>
                  <span className="text-xs opacity-90">{enrollmentCount === 1 ? "matrícula" : "matrículas"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contenido */}
          <div className="px-6 py-6 space-y-6">
            {/* Información del Período Académico */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-5 rounded-xl border-2 border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-600 rounded-xl">
                  <Calendar size={20} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Período Académico</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={16} className="text-gray-500" />
                    <p className="text-sm font-semibold text-gray-600">Fecha de Inicio</p>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {new Date(period.startDate).toLocaleDateString("es-PE", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={16} className="text-gray-500" />
                    <p className="text-sm font-semibold text-gray-600">Fecha de Fin</p>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {new Date(period.endDate).toLocaleDateString("es-PE", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Duración:</span>{" "}
                  {Math.ceil((new Date(period.endDate) - new Date(period.startDate)) / (1000 * 60 * 60 * 24))} días
                </p>
              </div>
            </div>

            {/* Información del Período de Matrícula */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-600 rounded-xl">
                  <Users size={20} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Período de Matrícula</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={16} className="text-blue-600" />
                    <p className="text-sm font-semibold text-gray-600">Inicio de Matrícula</p>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {new Date(period.enrollmentPeriodStart).toLocaleDateString("es-PE", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={16} className="text-blue-600" />
                    <p className="text-sm font-semibold text-gray-600">Fin de Matrícula</p>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {new Date(period.enrollmentPeriodEnd).toLocaleDateString("es-PE", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="mt-4 p-3 bg-blue-100 rounded-lg border border-blue-300">
                <p className="text-sm text-blue-900">
                  <span className="font-semibold">Duración de matrícula:</span>{" "}
                  {Math.ceil(
                    (new Date(period.enrollmentPeriodEnd) - new Date(period.enrollmentPeriodStart)) /
                      (1000 * 60 * 60 * 24)
                  )}{" "}
                  días
                </p>
              </div>
            </div>

            {/* Matrícula Tardía */}
            {period.allowLateEnrollment && period.lateEnrollmentEndDate && (
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-5 rounded-xl border-2 border-orange-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-orange-600 rounded-xl">
                    <AlertCircle size={20} className="text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Matrícula Tardía Habilitada</h3>
                </div>
                <div className="bg-white p-4 rounded-xl border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={16} className="text-orange-600" />
                    <p className="text-sm font-semibold text-gray-600">Fecha Límite</p>
                  </div>
                  <p className="text-lg font-bold text-orange-700">
                    {new Date(period.lateEnrollmentEndDate).toLocaleDateString("es-PE", {
                      weekday: "long",
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            )}

            {/* Información Técnica */}
            <div className="bg-gray-50 p-5 rounded-xl border-2 border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gray-600 rounded-xl">
                  <Info size={20} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Información Técnica</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">ID del Período</p>
                  <p className="text-sm font-mono font-bold text-gray-900 break-all">{period.id}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">ID de Institución</p>
                  <p className="text-sm font-mono font-bold text-gray-900 break-all">{period.institutionId}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Fecha de Creación</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {period.createdAt
                      ? new Date(period.createdAt).toLocaleDateString("es-PE", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "N/A"}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Última Actualización</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {period.updatedAt
                      ? new Date(period.updatedAt).toLocaleDateString("es-PE", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Advertencia si tiene matrículas */}
            {hasEnrollments && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-200 rounded-xl flex-shrink-0">
                    <AlertCircle size={20} className="text-amber-700" />
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-900 mb-2">Período Protegido</h4>
                    <p className="text-sm text-amber-800">
                      Este período tiene <span className="font-bold">{enrollmentCount}</span> matrícula(s) asociada(s).
                      No se puede eliminar ni desactivar mientras tenga matrículas registradas.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t-2 border-gray-200">
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all hover:scale-105 active:scale-95 font-semibold shadow-lg"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

AcademicPeriodDetailModal.propTypes = {
  period: PropTypes.object,
  enrollmentCount: PropTypes.number,
  onClose: PropTypes.func.isRequired,
};

/**
 * Obtiene las clases CSS para el badge de estado
 */
function getStatusBadgeClass(status) {
  const classes = {
    ACTIVE: "bg-green-500 text-white border-2 border-green-300",
    INACTIVE: "bg-gray-400 text-white border-2 border-gray-300",
    PENDING: "bg-yellow-500 text-white border-2 border-yellow-300",
    CLOSED: "bg-red-500 text-white border-2 border-red-300",
  };
  return classes[status] || "bg-gray-400 text-white border-2 border-gray-300";
}

/**
 * Obtiene las clases CSS para el badge de estado de matrícula
 */
function getEnrollmentStatusBadgeClass(status) {
  const classes = {
    open: "bg-blue-500 text-white border-2 border-blue-300",
    late: "bg-orange-500 text-white border-2 border-orange-300",
    closed: "bg-gray-400 text-white border-2 border-gray-300",
    upcoming: "bg-purple-500 text-white border-2 border-purple-300",
  };
  return classes[status] || "bg-gray-400 text-white border-2 border-gray-300";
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
