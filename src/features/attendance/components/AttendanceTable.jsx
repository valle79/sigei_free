import { useState } from "react";
import { Trash2, FileText, Clock } from "lucide-react";
import { ATTENDANCE_STATUS_LABELS } from "../models/attendanceModel";
import Swal from "sweetalert2";

function Badge({ status }) {
     const colors = {
          PRESENT: "bg-green-100 text-green-800",
          ABSENT: "bg-red-100 text-red-800",
          LATE: "bg-yellow-100 text-yellow-800",
          JUSTIFIED: "bg-blue-100 text-blue-800",
          EXCUSED: "bg-gray-100 text-gray-800",
     };

     return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-800"}`}>
               {ATTENDANCE_STATUS_LABELS[status] || status}
          </span>
     );
}

export default function AttendanceTable({ attendances, onDelete, onJustify, onPickup }) {
     const [selectedIds, setSelectedIds] = useState([]);
     const [deleting, setDeleting] = useState(false);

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
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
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
                    <table className="min-w-full divide-y divide-gray-200">
                         <thead className="bg-gray-50">
                              <tr>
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
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Fecha
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Estudiante
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Aula
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Estado
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Llegada
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Salida
                                   </th>
                                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Recogido Por
                                   </th>
                                   <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Acciones
                                   </th>
                              </tr>
                         </thead>
                         <tbody className="bg-white divide-y divide-gray-200">
                              {attendances.map((attendance) => (
                                   <tr 
                                        key={attendance.id} 
                                        className={`hover:bg-gray-50 ${selectedIds.includes(attendance.id) ? 'bg-blue-50' : ''}`}
                                   >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                             <input
                                                  type="checkbox"
                                                  checked={selectedIds.includes(attendance.id)}
                                                  onChange={() => handleSelectOne(attendance.id)}
                                                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                             />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                             {attendance.attendanceDate ? new Date(attendance.attendanceDate).toLocaleDateString("es-PE") : "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                             {attendance.studentName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                             {attendance.classroomName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                             <Badge status={attendance.status} />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                             {attendance.arrivalTime || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                             {attendance.departureTime || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                             {attendance.pickedUpByName || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                             <div className="flex items-center justify-end gap-2">
                                                  <button
                                                       onClick={() => onJustify(attendance)}
                                                       className="text-blue-600 hover:text-blue-900"
                                                       title="Justificar"
                                                  >
                                                       <FileText className="w-4 h-4" />
                                                  </button>
                                                  <button
                                                       onClick={() => onPickup(attendance)}
                                                       className="text-yellow-600 hover:text-yellow-900"
                                                       title="Registrar Recojo"
                                                  >
                                                       <Clock className="w-4 h-4" />
                                                  </button>
                                                  <button
                                                       onClick={() => onDelete(attendance.id)}
                                                       className="text-red-600 hover:text-red-900"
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
          </div>
     );
}
