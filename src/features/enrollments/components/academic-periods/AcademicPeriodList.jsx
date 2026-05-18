import { useState, useMemo, useEffect } from "react";
import PropTypes from "prop-types";
import { Edit, Trash2, CheckCircle, Eye, Calendar, Clock, Users, Lock, AlertCircle, XCircle, PlayCircle, Maximize2 } from "lucide-react";
import { PERIOD_STATUS_LABELS, getEnrollmentPeriodStatus } from "../../models/academicPeriodModel";
import { enrollmentService } from "../../services/enrollmentService";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";
import { AcademicPeriodDetailModal } from "./AcademicPeriodDetailModal";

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
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [enrollmentCounts, setEnrollmentCounts] = useState({});
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [detailModalPeriod, setDetailModalPeriod] = useState(null);

  // Cargar conteo de matrículas para cada período
  useEffect(() => {
    const loadEnrollmentCounts = async () => {
      setLoadingCounts(true);
      try {
        const response = await enrollmentService.getAll();
        const enrollments = isSuccessResponse(response) ? extractData(response) : response;
        
        // Contar matrículas por período académico
        const counts = {};
        if (Array.isArray(enrollments)) {
          enrollments.forEach(enrollment => {
            const periodId = enrollment.academicPeriodId;
            if (periodId) {
              counts[periodId] = (counts[periodId] || 0) + 1;
            }
          });
        }
        
        setEnrollmentCounts(counts);
      } catch (error) {
        console.error("Error al cargar conteo de matrículas:", error);
        setEnrollmentCounts({});
      } finally {
        setLoadingCounts(false);
      }
    };

    if (periods.length > 0) {
      loadEnrollmentCounts();
    }
  }, [periods]);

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
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="relative inline-flex">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <Calendar className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-blue-600" size={24} />
          </div>
          <p className="text-gray-600 font-medium mt-6">Cargando períodos académicos...</p>
          <p className="text-gray-400 text-sm mt-2">Por favor espera un momento</p>
        </div>
      </div>
    );
  }

  if (periods.length === 0) {
    return (
      <div className="text-center py-20 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-dashed border-blue-200">
        <div className="max-w-md mx-auto px-4">
          <div className="mb-6 inline-flex p-6 bg-blue-100 rounded-full">
            <Calendar className="h-16 w-16 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">No hay períodos académicos</h3>
          <p className="text-gray-600 mb-8">
            Comienza creando tu primer período académico para gestionar las matrículas de tu institución.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-xl text-sm font-medium">
              <AlertCircle size={16} />
              Haz clic en "Nuevo Período" arriba
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros mejorados */}
      <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6 rounded-2xl shadow-lg border-2 border-blue-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-600 rounded-xl">
            <Users size={20} className="text-white" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Filtros de Búsqueda</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Búsqueda */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <Calendar size={14} />
              Buscar Período
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nombre o año académico..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all hover:border-blue-300"
            />
          </div>

          {/* Filtro de estado */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <CheckCircle size={14} />
              Estado del Período
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all hover:border-blue-300 bg-white"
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

        {/* Contador de resultados mejorado */}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm border-2 border-blue-200">
            <Users size={16} className="text-blue-600" />
            <span className="text-sm font-bold text-gray-900">
              {filteredPeriods.length}
            </span>
            <span className="text-sm text-gray-600">de</span>
            <span className="text-sm font-bold text-gray-900">
              {periods.length}
            </span>
            <span className="text-sm text-gray-600">períodos</span>
          </div>
          
          {(searchTerm || statusFilter) && (
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("");
              }}
              className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors font-medium text-sm"
            >
              <XCircle size={16} />
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Lista de períodos - Grid responsivo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPeriods.map((period) => {
          const enrollmentStatus = getEnrollmentPeriodStatus(period);
          const isExpanded = selectedPeriod === period.id;
          const enrollmentCount = enrollmentCounts[period.id] || 0;
          const hasEnrollments = enrollmentCount > 0;
          const canDelete = !hasEnrollments;
          const canDeactivate = !hasEnrollments || period.status !== "ACTIVE";
          
          return (
            <div
              key={period.id}
              className="bg-white rounded-2xl shadow-lg border-2 border-gray-100 hover:shadow-2xl hover:border-blue-200 transition-all duration-300 overflow-hidden group"
            >
              {/* Header del Card con gradiente */}
              <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 p-6 text-white overflow-hidden">
                {/* Patrón decorativo de fondo */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -mr-20 -mt-20"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full -ml-16 -mb-16"></div>
                </div>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 pr-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                          <Calendar className="flex-shrink-0" size={24} />
                        </div>
                        <h3 className="text-xl font-bold leading-tight">{period.periodName}</h3>
                      </div>
                      <p className="text-blue-100 text-sm font-medium flex items-center gap-2">
                        <Clock size={14} />
                        Año Académico {period.academicYear}
                      </p>
                    </div>
                    
                    <div className="flex flex-col gap-2 items-end flex-shrink-0">
                      <span
                        className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-lg backdrop-blur-sm ${getStatusBadgeClass(
                          period.status
                        )}`}
                      >
                        {PERIOD_STATUS_LABELS[period.status] || period.status}
                      </span>
                      <span
                        className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-lg backdrop-blur-sm ${getEnrollmentStatusBadgeClass(
                          enrollmentStatus
                        )}`}
                      >
                        {getEnrollmentStatusLabel(enrollmentStatus)}
                      </span>
                    </div>
                  </div>

                  {/* Contador de matrículas */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/20">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                      <Users size={16} />
                      <span className="text-sm font-bold">
                        {loadingCounts ? "..." : enrollmentCount}
                      </span>
                      <span className="text-xs opacity-90">
                        {enrollmentCount === 1 ? "matrícula" : "matrículas"}
                      </span>
                    </div>
                    {hasEnrollments && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/30 rounded-lg backdrop-blur-sm">
                        <Lock size={14} />
                        <span className="text-xs font-medium">Protegido</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Contenido del Card */}
              <div className="p-6">
                <div className="grid grid-cols-1 gap-4">
                  {/* Período Académico */}
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-1.5 bg-blue-100 rounded-lg">
                        <Calendar size={16} className="text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900">Período Académico</h4>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white px-3 py-2 rounded-lg">
                        <span className="text-gray-600 flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          Inicio:
                        </span>
                        <span className="font-semibold text-gray-900">
                          {new Date(period.startDate).toLocaleDateString("es-PE", { 
                            day: '2-digit', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white px-3 py-2 rounded-lg">
                        <span className="text-gray-600 flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          Fin:
                        </span>
                        <span className="font-semibold text-gray-900">
                          {new Date(period.endDate).toLocaleDateString("es-PE", { 
                            day: '2-digit', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Período de Matrícula */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-1.5 bg-blue-200 rounded-lg">
                        <Users size={16} className="text-blue-700" />
                      </div>
                      <h4 className="font-semibold text-gray-900">Período de Matrícula</h4>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm bg-white px-3 py-2 rounded-lg">
                        <span className="text-gray-600 flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          Inicio:
                        </span>
                        <span className="font-semibold text-gray-900">
                          {new Date(period.enrollmentPeriodStart).toLocaleDateString("es-PE", { 
                            day: '2-digit', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm bg-white px-3 py-2 rounded-lg">
                        <span className="text-gray-600 flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          Fin:
                        </span>
                        <span className="font-semibold text-gray-900">
                          {new Date(period.enrollmentPeriodEnd).toLocaleDateString("es-PE", { 
                            day: '2-digit', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Matrícula Tardía (si aplica) */}
                {period.allowLateEnrollment && period.lateEnrollmentEndDate && (
                  <div className="mt-4 bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border-2 border-orange-200">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-1.5 bg-orange-200 rounded-lg">
                        <AlertCircle size={16} className="text-orange-700" />
                      </div>
                      <h4 className="font-semibold text-gray-900">Matrícula Tardía Habilitada</h4>
                    </div>
                    <p className="text-sm text-gray-700 ml-9">
                      Disponible hasta el{" "}
                      <span className="font-bold text-orange-700">
                        {new Date(period.lateEnrollmentEndDate).toLocaleDateString("es-PE", { 
                          day: '2-digit', 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </span>
                    </p>
                  </div>
                )}

                {/* Detalles expandibles */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t-2 border-gray-200 animate-fadeIn">
                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                      <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Eye size={16} className="text-blue-600" />
                        Información Adicional
                      </h5>
                      <div className="grid grid-cols-1 gap-3">
                        <div className="bg-white p-3 rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">ID del Período</p>
                          <p className="text-sm font-mono font-semibold text-gray-900">{period.id}</p>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">ID de Institución</p>
                          <p className="text-sm font-mono font-semibold text-gray-900">{period.institutionId}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white p-3 rounded-lg border border-gray-200">
                            <p className="text-xs text-gray-500 mb-1">Creado</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {period.createdAt ? new Date(period.createdAt).toLocaleDateString("es-PE") : "N/A"}
                            </p>
                          </div>
                          <div className="bg-white p-3 rounded-lg border border-gray-200">
                            <p className="text-xs text-gray-500 mb-1">Actualizado</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {period.updatedAt ? new Date(period.updatedAt).toLocaleDateString("es-PE") : "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer con Acciones */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-t-2 border-gray-200">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedPeriod(isExpanded ? null : period.id)}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-xl transition-all hover:scale-105 active:scale-95"
                    >
                      <Eye size={16} />
                      {isExpanded ? "Ocultar" : "Ver más"}
                    </button>
                    
                    <button
                      onClick={() => setDetailModalPeriod(period)}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-700 bg-indigo-100 hover:bg-indigo-200 rounded-xl transition-all hover:scale-105 active:scale-95"
                      title="Ver detalles completos"
                    >
                      <Maximize2 size={16} />
                      Detalles
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    {/* Botón Editar */}
                    <button
                      onClick={() => onEdit(period)}
                      className="flex-1 sm:flex-none p-2.5 text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all hover:scale-110 active:scale-95 border-2 border-transparent hover:border-blue-200"
                      title="Editar período"
                    >
                      <Edit size={18} />
                    </button>

                    {/* Botón Activar/Desactivar */}
                    {period.status === "ACTIVE" ? (
                      <button
                        onClick={() => {
                          if (!canDeactivate) {
                            alert(`No se puede desactivar este período porque tiene ${enrollmentCount} matrícula(s) asociada(s).`);
                            return;
                          }
                          onClose(period.id);
                        }}
                        disabled={!canDeactivate}
                        className={`flex-1 sm:flex-none p-2.5 rounded-xl transition-all border-2 ${
                          canDeactivate
                            ? "text-orange-600 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 hover:scale-110 active:scale-95 border-transparent hover:border-orange-200"
                            : "text-gray-400 bg-gray-100 cursor-not-allowed border-gray-200"
                        }`}
                        title={canDeactivate ? "Desactivar período" : `No se puede desactivar (${enrollmentCount} matrículas)`}
                      >
                        <XCircle size={18} />
                      </button>
                    ) : (
                      <button
                        onClick={() => onActivate(period.id)}
                        className="flex-1 sm:flex-none p-2.5 text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 rounded-xl transition-all hover:scale-110 active:scale-95 border-2 border-transparent hover:border-green-200"
                        title="Activar período"
                      >
                        <PlayCircle size={18} />
                      </button>
                    )}

                    {/* Botón Eliminar */}
                    <button
                      onClick={() => {
                        if (!canDelete) {
                          alert(`No se puede eliminar este período porque tiene ${enrollmentCount} matrícula(s) asociada(s). Primero debe eliminar o reasignar las matrículas.`);
                          return;
                        }
                        onDelete(period.id);
                      }}
                      disabled={!canDelete}
                      className={`flex-1 sm:flex-none p-2.5 rounded-xl transition-all border-2 ${
                        canDelete
                          ? "text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 hover:scale-110 active:scale-95 border-transparent hover:border-red-200"
                          : "text-gray-400 bg-gray-100 cursor-not-allowed border-gray-200"
                      }`}
                      title={canDelete ? "Eliminar período" : `No se puede eliminar (${enrollmentCount} matrículas)`}
                    >
                      {canDelete ? <Trash2 size={18} /> : <Lock size={18} />}
                    </button>
                  </div>
                </div>

                {/* Mensaje de advertencia si tiene matrículas */}
                {hasEnrollments && (
                  <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border-2 border-amber-200 rounded-xl">
                    <Lock size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800 font-medium">
                      Este período tiene <span className="font-bold">{enrollmentCount}</span> matrícula(s) asociada(s) y está protegido contra eliminación y desactivación.
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mensaje cuando no hay resultados filtrados */}
      {filteredPeriods.length === 0 && periods.length > 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-300">
          <div className="max-w-md mx-auto px-4">
            <div className="mb-6 inline-flex p-4 bg-gray-200 rounded-full">
              <AlertCircle className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No se encontraron períodos</h3>
            <p className="text-gray-600 mb-6">
              No hay períodos académicos que coincidan con los filtros aplicados.
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("");
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all hover:scale-105 active:scale-95 font-semibold shadow-lg"
            >
              <XCircle size={18} />
              Limpiar filtros
            </button>
          </div>
        </div>
      )}

      {/* Modal de detalles completos */}
      {detailModalPeriod && (
        <AcademicPeriodDetailModal
          period={detailModalPeriod}
          enrollmentCount={enrollmentCounts[detailModalPeriod.id] || 0}
          onClose={() => setDetailModalPeriod(null)}
        />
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
