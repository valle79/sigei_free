import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ClipboardList, RefreshCw, QrCode, ScanLine, LayoutGrid, Table } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useAttendance } from "../hooks/useAttendance";
import { attendanceService } from "../services/attendanceService";
import AttendanceTable from "../components/AttendanceTable";
import AttendanceCardsView from "../components/AttendanceCardsView";
import JustifyModal from "../components/JustifyModal";
import PickupModal from "../components/PickupModal";
import QRScannerModal from "../components/QRScannerModal";
import StudentsQRModal from "../components/StudentsQRModal";
import BulkQRScanner from "../components/BulkQRScanner";
import Swal from "sweetalert2";

function Button({ variant = "primary", size = "md", icon: Icon, onClick, loading, children, className = "" }) {
     const variants = {
          primary: "bg-primary-600 hover:bg-primary-700 text-white",
          ghost: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300",
     };
     const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2 text-sm" };

     return (
          <button
               onClick={onClick}
               disabled={loading}
               className={`rounded-lg font-medium transition-colors flex items-center gap-2 ${variants[variant]} ${sizes[size]} ${loading ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
          >
               {Icon && <Icon className="w-4 h-4" />}
               {loading ? "Cargando..." : children}
          </button>
     );
}

function Card({ children, padding = "p-4" }) {
     return <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${padding}`}>{children}</div>;
}

export default function AttendancePage() {
     const { user } = useAuth();
     const navigate = useNavigate();
     const {
          attendances,
          students,
          institutions,
          classrooms,
          loading,
          fetchAll,
          fetchInstitutions,
          fetchClassroomsByInstitution,
          justifyAttendance,
          registerPickup,
          deleteAttendance,
     } = useAttendance(user);

     const [openJustify, setOpenJustify] = useState(false);
     const [openPickup, setOpenPickup] = useState(false);
     const [openQRScanner, setOpenQRScanner] = useState(false);
     const [openStudentsQR, setOpenStudentsQR] = useState(false);
     const [openBulkScanner, setOpenBulkScanner] = useState(false);
     const [selectedAttendance, setSelectedAttendance] = useState(null);
     const [viewMode, setViewMode] = useState("cards"); // "table" o "cards" - por defecto tarjetas
     const [filters, setFilters] = useState({
          date: "",
          institutionId: user?.institutionId ? String(user.institutionId) : "",
          classroomId: "",
          studentId: "",
     });

     useEffect(() => {
          fetchAll();
          fetchInstitutions();
          // Cargar aulas según la institución del usuario
          if (user?.institutionId) {
               fetchClassroomsByInstitution(user.institutionId);
               // Actualizar filtro de institución si no está seteado
               setFilters(prev => ({
                    ...prev,
                    institutionId: String(user.institutionId)
               }));
          }
     }, [fetchAll, fetchInstitutions, fetchClassroomsByInstitution, user?.institutionId]);

     const handleFilterChange = (e) => {
          const { name, value } = e.target;
          setFilters((prev) => ({
               ...prev,
               [name]: value,
          }));

          if (name === "institutionId" && value) {
               fetchClassroomsByInstitution(value);
          }
     };

     const handleOpenForm = () => {
          navigate("/auxiliar/asistencia/nuevo");
     };

     const handleOpenQRScanner = () => {
          setOpenQRScanner(true);
     };

     const handleCloseQRScanner = () => {
          setOpenQRScanner(false);
     };

     const handleQRScan = (data) => {
          // Navigate to new attendance page with pre-filled student data
          if (data.studentId) {
               navigate("/auxiliar/asistencia/nuevo", { state: { studentId: data.studentId } });
          }
     };

     const handleOpenStudentsQR = () => {
          setOpenStudentsQR(true);
     };

     const handleCloseStudentsQR = () => {
          setOpenStudentsQR(false);
     };

     const handleOpenBulkScanner = () => {
          setOpenBulkScanner(true);
     };

     const handleCloseBulkScanner = () => {
          setOpenBulkScanner(false);
     };

     const handleSaveBulkAttendance = async (attendanceRecords) => {
          try {
               // Guardar todos los registros usando el servicio
               const promises = attendanceRecords.map(record => 
                    attendanceService.create(record)
               );
               
               await Promise.all(promises);
               
               // Mostrar alerta de éxito
               await Swal.fire({
                    title: "¡Registros guardados!",
                    text: `Se guardaron ${attendanceRecords.length} registro(s) correctamente`,
                    icon: "success",
                    confirmButtonText: "Entendido",
                    confirmButtonColor: "#3b82f6",
                    customClass: {
                         popup: 'rounded-lg',
                         title: 'text-lg font-semibold',
                         confirmButton: 'px-5 py-2.5 rounded-lg font-medium'
                    }
               });
               
               fetchAll();
          } catch (error) {
               console.error("Error saving bulk attendance:", error);
               
               // Mostrar alerta de error
               Swal.fire({
                    title: "Error al guardar",
                    text: "No se pudieron guardar los registros. Intenta nuevamente.",
                    icon: "error",
                    confirmButtonText: "Entendido",
                    confirmButtonColor: "#3b82f6",
                    customClass: {
                         popup: 'rounded-lg',
                         title: 'text-lg font-semibold',
                         confirmButton: 'px-5 py-2.5 rounded-lg font-medium'
                    }
               });
               
               throw error;
          }
     };

     const handleOpenJustify = (attendance) => {
          setSelectedAttendance(attendance);
          setOpenJustify(true);
     };

     const handleCloseJustify = () => {
          setOpenJustify(false);
          setSelectedAttendance(null);
     };

     const handleSubmitJustify = async (formData) => {
          try {
               await justifyAttendance(selectedAttendance.id, formData);
               handleCloseJustify();
               fetchAll();
          } catch (error) {
               console.error("Error justifying attendance:", error);
          }
     };

     const handleOpenPickup = (attendance) => {
          setSelectedAttendance(attendance);
          setOpenPickup(true);
     };

     const handleClosePickup = () => {
          setOpenPickup(false);
          setSelectedAttendance(null);
     };

     const handleSubmitPickup = async (formData) => {
          try {
               await registerPickup(selectedAttendance.id, formData);
               handleClosePickup();
               fetchAll();
          } catch (error) {
               console.error("Error registering pickup:", error);
          }
     };

     const handleDelete = async (id) => {
          try {
               await deleteAttendance(id);
               fetchAll();
          } catch (error) {
               console.error("Error deleting attendance:", error);
          }
     };

     const filteredAttendances = attendances.filter((attendance) => {
          if (filters.date && attendance.attendanceDate !== filters.date) return false;
          if (filters.institutionId && attendance.institutionId !== filters.institutionId) return false;
          if (filters.classroomId && attendance.classroomId !== filters.classroomId) return false;
          if (filters.studentId && attendance.studentId !== filters.studentId) return false;
          return true;
     });

     if (loading && attendances.length === 0) {
          return (
               <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
               </div>
          );
     }

     return (
          <div className="space-y-5 p-6">
               {/* Header */}
               <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                         <h1 className="text-2xl font-bold text-gray-900">Gestión de Asistencia</h1>
                         <p className="text-sm text-gray-600 mt-0.5">Control y registro de asistencia estudiantil</p>
                    </div>
                    <div className="flex items-center gap-2">
                         <button
                              onClick={fetchAll}
                              disabled={loading}
                              className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                              title="Actualizar"
                         >
                              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                         </button>
                         <Button variant="ghost" icon={QrCode} onClick={handleOpenStudentsQR} size="sm">
                              Estudiantes
                         </Button>
                         <Button variant="ghost" icon={ScanLine} onClick={handleOpenBulkScanner} size="sm">
                              Escaneo Masivo
                         </Button>
                         <Button variant="primary" icon={Plus} onClick={() => handleOpenForm()} size="sm">
                              Registrar
                         </Button>
                         
                         {/* View Toggle */}
                         <div className="flex border border-gray-300 rounded-lg overflow-hidden ml-2">
                              <button
                                   onClick={() => setViewMode("cards")}
                                   className={`p-2 transition-colors ${
                                        viewMode === "cards"
                                             ? "bg-primary-600 text-white"
                                             : "bg-white text-gray-700 hover:bg-gray-50"
                                   }`}
                                   title="Vista de tarjetas"
                              >
                                   <LayoutGrid className="w-4 h-4" />
                              </button>
                              <button
                                   onClick={() => setViewMode("table")}
                                   className={`p-2 transition-colors border-l border-gray-300 ${
                                        viewMode === "table"
                                             ? "bg-primary-600 text-white"
                                             : "bg-white text-gray-700 hover:bg-gray-50"
                                   }`}
                                   title="Vista de tabla"
                              >
                                   <Table className="w-4 h-4" />
                              </button>
                         </div>
                    </div>
               </div>

               {/* Filters */}
               <Card padding="p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                         <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Fecha</label>
                              <input
                                   type="date"
                                   name="date"
                                   value={filters.date}
                                   onChange={handleFilterChange}
                                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                              />
                         </div>
                         <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Institución</label>
                              <select
                                   name="institutionId"
                                   value={filters.institutionId}
                                   onChange={handleFilterChange}
                                   disabled={!!user?.institutionId}
                                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                              >
                                   <option value="">Todas</option>
                                   {institutions.map((institution) => (
                                        <option key={institution.id} value={institution.id}>
                                             {institution.name}
                                        </option>
                                   ))}
                              </select>
                         </div>
                         <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Aula</label>
                              <select
                                   name="classroomId"
                                   value={filters.classroomId}
                                   onChange={handleFilterChange}
                                   disabled={!filters.institutionId}
                                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white disabled:bg-gray-100"
                              >
                                   <option value="">Todas</option>
                                   {classrooms.map((classroom) => (
                                        <option key={classroom.id} value={classroom.id}>
                                             {classroom.classroomName}
                                        </option>
                                   ))}
                              </select>
                         </div>
                         <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Estudiante</label>
                              <select
                                   name="studentId"
                                   value={filters.studentId}
                                   onChange={handleFilterChange}
                                   className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                              >
                                   <option value="">Todos</option>
                                   {students.map((student) => (
                                        <option key={student.id} value={student.id}>
                                             {student.firstName} {student.lastName}
                                        </option>
                                   ))}
                              </select>
                         </div>
                    </div>
               </Card>

               {/* Results */}
               <div>
                    {filteredAttendances.length === 0 ? (
                         <Card padding="p-12">
                              <div className="text-center">
                                   <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                   <h3 className="text-base font-semibold text-gray-900 mb-1">No hay registros</h3>
                                   <p className="text-sm text-gray-500 mb-4">Comienza registrando la asistencia de los estudiantes</p>
                                   <Button variant="primary" onClick={() => handleOpenForm()} size="sm">Registrar asistencia</Button>
                              </div>
                         </Card>
                    ) : viewMode === "table" ? (
                         <AttendanceTable
                              attendances={filteredAttendances}
                              onDelete={handleDelete}
                              onJustify={handleOpenJustify}
                              onPickup={handleOpenPickup}
                         />
                    ) : (
                         <AttendanceCardsView attendances={filteredAttendances} />
                    )}
               </div>

               <JustifyModal
                    open={openJustify}
                    onClose={handleCloseJustify}
                    onSubmit={handleSubmitJustify}
                    attendance={selectedAttendance}
               />

               <PickupModal
                    open={openPickup}
                    onClose={handleClosePickup}
                    onSubmit={handleSubmitPickup}
                    attendance={selectedAttendance}
               />

               <QRScannerModal
                    open={openQRScanner}
                    onClose={handleCloseQRScanner}
                    onScan={handleQRScan}
               />

               <StudentsQRModal
                    open={openStudentsQR}
                    onClose={handleCloseStudentsQR}
                    students={students}
               />

               <BulkQRScanner
                    open={openBulkScanner}
                    onClose={handleCloseBulkScanner}
                    students={students}
                    classrooms={classrooms}
                    onSave={handleSaveBulkAttendance}
                    currentUser={user}
               />
          </div>
     );
}
