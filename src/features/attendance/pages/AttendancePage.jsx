import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ClipboardList, RefreshCw } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useAttendance } from "../hooks/useAttendance";
import AttendanceTable from "../components/AttendanceTable";
import JustifyModal from "../components/JustifyModal";
import PickupModal from "../components/PickupModal";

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
     const [selectedAttendance, setSelectedAttendance] = useState(null);
     const [filters, setFilters] = useState({
          date: "",
          institutionId: "",
          classroomId: "",
          studentId: "",
     });

     useEffect(() => {
          fetchAll();
          fetchInstitutions();
          // Cargar aulas según la institución del usuario
          if (user?.institutionId) {
               fetchClassroomsByInstitution(user.institutionId);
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
          <div className="space-y-6 p-6">
               {/* Header */}
               <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                         <div className="p-3 bg-primary-100 rounded-xl">
                              <ClipboardList className="w-6 h-6 text-primary-600" />
                         </div>
                         <div>
                              <h1 className="text-xl font-bold text-gray-900">Gestión de Asistencia</h1>
                              <p className="text-sm text-gray-500">Control y registro de asistencia estudiantil</p>
                         </div>
                    </div>
                    <div className="flex gap-2">
                         <Button variant="ghost" icon={RefreshCw} onClick={fetchAll} loading={loading}>
                              Actualizar
                         </Button>
                         <Button variant="primary" icon={Plus} onClick={() => handleOpenForm()}>
                              Registrar Asistencia
                         </Button>
                    </div>
               </div>

               {/* Filters */}
               <Card>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                         <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                              <input
                                   type="date"
                                   name="date"
                                   value={filters.date}
                                   onChange={handleFilterChange}
                                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                              />
                         </div>
                         <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Institución</label>
                              <select
                                   name="institutionId"
                                   value={filters.institutionId}
                                   onChange={handleFilterChange}
                                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
                              <label className="block text-sm font-medium text-gray-700 mb-1">Aula</label>
                              <select
                                   name="classroomId"
                                   value={filters.classroomId}
                                   onChange={handleFilterChange}
                                   disabled={!filters.institutionId}
                                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100"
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
                              <label className="block text-sm font-medium text-gray-700 mb-1">Estudiante</label>
                              <select
                                   name="studentId"
                                   value={filters.studentId}
                                   onChange={handleFilterChange}
                                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
                                   <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                                        <ClipboardList className="w-8 h-8 text-gray-400" />
                                   </div>
                                   <h3 className="text-lg font-medium text-gray-900 mb-2">No hay registros de asistencia</h3>
                                   <p className="text-sm text-gray-500 mb-6">Comienza registrando la asistencia de los estudiantes.</p>
                                   <Button variant="primary" onClick={() => handleOpenForm()}>Registrar primera asistencia</Button>
                              </div>
                         </Card>
                    ) : (
                         <AttendanceTable
                              attendances={filteredAttendances}
                              onDelete={handleDelete}
                              onJustify={handleOpenJustify}
                              onPickup={handleOpenPickup}
                         />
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
          </div>
     );
}
