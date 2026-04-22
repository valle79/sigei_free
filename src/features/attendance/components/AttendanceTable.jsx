import { useState } from "react";
import { Trash2, FileText, Clock, Eye } from "lucide-react";
import { ATTENDANCE_STATUS_LABELS } from "../models/attendanceModel";
import ViewDocumentModal from "./ViewDocumentModal";
import Swal from "sweetalert2";

function Badge({ status }) {
     const colors = {
          PRESENT: "bg-green-500 text-white",
          ABSENT: "bg-red-500 text-white",
          LATE: "bg-yellow-500 text-white",
          JUSTIFIED: "bg-blue-500 text-white",
          EXCUSED: "bg-gray-500 text-white",
     };

     return (
          <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${colors[status] || "bg-gray-500 text-white"}`}>
               {ATTENDANCE_STATUS_LABELS[status] || status}
          </span>
     );
}

export default function AttendanceTable({ attendances, onDelete, onJustify, onPickup }) {
     const [selectedIds, setSelectedIds] = useState([]);
     const [deleting, setDeleting] = useState(false);
     const [viewDocument, setViewDocument] = useState(null);

     const handleSelectAll = (e) => {
          if (e.target.checked) {
               setSelectedIds(attendances.map(a => a.id));
          } else {
               setSelectedIds([]);
          }
     };

     const handleSelectOne = (id) => {
          setSelectedIds(prev => 
               prev.includes(id) 
                    ? prev.filter(i => i !== id)
                    : [...prev, id]
          );
     };

     const handleBulkDelete = async () => {
          if (selectedIds.length === 0) return;

          const result = await Swal.fire({
               title: "¿Eliminar registros?",
               text: `Se eliminarán ${selectedIds.length} registro(s) de asistencia`,
               icon: "warning",
               showCancelButton: true,
               confirmButtonText: "Sí, eliminar",
               cancelButtonText: "Cancelar",
               confirmButtonColor: "#dc2626",
               cancelButtonColor: "#6b7280",
               reverseButtons: true,
               customClass: {
                    popup: 'rounded-lg',
                    title: 'text-lg font-semibold',
                    htmlContainer: 'text-sm text-gray-600',
                    confirmButton: 'px-5 py-2.5 rounded-lg font-medium',
                    cancelButton: 'px-5 py-2.5 rounded-lg font-medium'
               }
          });

          if (!result.isConfirmed) return;

          setDeleting(true);

          try {
               // Eliminar todos los seleccionados
               await Promise.all(selectedIds.map(id => onDelete(id)));
               
               setSelectedIds([]);
               
               Swal.fire({
                    title: "¡Eliminados!",
                    text: `Se eliminaron ${selectedIds.length} registro(s) correctamente`,
                    icon: "success",
                    timer: 2000,
                    showConfirmButton: false,
                    customClass: {
                         popup: 'rounded-lg',
                         title: 'text-lg font-semibold'
                    }
               });
          } catch (error) {
               Swal.fire({
                    title: "Error al eliminar",
                    text: "No se pudieron eliminar algunos registros",
                    icon: "error",
                    confirmButtonText: "Entendido",
                    confirmButtonColor: "#3b82f6",
                    customClass: {
                         popup: 'rounded-lg',
                         title: 'text-lg font-semibold',
                         confirmButton: 'px-5 py-2.5 rounded-lg font-medium'
                    }
               });
          } finally {
               setDeleting(false);
          }
     };

     const isAllSelected = attendances.length > 0 && selectedIds.length === attendances.length;
     const isSomeSelected = selectedIds.length > 0 && selectedIds.length < attendances.length;

     return (
          <div className="bg-white rounded-lg overflow-hidden">
               {selectedIds.length > 0 && (
                    <div className="bg-blue-50 border-b border-blue-200 px-6 py-3 flex items-center justify-between">
                         <span className="text-sm font-medium text-blue-900">
                              {selectedIds.length} registro(s) seleccionado(s)
                         </span>
                         <button
                              onClick={handleBulkDelete}
                              disabled={deleting}
                              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                         >
                              {deleting ? (
                                   <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Eliminando...
                                   </>
                              ) : (
                                   <>
                                        <Trash2 className="w-4 h-4" />
                                        Eliminar seleccionados
                                   </>
                              )}
                         </button>
                    </div>
               )}
               
               <div className="overflow-x-auto">
                    <table className="min-w-full">
                         <thead>
                              <tr className="border-b border-gray-200">
                                   <th className="px-6 py-3 text-left">
                                        <input
                                             type="checkbox"
                                             checked={isAllSelected}
                                             ref={input => {
                                                  if (input) input.indeterminate = isSomeSelected;
                                             }}
                                             onChange={handleSelectAll}
                                             className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                        />
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Fecha
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Estudiante
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Aula
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Estado
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Llegada
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Salida
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Recogido Por
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                        Acciones
                                   </th>
                              </tr>
                         </thead>
                         <tbody className="bg-white">
                              {attendances.map((attendance) => (
                                   <tr 
                                        key={attendance.id} 
                                        className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${selectedIds.includes(attendance.id) ? 'bg-blue-50' : ''}`}
                                   >
                                        <td className="px-6 py-4">
                                             <input
                                                  type="checkbox"
                                                  checked={selectedIds.includes(attendance.id)}
                                                  onChange={() => handleSelectOne(attendance.id)}
                                                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                             />
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                             {attendance.attendanceDate ? new Date(attendance.attendanceDate).toLocaleDateString("es-PE") : "-"}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                             {attendance.studentName}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                             {attendance.classroomName}
                                        </td>
                                        <td className="px-6 py-4">
                                             <Badge status={attendance.status} />
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                             {attendance.arrivalTime || "-"}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                             {attendance.departureTime || "-"}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                             {attendance.pickedUpByName || "-"}
                                        </td>
                                        <td className="px-6 py-4">
                                             <div className="flex items-center gap-2">
                                                  {attendance.justificationDocumentUrl && (
                                                       <button
                                                            onClick={() => setViewDocument(attendance.justificationDocumentUrl)}
                                                            className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                                                            title="Ver Justificación"
                                                       >
                                                            <Eye className="w-4 h-4" />
                                                       </button>
                                                  )}
                                                  <button
                                                       onClick={() => onJustify(attendance)}
                                                       className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                       title="Justificar"
                                                  >
                                                       <FileText className="w-4 h-4" />
                                                  </button>
                                                  <button
                                                       onClick={() => onPickup(attendance)}
                                                       className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded transition-colors"
                                                       title="Registrar Recojo"
                                                  >
                                                       <Clock className="w-4 h-4" />
                                                  </button>
                                                  <button
                                                       onClick={() => onDelete(attendance.id)}
                                                       className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                                                       title="Eliminar"
                                                  >
                                                       <Trash2 className="w-4 h-4" />
                                                  </button>
                                             </div>
                                        </td>
                                   </tr>
                              ))}
                         </tbody>
                    </table>
               </div>
               
               <ViewDocumentModal
                    open={!!viewDocument}
                    onClose={() => setViewDocument(null)}
                    documentUrl={viewDocument}
               />
          </div>
     );
}
