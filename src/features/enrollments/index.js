// Páginas principales
export { default as EnrollmentsListPage } from "./pages/EnrollmentsListPage";
export { default as EnrollmentCreatePage } from "./pages/EnrollmentCreatePage";
export { default as EnrollmentEditPage } from "./pages/EnrollmentEditPage";
export { default as EnrollmentDetailPage } from "./pages/EnrollmentDetailPage";
export { default as AcademicPeriodsPage } from "./pages/AcademicPeriodsPage";

// Hooks
export { useEnrollments } from "./hooks/useEnrollments";
export { useAcademicPeriods } from "./hooks/useAcademicPeriods";
export { useEnrollmentValidation } from "./hooks/useEnrollmentValidation";

// Servicios
export { enrollmentService } from "./services/enrollmentService";
export { academicPeriodService } from "./services/academicPeriodService";
export { enrollmentIntegrationService } from "./services/enrollmentIntegrationService";
export { pdfExportService } from "./services/pdfExportService";

// Modelos
export * from "./models/enrollmentModel";
export * from "./models/academicPeriodModel";
export * from "./models/integrationModel";

// Componentes compartidos (exportar solo si son necesarios fuera del módulo)
export { Modal } from "./components/shared/Modal";
export { PdfExportButton } from "./components/shared/PdfExportButton";
