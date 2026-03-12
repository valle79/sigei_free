import { useEffect } from "react";
import { CalendarDays, ClipboardList } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { Badge, Card } from "@/shared/components/ui";
import { LoadingScreen } from "@/shared/components/feedback";
import { useTeacherMySchedule } from "../hooks/useTeacherMySchedule";
import {
     ASSIGNMENT_STATUS,
     ASSIGNMENT_STATUS_LABELS,
     formatAssignmentType,
     formatDayOfWeek,
} from "../models/teacherModel";

function getAssignmentBadgeVariant(status) {
     if (status === ASSIGNMENT_STATUS.ACTIVE) return "success";
     if (status === ASSIGNMENT_STATUS.INACTIVE) return "warning";
     if (status === ASSIGNMENT_STATUS.DELETED) return "danger";
     return "gray";
}

export default function TeacherSchedulePage() {
     const { user } = useAuth();
     const teacherUserId = user?.userId;

     const {
          assignments,
          schedulesByAssignment,
          loading,
          fetchMyAssignments,
     } = useTeacherMySchedule();

     useEffect(() => {
          if (!teacherUserId) return;
          fetchMyAssignments(teacherUserId);
     }, [teacherUserId, fetchMyAssignments]);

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

     return (
          <div className="space-y-6">
               <div>
                    <h1 className="text-2xl font-bold text-gray-900">Mi horario y asignaciones</h1>
                    <p className="text-sm text-gray-500">
                         Vista de solo lectura de sus asignaciones vigentes.
                    </p>
               </div>

               {assignments.length === 0 ? (
                    <Card padding="p-6">
                         <p className="text-sm text-gray-500">
                              Aun no tiene asignaciones registradas.
                         </p>
                    </Card>
               ) : (
                    assignments.map((assignment) => {
                         const schedules = schedulesByAssignment[assignment.id] || [];

                         return (
                              <Card key={assignment.id} padding="p-5" className="space-y-4">
                                   <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                             <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                                                  <ClipboardList className="w-4 h-4 text-indigo-600" />
                                                  {formatAssignmentType(assignment.assignmentType)} - {assignment.academicYear || "Sin anio"}
                                             </h2>
                                             <p className="text-sm text-gray-500">
                                                  Periodo: {assignment.startDate || "-"} a {assignment.endDate || "-"}
                                             </p>
                                        </div>
                                        <Badge variant={getAssignmentBadgeVariant(assignment.status)}>
                                             {ASSIGNMENT_STATUS_LABELS[assignment.status] || assignment.status || "-"}
                                        </Badge>
                                   </div>

                                   <div className="space-y-2">
                                        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                             <CalendarDays className="w-4 h-4 text-emerald-600" />
                                             Horarios
                                        </h3>

                                        {schedules.length === 0 ? (
                                             <p className="text-sm text-gray-500">No hay horarios registrados para esta asignacion.</p>
                                        ) : (
                                             <div className="space-y-2">
                                                  {schedules.map((item) => (
                                                       <div
                                                            key={item.id}
                                                            className="rounded-lg border border-gray-200 px-3 py-2"
                                                       >
                                                            <p className="text-sm font-medium text-gray-900">
                                                                 {formatDayOfWeek(item.dayOfWeek)} - {item.startTime} a {item.endTime}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                 Aula: {item.classroomId} | Sesion: {item.sessionType}
                                                            </p>
                                                       </div>
                                                  ))}
                                             </div>
                                        )}
                                   </div>
                              </Card>
                         );
                    })
               )}
          </div>
     );
}
