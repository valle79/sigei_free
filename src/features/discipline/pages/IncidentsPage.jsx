import { useState, useEffect } from "react";
import { Plus, AlertTriangle, RefreshCw } from "lucide-react";
import { Button, Card } from "@/shared/components/ui";
import { SearchInput } from "@/shared/components/form";
import { LoadingScreen, alertConfirmUpdate } from "@/shared/components/feedback";
import { useIncidents } from "../hooks/useIncidents";
import IncidentTable from "../components/IncidentTable";
import IncidentModal from "../components/IncidentModal";
import IncidentDetailModal from "../components/IncidentDetailModal";
import Swal from "sweetalert2";
import { useAuth } from "@/core/auth/AuthContext";
import { userService } from "@/features/users/services/userService";
import { isSuccessResponse, extractData } from "@/core/api/apiResponse";
import { ROLE_LABELS } from "@/core/utils/constants";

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
          deleteIncident,
     } = useIncidents();

     const [search, setSearch] = useState("");
     const [modalOpen, setModalOpen] = useState(false);
     const [detailModalOpen, setDetailModalOpen] = useState(false);
     const [selectedIncident, setSelectedIncident] = useState(null);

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
          // Roles permitidos para ser responsable
          const allowedRoles = ["SUBDIRECTOR", "DOCENTE", "AUXILIAR", "PSICOLOGO"];

          // Nombre completo del usuario logueado
          const loggedUserName = user
               ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
               : "";
          const loggedUserRole = ROLE_LABELS[user?.role] || user?.role || "";

          // Obtener usuarios de la institución
          let staffOptions = [];
          try {
               const response = await userService.getByInstitution(user?.institutionId);
               const data = isSuccessResponse(response) ? extractData(response) : response;
               const allUsers = Array.isArray(data) ? data : [];
               staffOptions = allUsers
                    .filter(
                         (u) =>
                              allowedRoles.includes(u.role) &&
                              (u.status === "ACTIVE" || u.status === "A") &&
                              u.id !== user?.userId &&
                              u.userName !== user?.username
                    )
                    .map((u) => ({
                         id: u.id,
                         name: `${u.firstName || ""} ${u.lastName || ""}`.trim(),
                         role: ROLE_LABELS[u.role] || u.role,
                    }));
          } catch {
               /* Si falla, se muestra solo la opción del usuario logueado */
          }

          // Construir las opciones del select
          const selectOptions = {};
          selectOptions[`__self__`] = `👤 ${loggedUserName} (${loggedUserRole}) — Yo mismo`;
          staffOptions.forEach((s) => {
               selectOptions[s.name] = `${s.name} (${s.role})`;
          });

          const { value: selected, isConfirmed } = await Swal.fire({
               title: "Asignar Responsable",
               text: "Seleccione quién se hará cargo de esta incidencia:",
               input: "select",
               inputOptions: selectOptions,
               inputPlaceholder: "Seleccione un responsable",
               showCancelButton: true,
               confirmButtonText: "Asignar y pasar a En Proceso",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#3b82f6",
               cancelButtonColor: "#6b7280",
               inputValidator: (value) => {
                    if (!value) return "Debe seleccionar un responsable";
               },
          });

          if (isConfirmed && selected) {
               const resolvedBy = selected === "__self__" ? loggedUserName : selected;
               await assignResponsible(incident.id, resolvedBy);
               fetchAll();
          }
     }

     async function handleResolve(incident) {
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

     async function handleDelete(incident) {
          await deleteIncident(incident.id);
          fetchAll();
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
                         <Button variant="primary" icon={Plus} onClick={handleCreate}>
                              Nueva Incidencia
                         </Button>
                    </div>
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
                    incidents={filteredIncidents}
                    onView={handleView}
                    onEdit={handleEdit}
                    onAssignResponsible={handleAssignResponsible}
                    onResolve={handleResolve}
                    onClose={handleClose}
                    onDelete={handleDelete}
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
