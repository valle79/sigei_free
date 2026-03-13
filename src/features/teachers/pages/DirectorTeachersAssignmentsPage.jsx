import { useEffect, useMemo, useState } from "react";
import {
     CalendarDays,
     ClipboardList,
     Plus,
     RefreshCw,
     RotateCcw,
     Trash2,
     UserPlus,
     Users,
} from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { SearchInput } from "@/shared/components/form";
import { Badge, Button, Card, Input, Modal, Select, Table } from "@/shared/components/ui";
import { LoadingScreen, alertWarning } from "@/shared/components/feedback";
import {
     filterDocumentInput,
     filterDigitsOnly,
     filterNameInput,
     filterPhoneInput,
     getDocumentError,
     isRequired,
     isValidDocumentNumber,
     isValidEmail,
     isValidName,
     isValidPhone,
} from "@/core/utils/validators";
import { useTeacherAssignments } from "../hooks/useTeacherAssignments";
import {
     ASSIGNMENT_STATUS,
     ASSIGNMENT_STATUS_LABELS,
     ASSIGNMENT_TYPE_OPTIONS,
     DAY_OF_WEEK_OPTIONS,
     SESSION_TYPE_OPTIONS,
     TEACHER_STATUS,
     TEACHER_STATUS_LABELS,
     createEmptyAssignment,
     createEmptyTeacherUser,
     formatAssignmentType,
     formatDayOfWeek,
} from "../models/teacherModel";

function getTeacherBadgeVariant(status) {
     if (status === TEACHER_STATUS.ACTIVE) return "success";
     if (status === TEACHER_STATUS.INACTIVE) return "warning";
     return "gray";
}

function getAssignmentBadgeVariant(status) {
     if (status === ASSIGNMENT_STATUS.ACTIVE) return "success";
     if (status === ASSIGNMENT_STATUS.INACTIVE) return "warning";
     if (status === ASSIGNMENT_STATUS.DELETED) return "danger";
     return "gray";
}

function toMinutes(timeValue) {
     const [hours, minutes] = String(timeValue || "").split(":").map(Number);
     if (Number.isNaN(hours) || Number.isNaN(minutes)) {
          return null;
     }
     return hours * 60 + minutes;
}

function hasTimeOverlap(startA, endA, startB, endB) {
     const aStart = toMinutes(startA);
     const aEnd = toMinutes(endA);
     const bStart = toMinutes(startB);
     const bEnd = toMinutes(endB);

     if ([aStart, aEnd, bStart, bEnd].some((value) => value === null)) {
          return false;
     }

     return bStart < aEnd && bEnd > aStart;
}

function getAcademicYearBounds(academicYear) {
     if (!/^\d{4}$/.test(String(academicYear || ""))) {
          return null;
     }

     return {
          minDate: `${academicYear}-03-01`,
          maxDate: `${academicYear}-12-31`,
     };
}

