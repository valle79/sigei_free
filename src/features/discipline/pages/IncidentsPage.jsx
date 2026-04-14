import { useState, useEffect, useMemo } from "react";
import { Plus, AlertTriangle, RefreshCw, FileDown } from "lucide-react";
import { Button, Card } from "@/shared/components/ui";
import { SearchInput } from "@/shared/components/form";
import { LoadingScreen, alertConfirmUpdate, alertSuccess, alertError, alertApiError } from "@/shared/components/feedback";
import { useIncidents } from "../hooks/useIncidents";
import IncidentTable from "../components/IncidentTable";
import IncidentModal from "../components/IncidentModal";
import IncidentDetailModal from "../components/IncidentDetailModal";
import Swal from "sweetalert2";
import { useAuth } from "@/core/auth/AuthContext";
import { studentService } from "@/features/students/services/studentService";
import { isSuccessResponse, extractData } from "@/core/api/apiResponse";
import { incidentReportService } from "../services/incidentReportService";
import { INCIDENT_STATUS } from "../models/disciplineModel";

function normalizeText(value) {
     return String(value || "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .trim()
          .toLowerCase();
}

export default function IncidentsPage() {
     const { user } = useAuth();
     const {
          incidents,
          loading,
          fetchAll,
          createIncident,
          updateIncident,
          assignResponsible,
          resolveIncident,
          closeIncident,
          invalidateIncident,
     } = useIncidents();

     const [search, setSearch] = useState("");
     const [modalOpen, setModalOpen] = useState(false);
     const [detailModalOpen, setDetailModalOpen] = useState(false);
     const [selectedIncident, setSelectedIncident] = useState(null);
     const [reporting, setReporting] = useState(false);
     const [activeTab, setActiveTab] = useState("mine");

     useEffect(() => {
          fetchAll();
     }, [fetchAll]);

     const filteredIncidents = incidents.filter((inc) => {
          if (!search) return true;
          const term = search.toLowerCase();
          return (
               inc.description?.toLowerCase().includes(term) ||
               inc.studentId?.toLowerCase().includes(term) ||
               inc.reportedBy?.toLowerCase().includes(term) ||
               inc.location?.toLowerCase().includes(term) ||
               inc.incidentType?.toLowerCase().includes(term)
          );
     });

     const loggedUserName = useMemo(
          () => (user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : ""),
          [user]
     );
     const loggedUsername = user?.username || "";

     function isMyIncident(incident) {
          if (incident?.invalidated) return false;

          const reportedBy = normalizeText(incident?.reportedBy);
          const myName = normalizeText(loggedUserName);
          const myUsername = normalizeText(loggedUsername);

          return !!reportedBy && (reportedBy === myName || reportedBy === myUsername);
     }

     function isResponsibleIncident(incident) {
          if (incident?.invalidated) return false;

          const responsible = normalizeText(incident?.resolvedBy);
          const myName = normalizeText(loggedUserName);
          const myUsername = normalizeText(loggedUsername);

          return !!responsible && (responsible === myName || responsible === myUsername);
     }

     function isAssumedIncident(incident) {
          return (
               !incident?.invalidated &&
               isResponsibleIncident(incident) &&
               [INCIDENT_STATUS.IN_PROGRESS, INCIDENT_STATUS.RESOLVED, INCIDENT_STATUS.CLOSED].includes(
                    incident.status
               )
          );
     }

     function isInvalidatedIncident(incident) {
          return Boolean(incident?.invalidated);
     }

     const myIncidents = useMemo(
          () => filteredIncidents.filter((inc) => isMyIncident(inc)),
          [filteredIncidents, loggedUserName, loggedUsername]
     );

     const availableToAssumeIncidents = useMemo(
          () =>
               filteredIncidents.filter(
                    (inc) => !isMyIncident(inc) && inc.status === INCIDENT_STATUS.OPEN
               ),
          [filteredIncidents, loggedUserName, loggedUsername]
     );

     const assumedIncidents = useMemo(
          () => filteredIncidents.filter((inc) => isAssumedIncident(inc)),
          [filteredIncidents, loggedUserName, loggedUsername]
     );

     const invalidatedIncidents = useMemo(
          () => filteredIncidents.filter((inc) => isInvalidatedIncident(inc)),
          [filteredIncidents]
     );

     const activeIncidentsByTab = {
          mine: myIncidents,
          available: availableToAssumeIncidents,
          assumed: assumedIncidents,
          invalidated: invalidatedIncidents,
     };

     const activeIncidents = activeIncidentsByTab[activeTab] || myIncidents;

     function handleCreate() {
          setSelectedIncident(null);
          setModalOpen(true);
     }

     function handleEdit(incident) {
          setSelectedIncident(incident);
          setModalOpen(true);
     }

     function handleView(incident) {
          setSelectedIncident(incident);
          setDetailModalOpen(true);
     }

     async function handleSave(id, data) {
          if (id) {
               const confirm = await alertConfirmUpdate("incidencia");
               if (!confirm.isConfirmed) return;
               await updateIncident(id, data);
          } else {
               await createIncident(data);
          }
          setModalOpen(false);
          fetchAll();
     }

     async function handleAssignResponsible(incident) {
          if (isMyIncident(incident)) {
               alertError("No puede asumir como responsable una incidencia que usted reportó");
               return;
          }

          const { isConfirmed } = await Swal.fire({
               title: "Asumir Incidencia",
               text: "¿Desea asumir esta incidencia y pasarla a En Proceso?",
               icon: "question",
               showCancelButton: true,
               confirmButtonText: "Sí, asumir incidencia",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#3b82f6",
               cancelButtonColor: "#6b7280",
          });

          if (isConfirmed) {
               const resolvedBy = loggedUserName || loggedUsername;
               await assignResponsible(incident.id, resolvedBy);
               fetchAll();
          }
     }

     async function handleResolve(incident) {
          if (!isResponsibleIncident(incident)) {
               alertError("Solo el usuario que asumió la incidencia puede marcarla como resuelta");
               return;
          }

          const { isConfirmed } = await Swal.fire({
               title: "Resolver Incidencia",
               html: `<p>¿Confirmar que la incidencia fue resuelta?</p><p class="text-sm text-gray-500 mt-1">Responsable: <strong>${incident.resolvedBy || "—"}</strong></p>`,
               icon: "question",
               showCancelButton: true,
               confirmButtonText: "Resolver",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#22c55e",
               cancelButtonColor: "#6b7280",
          });

          if (isConfirmed) {
               await resolveIncident(incident.id, incident.resolvedBy || "");
               fetchAll();
          }
     }

     async function handleClose(incident) {
          if (!isResponsibleIncident(incident)) {
               alertError("Solo el usuario que asumió la incidencia puede cerrarla");
               return;
          }

          const { isConfirmed } = await Swal.fire({
               title: "Cerrar Incidencia",
               text: "¿Está seguro de cerrar esta incidencia? Esta acción es definitiva.",
               icon: "warning",
               showCancelButton: true,
               confirmButtonText: "Cerrar incidencia",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#6b7280",
               cancelButtonColor: "#3b82f6",
          });

          if (isConfirmed) {
               await closeIncident(incident.id);
               fetchAll();
          }
     }

     async function handleInvalidate(incident) {
          const { value: reason, isConfirmed } = await Swal.fire({
               title: "Invalidar incidencia",
               text: "Indique el motivo por el cual se invalida este registro:",
               input: "textarea",
               inputPlaceholder: "Ej: registro duplicado o error de digitación",
               inputAttributes: {
                    maxlength: 500,
               },
               showCancelButton: true,
               confirmButtonText: "Invalidar",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#dc2626",
               cancelButtonColor: "#6b7280",
               inputValidator: (value) => {
                    if (!value || !value.trim()) return "El motivo de invalidación es obligatorio";
               },
          });

          if (!isConfirmed) return;

          await invalidateIncident(
               incident.id,
               loggedUserName || loggedUsername || "Sistema",
               reason.trim()
          );
          fetchAll();
     }

     async function handleGenerateReport(format) {
          if (!activeIncidents.length) {
               alertError("No hay incidencias para generar reporte con los filtros actuales");
               return;
          }

          try {
               setReporting(true);

               let studentsById = {};
               if (user?.institutionId) {
                    const response = await studentService.getByInstitution(user.institutionId);
                    const data = isSuccessResponse(response) ? extractData(response) : response;
                    const students = Array.isArray(data) ? data : [];

                    studentsById = students.reduce((acc, student) => {
                         const fullName = `${student.lastName || ""} ${student.motherLastName || ""} ${student.firstName || ""}`.trim();
                         if (student?.id) {
                              acc[student.id] = fullName || student.id;
                         }
                         return acc;
                    }, {});
               }

               const incidentsWithStudentName = activeIncidents.map((incident) => ({
                    ...incident,
                    studentName: studentsById[incident.studentId] || incident.studentId || "",
               }));

               const reportPayload = {
                    incidents: incidentsWithStudentName,
                    filters: {
                         search,
                    },
                    generatedBy: user?.username || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Sistema",
               };

               if (format === "pdf") {
                    incidentReportService.generatePdfReport(reportPayload);
                    alertSuccess("Reporte PDF generado correctamente");
                    return;
               }

               incidentReportService.generateCsvReport(reportPayload);
               alertSuccess("Reporte CSV generado correctamente");
          } catch (error) {
               alertApiError(error);
          } finally {
               setReporting(false);
          }
     }

     if (loading && incidents.length === 0) {
          return <LoadingScreen />;
     }

     return (
          <div className="space-y-6">
               {/* Header */}
               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                         <div className="p-2.5 bg-red-100 rounded-xl">
                              <AlertTriangle className="w-6 h-6 text-red-600" />
                         </div>
                         <div>
                              <h1 className="text-xl font-bold text-gray-900">Incidencias Disciplinarias</h1>
                              <p className="text-sm text-gray-500">
                                   Registro y seguimiento de incidentes disciplinarios
                              </p>
                         </div>
                    </div>
                    <div className="flex items-center gap-2">
                         <Button
                              variant="ghost"
                              size="sm"
                              icon={RefreshCw}
                              onClick={fetchAll}
                              loading={loading}
                         >
                              Actualizar
                         </Button>
                         <Button
                              variant="outline"
                              size="sm"
                              icon={FileDown}
                              onClick={() => handleGenerateReport("csv")}
                              loading={reporting}
                              disabled={reporting || !activeIncidents.length}
                         >
                              Reporte CSV
                         </Button>
                         <Button
                              variant="outline"
                              size="sm"
                              icon={FileDown}
                              onClick={() => handleGenerateReport("pdf")}
                              loading={reporting}
                              disabled={reporting || !activeIncidents.length}
                         >
                              Reporte PDF
                         </Button>
                         {activeTab === "mine" && (
                              <Button variant="primary" icon={Plus} onClick={handleCreate}>
                                   Nueva Incidencia
                              </Button>
                         )}
                    </div>
               </div>

               <div className="border-b border-gray-200">
                    <nav className="flex gap-6">
                         <button
                              onClick={() => setActiveTab("mine")}
                              className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                                   activeTab === "mine"
                                        ? "border-primary-600 text-primary-600"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                              }`}
                         >
                              Mis incidencias ({myIncidents.length})
                         </button>
                         <button
                              onClick={() => setActiveTab("available")}
                              className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                                   activeTab === "available"
                                        ? "border-primary-600 text-primary-600"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                              }`}
                         >
                              Incidencias por asumir ({availableToAssumeIncidents.length})
                         </button>
                         <button
                              onClick={() => setActiveTab("assumed")}
                              className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                                   activeTab === "assumed"
                                        ? "border-primary-600 text-primary-600"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                              }`}
                         >
                              Incidencias asumidas ({assumedIncidents.length})
                         </button>
                         <button
                              onClick={() => setActiveTab("invalidated")}
                              className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                                   activeTab === "invalidated"
                                        ? "border-primary-600 text-primary-600"
                                        : "border-transparent text-gray-500 hover:text-gray-700"
                              }`}
                         >
                              Incidencias invalidadas ({invalidatedIncidents.length})
                         </button>
                    </nav>
               </div>

               {/* Search */}
               <Card padding="p-4">
                    <SearchInput
                         value={search}
                         onChange={setSearch}
                         placeholder="Buscar por descripción, estudiante, ubicación o tipo..."
                    />
               </Card>

               {/* Table */}
               <IncidentTable
                    incidents={activeIncidents}
                    onView={handleView}
                    onEdit={handleEdit}
                    onAssignResponsible={handleAssignResponsible}
                    onResolve={handleResolve}
                    onClose={handleClose}
                    onInvalidate={handleInvalidate}
                    currentUserName={loggedUserName}
                    currentUsername={loggedUsername}
                    emptyMessage={
                         activeTab === "mine"
                              ? "No se encontraron incidencias registradas por usted"
                              : activeTab === "available"
                                   ? "No hay incidencias de otros usuarios disponibles para asumir"
                                   : activeTab === "assumed"
                                        ? "No hay incidencias asumidas por usted"
                                        : "No hay incidencias invalidadas"
                    }
               />

               {/* Create/Edit Modal */}
               <IncidentModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    incident={selectedIncident}
                    onSave={handleSave}
               />

               {/* Detail Modal */}
               <IncidentDetailModal
                    isOpen={detailModalOpen}
                    onClose={() => setDetailModalOpen(false)}
                    incident={selectedIncident}
               />
          </div>
     );
}
