import { useState, useEffect } from "react";
import { X, QrCode, Save, Trash2, Clock, Users } from "lucide-react";
import QRScannerModal from "./QRScannerModal";
import Swal from "sweetalert2";

export default function BulkQRScanner({ open, onClose, students, classrooms, onSave, currentUser }) {
     const [scannedStudents, setScannedStudents] = useState([]);
     const [selectedClassroom, setSelectedClassroom] = useState("");
     const [showScanner, setShowScanner] = useState(false);
     const [error, setError] = useState(null);
     const [saving, setSaving] = useState(false);

     // Filtrar aulas por la institución del usuario
     const userClassrooms = classrooms.filter(c => 
          currentUser?.institutionId ? c.institutionId === currentUser.institutionId : true
     );

     useEffect(() => {
          if (!open) {
               setScannedStudents([]);
               setSelectedClassroom("");
               setError(null);
          }
     }, [open]);

     const handleQRScan = async (data) => {
          let studentId;
          let student;

          // Si viene DNI, buscar estudiante por DNI
          if (data.dni) {
               student = students.find(s => s.documentNumber === data.dni);
               if (!student) {
                    setError(`No se encontró ningún estudiante con DNI: ${data.dni}`);
                    setTimeout(() => setError(null), 3000);
                    return;
               }
               studentId = student.id.toString();
          } else {
               // Si viene studentId del QR
               studentId = data.studentId;
               student = students.find(s => s.id.toString() === studentId);
          }
          
          // Verificar si ya fue escaneado
          if (scannedStudents.find(s => s.studentId === studentId)) {
               setError("Este estudiante ya fue escaneado");
               setTimeout(() => setError(null), 3000);
               return;
          }

          // Buscar datos del estudiante
          if (!student) {
               setError("Estudiante no encontrado");
               setTimeout(() => setError(null), 3000);
               return;
          }

          // Validar que el estudiante pertenezca al aula seleccionada
          if (selectedClassroom && student.classroomId) {
               if (student.classroomId.toString() !== selectedClassroom.toString()) {
                    const studentClassroom = classrooms.find(c => c.id.toString() === student.classroomId.toString());
                    const selectedClassroomName = classrooms.find(c => c.id.toString() === selectedClassroom.toString())?.classroomName || "desconocida";
                    
                    setError(
                         `El estudiante ${student.firstName} ${student.lastName} pertenece al aula "${studentClassroom?.classroomName || 'desconocida'}" y no puede ser registrado en el aula "${selectedClassroomName}"`
                    );
                    
                    // También mostrar SweetAlert
                    Swal.fire({
                         title: "Estudiante de otra aula",
                         text: `${student.firstName} ${student.lastName} pertenece a "${studentClassroom?.classroomName}" y no puede ser registrado en "${selectedClassroomName}"`,
                         icon: "error",
                         confirmButtonText: "Entendido",
                         confirmButtonColor: "#3b82f6",
                         customClass: {
                              popup: 'rounded-lg',
                              title: 'text-lg font-semibold',
                              confirmButton: 'px-5 py-2.5 rounded-lg font-medium'
                         }
                    });
                    
                    setTimeout(() => setError(null), 5000);
                    return;
               }
          }

          // Agregar a la lista con hora actual
          const now = new Date();
          const entryTime = now.toLocaleTimeString('es-PE', { 
               hour: '2-digit', 
               minute: '2-digit',
               second: '2-digit',
               hour12: false 
          });

          setScannedStudents(prev => [...prev, {
               studentId: student.id,
               studentName: `${student.firstName} ${student.lastName}`,
               cui: student.cui,
               entryTime,
               scannedAt: now
          }]);

          setError(null);
     };

     const handleRemoveStudent = (studentId) => {
          setScannedStudents(prev => prev.filter(s => s.studentId !== studentId));
     };

     const handleSaveAll = async () => {
          if (!selectedClassroom) {
               setError("Debes seleccionar un aula");
               return;
          }

          if (scannedStudents.length === 0) {
               setError("No hay estudiantes escaneados");
               return;
          }

          setSaving(true);

          try {
               // Preparar registros de asistencia
               const attendanceRecords = scannedStudents.map(student => ({
                    studentId: student.studentId,
                    classroomId: selectedClassroom,
                    institutionId: currentUser.institutionId,
                    attendanceDate: new Date().toISOString().split('T')[0],
                    academicYear: new Date().getFullYear(),
                    status: "PRESENT",
                    arrivalTime: student.entryTime,
                    registeredBy: currentUser.id
               }));

               await onSave(attendanceRecords);
               onClose();
          } catch (error) {
               console.error("Error al guardar:", error);
               
               // Manejar error 409 (Conflict - registro duplicado)
               if (error.response?.status === 409) {
                    Swal.fire({
                         title: "Registro duplicado",
                         text: "Uno o más estudiantes ya tienen registro de asistencia para hoy",
                         icon: "warning",
                         confirmButtonText: "Entendido",
                         confirmButtonColor: "#3b82f6",
                         customClass: {
                              popup: 'rounded-lg',
                              title: 'text-lg font-semibold',
                              confirmButton: 'px-5 py-2.5 rounded-lg font-medium'
                         }
                    });
               }
          } finally {
               setSaving(false);
          }
     };

     if (!open) return null;

     return (
          <div className="fixed inset-0 z-50 overflow-y-auto">
               <div className="flex items-center justify-center min-h-screen px-4">
                    <div className="fixed inset-0 bg-black opacity-70" onClick={onClose}></div>
                    <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
                         {/* Header */}
                         <div className="sticky top-0 bg-gradient-to-r from-primary-600 to-primary-700 text-white px-6 py-4 flex items-center justify-between rounded-t-lg">
                              <h2 className="text-lg font-semibold flex items-center gap-2">
                                   <QrCode className="w-5 h-5" />
                                   Registro Masivo por QR
                              </h2>
                              <button onClick={onClose} className="text-white hover:text-gray-200">
                                   <X className="w-5 h-5" />
                              </button>
                         </div>

                         {/* Content */}
                         <div className="flex-1 overflow-y-auto p-6 space-y-6">
                              {/* Error Alert */}
                              {error && (
                                   <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                        <p className="text-sm text-red-800">{error}</p>
                                   </div>
                              )}

                              {/* Classroom Selection */}
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                   <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Seleccionar Aula
                                   </label>
                                   <select
                                        value={selectedClassroom}
                                        onChange={(e) => setSelectedClassroom(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                   >
                                        <option value="">Selecciona un aula</option>
                                        {userClassrooms.map(classroom => (
                                             <option key={classroom.id} value={classroom.id}>
                                                  {classroom.classroomName}
                                             </option>
                                        ))}
                                   </select>
                                   {userClassrooms.length === 0 && (
                                        <p className="mt-2 text-sm text-red-600">
                                             No hay aulas disponibles para tu institución
                                        </p>
                                   )}
                              </div>

                              {/* Scan Button */}
                              <div className="flex justify-center">
                                   <button
                                        onClick={() => setShowScanner(true)}
                                        disabled={!selectedClassroom}
                                        className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-lg font-medium"
                                   >
                                        <QrCode className="w-6 h-6" />
                                        Escanear Estudiante
                                   </button>
                              </div>

                              {/* Scanned Students List */}
                              {scannedStudents.length > 0 && (
                                   <div className="border rounded-lg overflow-hidden">
                                        <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
                                             <div className="flex items-center gap-2">
                                                  <Users className="w-5 h-5 text-gray-600" />
                                                  <h3 className="font-medium text-gray-900">
                                                       Estudiantes Escaneados ({scannedStudents.length})
                                                  </h3>
                                             </div>
                                        </div>
                                        <div className="divide-y max-h-96 overflow-y-auto">
                                             {scannedStudents.map((student, index) => (
                                                  <div key={student.studentId} className="px-4 py-3 hover:bg-gray-50 flex items-center justify-between">
                                                       <div className="flex items-center gap-4">
                                                            <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-semibold">
                                                                 {index + 1}
                                                            </div>
                                                            <div>
                                                                 <p className="font-medium text-gray-900">{student.studentName}</p>
                                                                 <p className="text-sm text-gray-500">CUI: {student.cui || 'N/A'}</p>
                                                            </div>
                                                       </div>
                                                       <div className="flex items-center gap-4">
                                                            <div className="flex items-center gap-2 text-green-600">
                                                                 <Clock className="w-4 h-4" />
                                                                 <span className="font-medium">{student.entryTime}</span>
                                                            </div>
                                                            <button
                                                                 onClick={() => handleRemoveStudent(student.studentId)}
                                                                 className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                                                                 title="Eliminar"
                                                            >
                                                                 <Trash2 className="w-4 h-4" />
                                                            </button>
                                                       </div>
                                                  </div>
                                             ))}
                                        </div>
                                   </div>
                              )}

                              {scannedStudents.length === 0 && (
                                   <div className="text-center py-12 text-gray-500">
                                        <QrCode className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                        <p className="text-sm">No hay estudiantes escaneados</p>
                                        <p className="text-xs mt-1">Selecciona un aula y comienza a escanear</p>
                                   </div>
                              )}
                         </div>

                         {/* Footer */}
                         <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-end gap-3 rounded-b-lg">
                              <button
                                   onClick={onClose}
                                   disabled={saving}
                                   className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                   Cancelar
                              </button>
                              <button
                                   onClick={handleSaveAll}
                                   disabled={scannedStudents.length === 0 || !selectedClassroom || saving}
                                   className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                              >
                                   {saving ? (
                                        <>
                                             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                             Guardando...
                                        </>
                                   ) : (
                                        <>
                                             <Save className="w-4 h-4" />
                                             Guardar Todos ({scannedStudents.length})
                                        </>
                                   )}
                              </button>
                         </div>
                    </div>
               </div>

               {/* QR Scanner Modal */}
               <QRScannerModal
                    open={showScanner}
                    onClose={() => setShowScanner(false)}
                    onScan={handleQRScan}
               />
          </div>
     );
}
