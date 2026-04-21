import { Trash2, FileText, Clock } from "lucide-react";
import { ATTENDANCE_STATUS_LABELS } from "../models/attendanceModel";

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
     return (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
               <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                         <thead className="bg-gray-50">
                              <tr>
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
                                   <tr key={attendance.id} className="hover:bg-gray-50">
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
