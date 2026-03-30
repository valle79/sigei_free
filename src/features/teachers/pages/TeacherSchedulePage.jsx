import { useEffect } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { Badge, Card, Table } from "@/shared/components/ui";
import { LoadingScreen } from "@/shared/components/feedback";
import { useTeacherMySchedule } from "../hooks/useTeacherMySchedule";
import {
     ASSIGNMENT_STATUS,
     ASSIGNMENT_STATUS_LABELS,
     formatAssignmentType,
     formatDayOfWeek,
     formatSessionType,
} from "../models/teacherModel";

function getAssignmentBadgeVariant(status) {
     if (status === ASSIGNMENT_STATUS.ACTIVE) return "success";
     if (status === ASSIGNMENT_STATUS.INACTIVE) return "warning";
     if (status === ASSIGNMENT_STATUS.DELETED) return "danger";
     return "gray";
}

function formatDate(dateStr) {
     if (!dateStr) return null;
     const [year, month, day] = dateStr.split("-");
     if (!year || !month || !day) return dateStr;
     return `${day}/${month}/${year}`;
}

export default function TeacherSchedulePage() {
     const { user } = useAuth();
     const teacherUserId = user?.userId;
     const institutionId = user?.institutionId;

     const {
          assignments,
          schedulesByAssignment,
          classroomsMap,
          loading,
          fetchMyAssignments,
     } = useTeacherMySchedule();

     useEffect(() => {
          if (!teacherUserId) return;
          fetchMyAssignments(teacherUserId, institutionId);
     }, [teacherUserId, institutionId, fetchMyAssignments]);

     if (loading && assignments.length === 0) {
          return <LoadingScreen />;
     }

     if (!teacherUserId) {
          return (
               <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-gray-500 text-sm">
                         No se pudo identificar el docente autenticado.
                    </p>
               </div>
          );
     }

     const getScheduleColumns = () => [
          {
               key: "dayOfWeek",
               label: "Día",
               render: (row) => (
                    <span className="font-semibold text-gray-900 uppercase text-xs tracking-wider">
                         {formatDayOfWeek(row.dayOfWeek)}
                    </span>
               ),
          },
          {
               key: "time",
               label: "Horario",
               render: (row) => (
                    <div className="flex items-center text-gray-700">
                         <Clock className="w-4 h-4 mr-2 text-gray-400" />
                         {row.startTime} - {row.endTime}
                    </div>
               ),
          },
          {
               key: "classroom",
               label: "Aula asignada",
               render: (row) => {
                    const classroomName = classroomsMap[row.classroomId]?.classroomName;
                    const classroomAge = classroomsMap[row.classroomId]?.classroomAge;
                    const displayName = classroomName ? `${classroomName} (${classroomAge || ''})` : "Aula sin nombre";
                    return (
                         <div className="flex items-center text-gray-700">
                              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                              {displayName}
                         </div>
                    );
               },
          },
          {
               key: "sessionType",
               label: "Tipo de sesión",
               render: (row) => (
                    <Badge variant="gray" className="text-xs bg-gray-100 text-gray-700">
                         {formatSessionType(row.sessionType)}
                    </Badge>
               ),
          },
     ];

     return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                    <div>
                         <h1 className="text-2xl font-bold tracking-tight text-[#1a365d]">Mi Horario y Asignaciones</h1>
                         <p className="text-gray-500 text-sm mt-1">
                              Consulta tus asignaciones vigentes y horarios programados
                         </p>
                    </div>
                    <div className="flex items-center bg-blue-50 rounded-lg px-4 py-2 border border-blue-100">
                         <CalendarDays className="w-5 h-5 mr-2 text-blue-600" />
                         <span className="font-medium text-sm text-blue-900">{assignments.length} Asignaciones</span>
                    </div>
               </div>

               {assignments.length === 0 ? (
                    <Card padding="p-8" className="text-center shadow-sm border-dashed border-2 border-gray-200 bg-gray-50/50">
                         <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 mb-4">
                              <CalendarDays className="h-8 w-8 text-gray-400" />
                         </div>
                         <h3 className="text-base font-semibold text-gray-900 mb-1">Sin asignaciones</h3>
                         <p className="text-sm text-gray-500 max-w-sm mx-auto">
                              No tienes asignaciones registradas para este periodo.
                         </p>
                    </Card>
               ) : (
                    <div className="space-y-8">
                         {assignments.map((assignment) => {
                              const schedules = (schedulesByAssignment[assignment.id] || []).map((s) => ({
                                   ...s,
                                   classroomId: s.classroomId || assignment.classroomId,
                              }));
                              const isActive = assignment.status === ASSIGNMENT_STATUS.ACTIVE;

                              return (
                                   <div
                                        key={assignment.id}
                                        className={`overflow-hidden rounded-xl border bg-white shadow-sm ${isActive ? 'border-gray-200' : 'border-gray-200 opacity-80'}`}
                                   >
                                        <div className={`px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b ${isActive ? 'bg-emerald-50/30' : 'bg-gray-50'}`}>
                                             <div>
                                                  <div className="flex items-center gap-3 mb-1">
                                                       <h2 className="text-lg font-bold text-[#1a365d]">
                                                            {formatAssignmentType(assignment.assignmentType)}
                                                       </h2>
                                                       <Badge variant="gray" className="text-xs font-semibold">
                                                            {assignment.academicYear || "Sin año"}
                                                       </Badge>
                                                       <Badge variant={getAssignmentBadgeVariant(assignment.status)} className="text-xs">
                                                            {ASSIGNMENT_STATUS_LABELS[assignment.status] || assignment.status || "-"}
                                                       </Badge>
                                                  </div>
                                                  <p className="text-sm text-gray-500 font-medium">
                                                       Período: {formatDate(assignment.startDate) || "-"} a {formatDate(assignment.endDate) || "-"}
                                                  </p>
                                             </div>
                                        </div>

                                        <div className="p-0">
                                             <Table
                                                  columns={getScheduleColumns()}
                                                  data={schedules}
                                                  emptyMessage="No hay horarios definidos para esta asignación."
                                             />
                                        </div>
                                   </div>
                              );
                         })}
                    </div>
               )}
          </div>
     );
}
