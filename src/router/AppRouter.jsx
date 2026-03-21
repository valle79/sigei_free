import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/core/auth/AuthContext";
import ProtectedRoute from "@/core/auth/ProtectedRoute";
import { MainLayout } from "@/shared/components/layout";
import { EnDesarrollo } from "@/shared/components/feedback";
import GradesPage from "@/features/grades/pages/GradesPage";
import { notesRoutes } from "@/router/notes.routes";
import { LoginPage } from "@/features/auth";
import {
     AdminDashboard,
     DireccionDashboard,
     SecretariaDashboard,
     DocenteDashboard,
     AuxiliarDashboard,
     PsicologoDashboard,
     FamiliaDashboard,
} from "@/features/dashboard";
import {
     PsychologyPage,
     NewEvaluationPage,
     EditEvaluationPage,
     ViewEvaluationPage,
} from "@/features/psychology";
import {
     EnrollmentsListPage,
     EnrollmentCreatePage,
     EnrollmentEditPage,
     EnrollmentDetailPage,
     AcademicPeriodsPage,
} from "@/features/enrollments";
import { InstitutionsListPage } from "@/features/institutions";
import { StudentsListPage } from "@/features/students";
import FamiliaMyChildrenPage from "@/features/students/components/familia/FamiliaMyChildrenPage";
import { IncidentsPage } from "@/features/discipline";
import { EventsPage } from "@/features/events";
import AcademicPage from "@/features/academic/pages/AcademicPage";
import AcademicByAgePage from "@/features/academic/pages/AcademicByAgePage";
import CourseDetailPage from "@/features/academic/pages/CourseDetailPage";
import { TeachersListPage, TeacherSchedulePage } from "@/features/teachers";
import { getRouteByRole } from "@/core/utils/constants";

// Importar componentes de Evaluaciones Diarias
import DailyEvaluationFlow from "@/features/grades/pages/DailyEvaluationFlow";
import DailyEvaluationList from "@/features/grades/pages/DailyEvaluationList";
import DailyEvaluationDetail from "@/features/grades/pages/DailyEvaluationDetail";
import DailyEvaluationEdit from "@/features/grades/pages/DailyEvaluationEdit";

function RootRedirect() {
     const { isAuthenticated, role, loading } = useAuth();

     if (loading) {
          return (
               <div className="min-h-screen flex items-center justify-center bg-slate-100">
                    <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
               </div>
          );
     }

     if (isAuthenticated && role) {
          return <Navigate to={getRouteByRole(role)} replace />;
     }

     return <Navigate to="/login" replace />;
}