export default function DirectorTeachersAssignmentsPage() {
     const { user } = useAuth();
     const institutionId = user?.institutionId;
     const [defaultAcademicYear] = useState(() => String(new Date().getFullYear()));

     const {
          teachers,
          assignments,
          institutionClassrooms,
          assignmentClassrooms,
          assignmentSchedules,
          selectedAssignmentId,
          loading,
          fetchTeachers,
          fetchAssignments,
          fetchInstitutionClassrooms,
          fetchAssignmentDetails,
          createTeacher,
          createAssignment,
          deleteAssignment,
          restoreAssignment,
          assignClassroom,
          removeClassroom,
          addSchedule,
     } = useTeacherAssignments(institutionId);

     const [teacherModalOpen, setTeacherModalOpen] = useState(false);
     const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
     const [teacherSearch, setTeacherSearch] = useState("");
     const [assignmentSearch, setAssignmentSearch] = useState("");
     const [teacherErrors, setTeacherErrors] = useState({});
     const [assignmentErrors, setAssignmentErrors] = useState({});

     const [teacherForm, setTeacherForm] = useState(createEmptyTeacherUser(institutionId));
     const [assignmentForm, setAssignmentForm] = useState(
          createEmptyAssignment("", institutionId, defaultAcademicYear)
     );

     const [selectedClassroomId, setSelectedClassroomId] = useState("");
     const [isPrimaryClassroom, setIsPrimaryClassroom] = useState(false);

     const [scheduleForm, setScheduleForm] = useState({
          classroomId: "",
          dayOfWeek: "MONDAY",
          startTime: "08:00",
          endTime: "09:00",
          sessionType: "REGULAR",
     });

     useEffect(() => {
          if (!institutionId) return;
          Promise.all([
               fetchTeachers(),
               fetchAssignments(),
               fetchInstitutionClassrooms(),
          ]);
     }, [institutionId, fetchTeachers, fetchAssignments, fetchInstitutionClassrooms]);

     const academicYearBounds = useMemo(
          () => getAcademicYearBounds(assignmentForm.academicYear),
          [assignmentForm.academicYear]
     );

     const teachersById = useMemo(() => {
          const map = new Map();
          teachers.forEach((teacher) => map.set(teacher.id, teacher));
          return map;
     }, [teachers]);

     const filteredTeachers = useMemo(() => {
          const term = teacherSearch.trim().toLowerCase();
          if (!term) return teachers;
          return teachers.filter((teacher) => {
               return (
                    teacher.fullName.toLowerCase().includes(term) ||
                    teacher.documentNumber.toLowerCase().includes(term) ||
                    teacher.userName.toLowerCase().includes(term)
               );
          });
     }, [teachers, teacherSearch]);

     const activeTeachers = useMemo(() => {
          return teachers.filter((teacher) => teacher.status === TEACHER_STATUS.ACTIVE);
     }, [teachers]);

     const filteredAssignments = useMemo(() => {
          const term = assignmentSearch.trim().toLowerCase();
          if (!term) return assignments;
          return assignments.filter((assignment) => {
               const teacherName = teachersById.get(assignment.teacherUserId)?.fullName || "";
               return (
                    teacherName.toLowerCase().includes(term) ||
                    String(assignment.academicYear || "").toLowerCase().includes(term) ||
                    String(assignment.assignmentType || "").toLowerCase().includes(term)
               );
          });
     }, [assignments, assignmentSearch, teachersById]);

     const selectedAssignment = assignments.find((assignment) => assignment.id === selectedAssignmentId) || null;

     const assignedClassroomOptions = assignmentClassrooms.map((item) => {
          const classroom = institutionClassrooms.find((entry) => entry.id === item.classroomId);
          return {
               value: item.classroomId,
               label: classroom ? `${classroom.name} (${classroom.age})` : item.classroomId,
          };
     });

     const availableClassroomOptions = institutionClassrooms
          .filter((classroom) => classroom.status === "ACTIVE" || classroom.status === "A")
          .map((classroom) => ({
               value: classroom.id,
               label: `${classroom.name} (${classroom.age})`,
          }));

     const teacherColumns = [
          {
               key: "fullName",
               label: "Docente",
               render: (row) => (
                    <div>
                         <p className="font-medium text-gray-900">{row.fullName || "-"}</p>
                         <p className="text-xs text-gray-500">{row.email || row.userName || "Sin correo"}</p>
                    </div>
               ),
          },
          {
               key: "documentNumber",
               label: "Documento",
               render: (row) => `${row.documentType || "-"} ${row.documentNumber || "-"}`,
          },
          {
               key: "phone",
               label: "Telefono",
               render: (row) => row.phone || "-",
          },
          {
               key: "status",
               label: "Estado",
               render: (row) => (
                    <Badge variant={getTeacherBadgeVariant(row.status)}>
                         {TEACHER_STATUS_LABELS[row.status] || row.status || "-"}
                    </Badge>
               ),
          },
     ];

     const assignmentColumns = [
          {
               key: "teacherUserId",
               label: "Docente",
               render: (row) => (
                    <span className="font-medium text-gray-900">
                         {teachersById.get(row.teacherUserId)?.fullName || row.teacherUserId}
                    </span>
               ),
          },
          {
               key: "assignmentType",
               label: "Tipo",
               render: (row) => formatAssignmentType(row.assignmentType),
          },
          {
               key: "academicYear",
               label: "Año",
               render: (row) => row.academicYear || "-",
          },
          {
               key: "period",
               label: "Periodo",
               render: (row) => `${row.startDate || "-"} - ${row.endDate || "-"}`,
          },
          {
               key: "status",
               label: "Estado",
               render: (row) => (
                    <Badge variant={getAssignmentBadgeVariant(row.status)}>
                         {ASSIGNMENT_STATUS_LABELS[row.status] || row.status || "-"}
                    </Badge>
               ),
          },
          {
               key: "actions",
               label: "Acciones",
               render: (row) => (
                    <div className="flex items-center gap-2">
                         <Button
                              size="sm"
                              variant="outline"
                              onClick={(event) => {
                                   event.stopPropagation();
                                   fetchAssignmentDetails(row.id);
                              }}
                         >
                              Gestionar
                         </Button>
                         {row.status === ASSIGNMENT_STATUS.DELETED ? (
                              <Button
                                   size="sm"
                                   variant="ghost"
                                   icon={RotateCcw}
                                   onClick={(event) => {
                                        event.stopPropagation();
                                        restoreAssignment(row.id);
                                   }}
                              >
                                   Restaurar
                              </Button>
                         ) : (
                              <Button
                                   size="sm"
                                   variant="ghost"
                                   icon={Trash2}
                                   onClick={(event) => {
                                        event.stopPropagation();
                                        deleteAssignment(row.id);
                                   }}
                              >
                                   Eliminar
                              </Button>
                         )}
                    </div>
               ),
          },
     ];

     async function handleRefreshAll() {
          await Promise.all([
               fetchTeachers(),
               fetchAssignments(),
               fetchInstitutionClassrooms(),
          ]);
          if (selectedAssignmentId) {
               await fetchAssignmentDetails(selectedAssignmentId);
          }
     }

     function openTeacherModal() {
          setTeacherForm(createEmptyTeacherUser(institutionId));
          setTeacherErrors({});
          setTeacherModalOpen(true);
     }

     function closeTeacherModal() {
          setTeacherModalOpen(false);
          setTeacherErrors({});
     }

     function openAssignmentModal() {
          setAssignmentForm(createEmptyAssignment("", institutionId, defaultAcademicYear));
          setAssignmentErrors({});
          setAssignmentModalOpen(true);
     }

     function closeAssignmentModal() {
          setAssignmentModalOpen(false);
          setAssignmentErrors({});
     }

     function handleTeacherFieldChange(field, value) {
          setTeacherForm((prev) => ({ ...prev, [field]: value }));
          if (teacherErrors[field]) {
               setTeacherErrors((prev) => ({ ...prev, [field]: undefined }));
          }
     }

     function handleTeacherDocumentTypeChange(value) {
          setTeacherForm((prev) => ({
               ...prev,
               documentType: value,
               documentNumber: "",
          }));
          setTeacherErrors((prev) => ({
               ...prev,
               documentType: undefined,
               documentNumber: undefined,
          }));
     }

     function handleAssignmentFieldChange(field, value) {
          setAssignmentForm((prev) => ({ ...prev, [field]: value }));
          setAssignmentErrors((prev) => {
               if (field === "startDate" || field === "endDate" || field === "academicYear") {
                    return {
                         ...prev,
                         startDate: undefined,
                         endDate: undefined,
                         academicYear: undefined,
                    };
               }

               if (prev[field]) {
                    return { ...prev, [field]: undefined };
               }

               return prev;
          });
     }

     function validateTeacherForm() {
          const newErrors = {};

          if (!isRequired(teacherForm.firstName)) {
               newErrors.firstName = "Nombres requeridos";
          } else if (!isValidName(teacherForm.firstName)) {
               newErrors.firstName = "Solo se permiten letras y espacios";
          }

          if (!isRequired(teacherForm.lastName)) {
               newErrors.lastName = "Apellido paterno requerido";
          } else if (!isValidName(teacherForm.lastName)) {
               newErrors.lastName = "Solo se permiten letras y espacios";
          }

          if (!isRequired(teacherForm.motherLastName)) {
               newErrors.motherLastName = "Apellido materno requerido";
          } else if (!isValidName(teacherForm.motherLastName)) {
               newErrors.motherLastName = "Solo se permiten letras y espacios";
          }

          if (!isRequired(teacherForm.documentType)) {
               newErrors.documentType = "Tipo de documento requerido";
          }

          if (!isRequired(teacherForm.documentNumber)) {
               newErrors.documentNumber = "Número de documento requerido";
          } else if (!isValidDocumentNumber(teacherForm.documentType, teacherForm.documentNumber)) {
               newErrors.documentNumber = getDocumentError(teacherForm.documentType);
          }

          if (!isRequired(teacherForm.phone)) {
               newErrors.phone = "Teléfono requerido";
          } else if (!isValidPhone(teacherForm.phone)) {
               newErrors.phone = "Teléfono inválido (9 dígitos y empieza con 9)";
          }

          if (teacherForm.email && teacherForm.email.trim() && !isValidEmail(teacherForm.email)) {
               newErrors.email = "Correo electrónico inválido";
          }

          setTeacherErrors(newErrors);
          return Object.keys(newErrors).length === 0;
     }

     function validateAssignmentForm() {
          const newErrors = {};

          if (!isRequired(assignmentForm.teacherUserId)) {
               newErrors.teacherUserId = "Debe seleccionar un docente";
          }

          if (!isRequired(assignmentForm.startDate)) {
               newErrors.startDate = "Fecha de inicio requerida";
          }

          if (!isRequired(assignmentForm.endDate)) {
               newErrors.endDate = "Fecha de fin requerida";
          }

          if (
               assignmentForm.startDate &&
               assignmentForm.endDate &&
               assignmentForm.startDate > assignmentForm.endDate
          ) {
               newErrors.endDate = "La fecha de fin debe ser mayor o igual a la fecha de inicio";
          }

          if (!isRequired(assignmentForm.academicYear)) {
               newErrors.academicYear = "Año académico requerido";
          } else if (!/^\d{4}$/.test(assignmentForm.academicYear)) {
               newErrors.academicYear = "Debe ingresar un año válido (4 dígitos)";
          }

          const academicYearBounds = getAcademicYearBounds(assignmentForm.academicYear);

          const startYear = assignmentForm.startDate?.split("-")[0];
          const endYear = assignmentForm.endDate?.split("-")[0];
          if (assignmentForm.academicYear && startYear && startYear !== assignmentForm.academicYear) {
               newErrors.startDate = "La fecha de inicio debe pertenecer al año académico";
          }

          if (assignmentForm.academicYear && endYear && endYear !== assignmentForm.academicYear) {
               newErrors.endDate = "La fecha de fin debe pertenecer al año académico";
          }

          if (academicYearBounds && assignmentForm.startDate && assignmentForm.startDate < academicYearBounds.minDate) {
               newErrors.startDate = "En inicial, el periodo lectivo inicia en marzo";
          }

          if (academicYearBounds && assignmentForm.endDate && assignmentForm.endDate > academicYearBounds.maxDate) {
               newErrors.endDate = "En inicial, el periodo lectivo finaliza en diciembre";
          }

          setAssignmentErrors(newErrors);
          return Object.keys(newErrors).length === 0;
     }

     async function handleSubmitTeacher(event) {
          event.preventDefault();

          if (!validateTeacherForm()) return;

          await createTeacher(teacherForm);
          setTeacherModalOpen(false);
          setTeacherForm(createEmptyTeacherUser(institutionId));
          setTeacherErrors({});
     }

     async function handleSubmitAssignment(event) {
          event.preventDefault();

          if (!validateAssignmentForm()) return;

          if (assignmentForm.startDate && assignmentForm.endDate && assignmentForm.startDate > assignmentForm.endDate) {
               alertWarning("La fecha de inicio no puede ser mayor a la fecha de fin");
               return;
          }

          await createAssignment(assignmentForm);
          setAssignmentModalOpen(false);
          setAssignmentForm(createEmptyAssignment("", institutionId, defaultAcademicYear));
          setAssignmentErrors({});
     }

     async function handleAssignClassroom(event) {
          event.preventDefault();
          if (!selectedAssignmentId || !selectedClassroomId) return;

          const alreadyAssigned = assignmentClassrooms.some((item) => item.classroomId === selectedClassroomId);
          if (alreadyAssigned) {
               alertWarning("El aula ya esta asignada a esta asignacion");
               return;
          }

          await assignClassroom(selectedAssignmentId, {
               classroomId: selectedClassroomId,
               isPrimary: isPrimaryClassroom,
          });

          setSelectedClassroomId("");
          setIsPrimaryClassroom(false);
     }

     async function handleAddSchedule(event) {
          event.preventDefault();
          if (!selectedAssignmentId || !scheduleForm.classroomId) return;

          const start = toMinutes(scheduleForm.startTime);
          const end = toMinutes(scheduleForm.endTime);
          if (start === null || end === null) {
               alertWarning("Formato de hora invalido");
               return;
          }

          if (start >= end) {
               alertWarning("La hora de inicio debe ser menor que la hora de fin");
               return;
          }

          const hasLocalConflict = assignmentSchedules.some((existing) => {
               return (
                    existing.dayOfWeek === scheduleForm.dayOfWeek &&
                    hasTimeOverlap(existing.startTime, existing.endTime, scheduleForm.startTime, scheduleForm.endTime)
               );
          });

          if (hasLocalConflict) {
               alertWarning("Conflicto de horario: el docente ya tiene una clase en ese rango");
               return;
          }

          await addSchedule(selectedAssignmentId, scheduleForm);
          setScheduleForm((prev) => ({
               ...prev,
               startTime: "08:00",
               endTime: "09:00",
          }));
     }

     if (loading && !teachers.length && !assignments.length) {
          return <LoadingScreen />;
     }

     if (!institutionId) {
          return (
               <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-gray-500 text-sm">
                         No se encontro una institucion asociada a su cuenta.
                    </p>
               </div>
          );
     }

     return (
          <div className="space-y-6">
               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                         <h1 className="text-2xl font-bold text-gray-900">Gestion docente y asignaciones</h1>
                         <p className="text-sm text-gray-500">
                              Cree docentes y administre sus asignaciones, aulas y horarios.
                         </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                         <Button variant="ghost" icon={RefreshCw} onClick={handleRefreshAll}>
                              Actualizar
                         </Button>
                         <Button variant="outline" icon={UserPlus} onClick={openTeacherModal}>
                              Nuevo docente
                         </Button>
                         <Button variant="primary" icon={Plus} onClick={openAssignmentModal}>
                              Nueva asignacion
                         </Button>
                    </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card padding="p-4">
                         <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-sky-100">
                                   <Users className="w-5 h-5 text-sky-700" />
                              </div>
                              <div>
                                   <p className="text-xs text-gray-500">Docentes</p>
                                   <p className="text-xl font-semibold text-gray-900">{teachers.length}</p>
                              </div>
                         </div>
                    </Card>
                    <Card padding="p-4">
                         <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-indigo-100">
                                   <ClipboardList className="w-5 h-5 text-indigo-700" />
                              </div>
                              <div>
                                   <p className="text-xs text-gray-500">Asignaciones</p>
                                   <p className="text-xl font-semibold text-gray-900">{assignments.length}</p>
                              </div>
                         </div>
                    </Card>
                    <Card padding="p-4">
                         <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-emerald-100">
                                   <CalendarDays className="w-5 h-5 text-emerald-700" />
                              </div>
                              <div>
                                   <p className="text-xs text-gray-500">Aulas registradas</p>
                                   <p className="text-xl font-semibold text-gray-900">{institutionClassrooms.length}</p>
                              </div>
                         </div>
                    </Card>
               </div>

               <Card padding="p-4" className="space-y-3">
                    <h2 className="text-base font-semibold text-gray-900">Docentes de la institucion</h2>
                    <SearchInput
                         value={teacherSearch}
                         onChange={setTeacherSearch}
                         placeholder="Buscar por nombre, documento o username..."
                    />
                    <Table columns={teacherColumns} data={filteredTeachers} emptyMessage="No hay docentes registrados." />
               </Card>

               <Card padding="p-4" className="space-y-3">
                    <h2 className="text-base font-semibold text-gray-900">Asignaciones docentes</h2>
                    <SearchInput
                         value={assignmentSearch}
                         onChange={setAssignmentSearch}
                         placeholder="Buscar por docente, tipo o año..."
                    />
                    <Table
                         columns={assignmentColumns}
                         data={filteredAssignments}
                         onRowClick={(row) => fetchAssignmentDetails(row.id)}
                         emptyMessage="No hay asignaciones registradas."
                    />
               </Card>

               {selectedAssignment && (
                    <Card padding="p-5" className="space-y-6">
                         <div>
                              <h2 className="text-lg font-semibold text-gray-900">Gestion de asignacion</h2>
                              <p className="text-sm text-gray-500">
                                   Docente: {teachersById.get(selectedAssignment.teacherUserId)?.fullName || selectedAssignment.teacherUserId}
                              </p>
                         </div>

                         <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                              <div className="space-y-4">
                                   <h3 className="text-sm font-semibold text-gray-900">Aulas de la asignacion</h3>
                                   <form className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-3" onSubmit={handleAssignClassroom}>
                                        <Select
                                             value={selectedClassroomId}
                                             onChange={(event) => setSelectedClassroomId(event.target.value)}
                                             options={availableClassroomOptions}
                                             placeholder="Seleccione un aula"
                                        />
                                        <label className="inline-flex items-center gap-2 text-sm text-gray-700 px-2">
                                             <input
                                                  type="checkbox"
                                                  checked={isPrimaryClassroom}
                                                  onChange={(event) => setIsPrimaryClassroom(event.target.checked)}
                                             />
                                             Principal
                                        </label>
                                        <Button type="submit" variant="primary">Asignar</Button>
                                   </form>

                                   <div className="space-y-2">
                                        {assignmentClassrooms.length === 0 ? (
                                             <p className="text-sm text-gray-500">Sin aulas asignadas.</p>
                                        ) : (
                                             assignmentClassrooms.map((item) => {
                                                  const classroom = institutionClassrooms.find((entry) => entry.id === item.classroomId);
                                                  return (
                                                       <div
                                                            key={item.id}
                                                            className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2"
                                                       >
                                                            <div className="flex items-center gap-2">
                                                                 <span className="text-sm text-gray-800">
                                                                      {classroom ? `${classroom.name} (${classroom.age})` : item.classroomId}
                                                                 </span>
                                                                 {item.isPrimary && <Badge variant="info">Principal</Badge>}
                                                            </div>
                                                            <Button
                                                                 variant="ghost"
                                                                 size="sm"
                                                                 icon={Trash2}
                                                                 onClick={() => removeClassroom(selectedAssignment.id, item.classroomId)}
                                                            >
                                                                 Quitar
                                                            </Button>
                                                       </div>
                                                  );
                                             })
                                        )}
                                   </div>
                              </div>

                              <div className="space-y-4">
                                   <h3 className="text-sm font-semibold text-gray-900">Horarios de la asignacion</h3>
                                   <form className="grid grid-cols-1 md:grid-cols-2 gap-3" onSubmit={handleAddSchedule}>
                                        <Select
                                             label="Aula"
                                             value={scheduleForm.classroomId}
                                             onChange={(event) =>
                                                  setScheduleForm((prev) => ({ ...prev, classroomId: event.target.value }))
                                             }
                                             options={assignedClassroomOptions}
                                             placeholder="Seleccione aula asignada"
                                        />
                                        <Select
                                             label="Dia"
                                             value={scheduleForm.dayOfWeek}
                                             onChange={(event) =>
                                                  setScheduleForm((prev) => ({ ...prev, dayOfWeek: event.target.value }))
                                             }
                                             options={DAY_OF_WEEK_OPTIONS}
                                        />
                                        <Input
                                             label="Hora inicio"
                                             type="time"
                                             value={scheduleForm.startTime}
                                             onChange={(event) =>
                                                  setScheduleForm((prev) => ({ ...prev, startTime: event.target.value }))
                                             }
                                        />
                                        <Input
                                             label="Hora fin"
                                             type="time"
                                             value={scheduleForm.endTime}
                                             onChange={(event) =>
                                                  setScheduleForm((prev) => ({ ...prev, endTime: event.target.value }))
                                             }
                                        />
                                        <Select
                                             label="Sesion"
                                             value={scheduleForm.sessionType}
                                             onChange={(event) =>
                                                  setScheduleForm((prev) => ({ ...prev, sessionType: event.target.value }))
                                             }
                                             options={SESSION_TYPE_OPTIONS}
                                        />
                                        <div className="flex items-end">
                                             <Button type="submit" className="w-full" variant="primary">
                                                  Agregar horario
                                             </Button>
                                        </div>
                                   </form>

                                   <div className="space-y-2">
                                        {assignmentSchedules.length === 0 ? (
                                             <p className="text-sm text-gray-500">Sin horarios registrados.</p>
                                        ) : (
                                             assignmentSchedules.map((schedule) => {
                                                  const classroom = institutionClassrooms.find(
                                                       (entry) => entry.id === schedule.classroomId
                                                  );
                                                  return (
                                                       <div key={schedule.id} className="rounded-lg border border-gray-200 px-3 py-2">
                                                            <p className="text-sm font-medium text-gray-800">
                                                                 {formatDayOfWeek(schedule.dayOfWeek)} - {schedule.startTime} a {schedule.endTime}
                                                            </p>
                                                            <p className="text-xs text-gray-500">
                                                                 Aula: {classroom ? classroom.name : schedule.classroomId} | Sesion: {schedule.sessionType}
                                                            </p>
                                                       </div>
                                                  );
                                             })
                                        )}
                                   </div>
                              </div>
                         </div>
                    </Card>
               )}

               <Modal
                    isOpen={teacherModalOpen}
                    onClose={closeTeacherModal}
                    title="Registrar docente"
                    size="lg"
               >
                    <form onSubmit={handleSubmitTeacher} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                         <Input
                              label="Nombres"
                              value={teacherForm.firstName}
                              onChange={(event) => handleTeacherFieldChange("firstName", event.target.value)}
                              filter={filterNameInput}
                              error={teacherErrors.firstName}
                              required
                         />
                         <Input
                              label="Apellido paterno"
                              value={teacherForm.lastName}
                              onChange={(event) => handleTeacherFieldChange("lastName", event.target.value)}
                              filter={filterNameInput}
                              error={teacherErrors.lastName}
                              required
                         />
                         <Input
                              label="Apellido materno"
                              value={teacherForm.motherLastName}
                              onChange={(event) => handleTeacherFieldChange("motherLastName", event.target.value)}
                              filter={filterNameInput}
                              error={teacherErrors.motherLastName}
                              required
                         />
                         <Select
                              label="Tipo documento"
                              value={teacherForm.documentType}
                              onChange={(event) => handleTeacherDocumentTypeChange(event.target.value)}
                              options={[
                                   { value: "DNI", label: "DNI" },
                                   { value: "CNE", label: "CNE" },
                              ]}
                              error={teacherErrors.documentType}
                         />
                         <Input
                              label="Numero documento"
                              value={teacherForm.documentNumber}
                              onChange={(event) => handleTeacherFieldChange("documentNumber", event.target.value)}
                              filter={(value) => filterDocumentInput(teacherForm.documentType, value)}
                              maxLength={teacherForm.documentType === "DNI" ? 8 : 12}
                              error={teacherErrors.documentNumber}
                              required
                         />
                         <Input
                              label="Telefono"
                              value={teacherForm.phone}
                              onChange={(event) => handleTeacherFieldChange("phone", event.target.value)}
                              filter={filterPhoneInput}
                              maxLength={9}
                              error={teacherErrors.phone}
                              required
                         />
                         <Input
                              label="Correo"
                              type="email"
                              value={teacherForm.email}
                              onChange={(event) => handleTeacherFieldChange("email", event.target.value)}
                              error={teacherErrors.email}
                         />
                         <Input
                              label="Direccion"
                              value={teacherForm.address}
                              onChange={(event) => handleTeacherFieldChange("address", event.target.value)}
                         />
                         <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                              <Button type="button" variant="ghost" onClick={closeTeacherModal}>
                                   Cancelar
                              </Button>
                              <Button type="submit" variant="primary">
                                   Guardar docente
                              </Button>
                         </div>
                    </form>
               </Modal>

               <Modal
                    isOpen={assignmentModalOpen}
                    onClose={closeAssignmentModal}
                    title="Nueva asignacion docente"
                    size="lg"
               >
                    <form onSubmit={handleSubmitAssignment} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                         <Select
                              label="Docente"
                              value={assignmentForm.teacherUserId}
                              onChange={(event) => handleAssignmentFieldChange("teacherUserId", event.target.value)}
                              options={activeTeachers.map((teacher) => ({
                                   value: teacher.id,
                                   label: teacher.fullName,
                              }))}
                              placeholder="Seleccione docente"
                              error={assignmentErrors.teacherUserId}
                              required
                         />
                         <Select
                              label="Tipo"
                              value={assignmentForm.assignmentType}
                              onChange={(event) => handleAssignmentFieldChange("assignmentType", event.target.value)}
                              options={ASSIGNMENT_TYPE_OPTIONS}
                         />
                         <Input
                              label="Fecha inicio"
                              type="date"
                              value={assignmentForm.startDate}
                              onChange={(event) => handleAssignmentFieldChange("startDate", event.target.value)}
                              min={academicYearBounds?.minDate}
                              max={academicYearBounds?.maxDate}
                              error={assignmentErrors.startDate}
                         />
                         <Input
                              label="Fecha fin"
                              type="date"
                              value={assignmentForm.endDate}
                              onChange={(event) => handleAssignmentFieldChange("endDate", event.target.value)}
                              min={assignmentForm.startDate || academicYearBounds?.minDate}
                              max={academicYearBounds?.maxDate}
                              error={assignmentErrors.endDate}
                         />
                         <Input
                              label="Año académico"
                              value={assignmentForm.academicYear}
                              onChange={(event) => handleAssignmentFieldChange("academicYear", event.target.value)}
                              filter={(value) => filterDigitsOnly(value, 4)}
                              error={assignmentErrors.academicYear}
                              placeholder="2026"
                         />
                         <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
                              <textarea
                                   className="w-full border border-gray-200 rounded-xl bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                                   rows={3}
                                   value={assignmentForm.notes}
                                   onChange={(event) => handleAssignmentFieldChange("notes", event.target.value)}
                              />
                         </div>
                         <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                              <Button type="button" variant="ghost" onClick={closeAssignmentModal}>
                                   Cancelar
                              </Button>
                              <Button type="submit" variant="primary">
                                   Guardar asignacion
                              </Button>
                         </div>
                    </form>
               </Modal>
          </div>
     );
}
