import { Modal, Badge } from "@/shared/components/ui";
import {
     INCIDENT_TYPE_LABELS,
     SEVERITY_LEVEL_LABELS,
     INCIDENT_STATUS_LABELS,
     SEVERITY_VARIANT,
     STATUS_VARIANT,
} from "../models/disciplineModel";

function DetailRow({ label, value }) {
     return (
          <div>
               <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
               <p className="text-sm text-gray-800 mt-0.5">{value || "—"}</p>
          </div>
     );
}

export default function IncidentDetailModal({ isOpen, onClose, incident }) {
     if (!incident) return null;

     return (
          <Modal isOpen={isOpen} onClose={onClose} title="Detalle de Incidencia" size="xl">
               <div className="space-y-6">
                    {/* Status & severity badges */}
                    <div className="flex items-center gap-3">
                         <Badge variant={STATUS_VARIANT[incident.status] || "gray"} size="md" dot>
                              {INCIDENT_STATUS_LABELS[incident.status] || incident.status}
                         </Badge>
                         <Badge variant={SEVERITY_VARIANT[incident.severityLevel] || "gray"} size="md" dot>
                              {SEVERITY_LEVEL_LABELS[incident.severityLevel] || incident.severityLevel}
                         </Badge>
                    </div>

                    {/* Grid info */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                         <DetailRow
                              label="Fecha"
                              value={
                                   incident.incidentDate
                                        ? new Date(incident.incidentDate + "T00:00:00").toLocaleDateString("es-PE")
                                        : null
                              }
                         />
                         <DetailRow label="Hora" value={incident.incidentTime} />
                         <DetailRow label="Año académico" value={incident.academicYear} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <DetailRow
                              label="Tipo de incidente"
                              value={INCIDENT_TYPE_LABELS[incident.incidentType] || incident.incidentType}
                         />
                         <DetailRow label="ID Estudiante" value={incident.studentId} />
                    </div>

                    <div>
                         <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Descripción</p>
                         <p className="text-sm text-gray-800 mt-1 bg-gray-50 rounded-xl p-3 border border-gray-100">
                              {incident.description || "—"}
                         </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <DetailRow label="Ubicación" value={incident.location} />
                         <DetailRow label="Testigos" value={incident.witnesses} />
                    </div>

                    {incident.immediateAction && (
                         <div>
                              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Acción inmediata</p>
                              <p className="text-sm text-gray-800 mt-1 bg-gray-50 rounded-xl p-3 border border-gray-100">
                                   {incident.immediateAction}
                              </p>
                         </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <DetailRow
                              label="Padres notificados"
                              value={incident.parentsNotified ? "Sí" : "No"}
                         />
                         <DetailRow
                              label="Requiere seguimiento"
                              value={incident.followUpRequired ? "Sí" : "No"}
                         />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                         <DetailRow label="Reportado por" value={incident.reportedBy} />
                         <DetailRow
                              label="Fecha de reporte"
                              value={
                                   incident.reportedAt
                                        ? new Date(incident.reportedAt).toLocaleString("es-PE")
                                        : null
                              }
                         />
                    </div>

                    {incident.resolvedBy && (
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <DetailRow label="Resuelto por" value={incident.resolvedBy} />
                              <DetailRow
                                   label="Fecha de resolución"
                                   value={
                                        incident.resolvedAt
                                             ? new Date(incident.resolvedAt).toLocaleString("es-PE")
                                             : null
                                   }
                              />
                         </div>
                    )}
               </div>
          </Modal>
     );
}