export default function AppRouter() {
     return (
          <Routes>
               <Route path="/" element={<RootRedirect />} />
               <Route path="/login" element={<LoginPage />} />

               <Route
                    path="/admin"
                    element={
                         <ProtectedRoute allowedRoles={["ADMINISTRADOR"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<AdminDashboard />} />
                    <Route path="instituciones" element={<InstitutionsListPage />} />
                    <Route path="usuarios" element={<EnDesarrollo titulo="Usuarios" />} />
                    <Route path="roles" element={<EnDesarrollo titulo="Roles" />} />
                    <Route path="configuracion" element={<EnDesarrollo titulo="Configuración" />} />
               </Route>

               <Route
                    path="/direccion"
                    element={
                         <ProtectedRoute allowedRoles={["DIRECTOR", "SUBDIRECTOR"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<DireccionDashboard />} />
                    <Route path="institucion" element={<InstitutionsListPage />} />
                    <Route path="personal" element={<TeachersListPage />} />
                    <Route path="estudiantes" element={<StudentsListPage />} />
                    <Route path="reportes" element={<IncidentsPage />} />
                    <Route path="comunicados" element={<EnDesarrollo titulo="Comunicados" />} />

                    {/* ✅ Rutas académicas completas para Director/Subdirector */}
                    <Route path="academic" element={<AcademicPage />} />
                    <Route path="academic/:age" element={<AcademicByAgePage />} />
                    <Route path="academic/:age/:courseId" element={<CourseDetailPage />} />
               </Route>

               <Route
                    path="/secretaria"
                    element={
                         <ProtectedRoute allowedRoles={["SECRETARIA"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<SecretariaDashboard />} />
                    <Route path="matriculas" element={<EnrollmentsListPage />} />
                    <Route path="matriculas/create" element={<EnrollmentCreatePage />} />
                    <Route path="matriculas/:id" element={<EnrollmentDetailPage />} />
                    <Route path="matriculas/:id/edit" element={<EnrollmentEditPage />} />
                    <Route path="periodos-academicos" element={<AcademicPeriodsPage />} />
                    <Route path="estudiantes" element={<StudentsListPage />} />
                    <Route path="documentos" element={<EnDesarrollo titulo="Documentos" />} />
                    <Route path="horarios" element={<EnDesarrollo titulo="Horarios" />} />
                    <Route path="eventos" element={<EventsPage />} />
               </Route>

               <Route
                    path="/docente"
                    element={
                         <ProtectedRoute allowedRoles={["DOCENTE"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<DocenteDashboard />} />
                    <Route path="cursos" element={<Navigate to="/docente/cursos/4-anos" replace />} />
                    <Route path="cursos/:age" element={<AcademicByAgePage />} />
                    <Route path="cursos/:age/:courseId" element={<CourseDetailPage />} />
                    <Route path="asistencia" element={<EnDesarrollo titulo="Asistencia" />} />
                    <Route path="calificaciones" element={<GradesPage />} />
                    {notesRoutes}
                    
                    {/* Rutas de Evaluaciones Diarias */}
                    <Route path="evaluaciones-diarias" element={<DailyEvaluationList />} />
                    <Route path="evaluaciones-diarias/nueva" element={<DailyEvaluationFlow />} />
                    <Route path="evaluaciones-diarias/:id/editar" element={<DailyEvaluationEdit />} />
                    <Route path="evaluaciones-diarias/:id" element={<DailyEvaluationDetail />} />
                    
                    <Route path="horario" element={<TeacherSchedulePage />} />
               </Route>

               <Route
                    path="/auxiliar"
                    element={
                         <ProtectedRoute allowedRoles={["AUXILIAR"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<AuxiliarDashboard />} />
                    <Route path="asistencia" element={<EnDesarrollo titulo="Asistencia" />} />
                    <Route path="incidencias" element={<EnDesarrollo titulo="Incidencias" />} />
                    <Route path="estudiantes" element={<StudentsListPage />} />
               </Route>

               <Route
                    path="/psicologo"
                    element={
                         <ProtectedRoute allowedRoles={["PSICOLOGO"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<PsicologoDashboard />} />
                    <Route path="atenciones" element={<EnDesarrollo titulo="Atenciones" />} />
                    <Route path="evaluaciones" element={<PsychologyPage />} />
                    <Route path="evaluaciones/new" element={<NewEvaluationPage />} />
                    <Route path="evaluaciones/edit/:id" element={<EditEvaluationPage />} />
                    <Route path="evaluaciones/view/:id" element={<ViewEvaluationPage />} />
                    <Route path="informes" element={<EnDesarrollo titulo="Informes" />} />
               </Route>

               <Route
                    path="/familia"
                    element={
                         <ProtectedRoute allowedRoles={["APODERADO", "PADRE", "MADRE"]}>
                              <MainLayout />
                         </ProtectedRoute>
                    }
               >
                    <Route index element={<FamiliaDashboard />} />
                    <Route path="hijos" element={<FamiliaMyChildrenPage />} />
                    <Route path="calificaciones" element={<EnDesarrollo titulo="Calificaciones" />} />
                    <Route path="comunicados" element={<EnDesarrollo titulo="Comunicados" />} />
                    <Route path="asistencia" element={<EnDesarrollo titulo="Asistencia" />} />
               </Route>

               <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
     );
}