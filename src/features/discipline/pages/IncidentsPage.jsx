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

export default function IncidentsPage() {
     const { user } = useAuth();
     const {
          incidents,
          loading,
          fetchAll,
          createIncident,
          updateIncident,
          resolveIncident,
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

     async function handleResolve(incident) {
          const { value: resolvedBy, isConfirmed } = await Swal.fire({
               title: "Resolver Incidencia",
               text: "¿Quién resuelve esta incidencia?",
               input: "text",
               inputPlaceholder: "Nombre de quien resuelve",
               inputValue: user?.name || user?.fullName || "",
               showCancelButton: true,
               confirmButtonText: "Resolver",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#22c55e",
               cancelButtonColor: "#6b7280",
               inputValidator: (value) => {
                    if (!value?.trim()) return "Debe ingresar un nombre";
               },
          });

          if (isConfirmed && resolvedBy) {
               await resolveIncident(incident.id, resolvedBy);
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
                    onResolve={handleResolve}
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
