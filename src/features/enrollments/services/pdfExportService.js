import { jsPDF } from "jspdf";
import {
  loadLogoBase64,
  drawHeader,
  drawFooter,
  drawTable,
  drawField,
  drawSectionTitle,
} from "@/core/utils/reportGenerator";

/**
 * Servicio de exportación PDF para matrículas
 * Genera documentos PDF con diseño profesional utilizando reportGenerator
 */

const MARGIN = { left: 20, right: 20 };

const COLORS = {
  success: [34, 197, 94],
  danger: [239, 68, 68],
  gray: [107, 114, 128],
  lightGray: [249, 250, 251],
  borderGray: [229, 231, 235],
  textGray: [55, 65, 81],
  white: [255, 255, 255],
  black: [0, 0, 0],
};

export const pdfExportService = {
  /**
   * Exporta un enrollment individual a PDF
   * @param {Object} enrollment - Datos del enrollment
   * @param {Object} institution - Datos de la institución
   * @returns {Promise<void>}
   */
  exportEnrollment: async (enrollment, institution = {}) => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.width;
    const logoBase64 = await loadLogoBase64(institution.logoUrl);

    const title = "Certificado de Matrícula";
    const subtitle = `${enrollment.studentId} — Año ${enrollment.academicYear}`;

    let y = drawHeader(doc, institution, title, subtitle, logoBase64);

    const col1X = MARGIN.left;
    const col2X = pageWidth / 2 + 4;

    // ── Información de Matrícula ──────────────────────────────────────
    y = drawSectionTitle(doc, "I. Información de Matrícula", y);

    drawField(doc, "ID Matrícula", enrollment.id || "No asignado", col1X, y);
    drawField(doc, "Estado", getStatusText(enrollment.enrollmentStatus), col2X, y);
    y += 6;
    drawField(doc, "Código", enrollment.enrollmentCode || "Auto", col1X, y);
    drawField(doc, "Tipo", enrollment.enrollmentType === "NUEVA" ? "Nueva" : "Reinscripción", col2X, y);
    y += 6;
    drawField(doc, "Fecha Matrícula", formatDate(enrollment.enrollmentDate), col1X, y);
    drawField(doc, "Modalidad", enrollment.modality || "N/A", col2X, y);
    y += 8;

    // ── Información del Estudiante ────────────────────────────────────
    y = drawSectionTitle(doc, "II. Información del Estudiante", y);

    drawField(doc, "ID Estudiante", enrollment.studentId, col1X, y);
    drawField(doc, "Edad", `${enrollment.studentAge || "N/A"} años`, col2X, y);
    y += 6;
    drawField(doc, "Grupo Edad", enrollment.ageGroup || "N/A", col1X, y);
    drawField(doc, "Nivel Educativo", enrollment.educationalLevel || "INICIAL", col2X, y);
    y += 8;

    // ── Información Académica ─────────────────────────────────────────
    y = drawSectionTitle(doc, "III. Información Académica", y);

    drawField(doc, "Año Académico", enrollment.academicYear, col1X, y);
    drawField(doc, "Período", enrollment.academicPeriodId || "N/A", col2X, y);
    y += 6;
    drawField(doc, "Aula", enrollment.classroomId, col1X, y);
    drawField(doc, "Turno", enrollment.shift || "N/A", col2X, y);
    y += 6;
    drawField(doc, "Sección", enrollment.section || "N/A", col1X, y);
    drawField(doc, "Modalidad", enrollment.modality || "N/A", col2X, y);
    y += 8;

    // ── Observaciones ────────────────────────────────────────────────
    if (enrollment.observations) {
      y = drawSectionTitle(doc, "IV. Observaciones", y);
      drawField(doc, "Notas", enrollment.observations, col1X, y);
      y += 8;
    }

    drawFooter(doc, institution, 1, 1);

    const fileName = `Matricula_${enrollment.studentId}_${enrollment.academicYear}.pdf`;
    doc.save(fileName);
  },

  /**
   * Exporta una lista de enrollments a PDF
   * @param {Array} enrollments - Array de enrollments
   * @param {Object} institution - Datos de la institución
   * @returns {Promise<void>}
   */
  exportEnrollmentList: async (enrollments, institution = {}) => {
    const doc = new jsPDF("landscape", "mm", "a4");
    const logoBase64 = await loadLogoBase64(institution.logoUrl);

    const title = "Reporte de Matrículas";
    const subtitle = `Total: ${enrollments.length} matrícula(s) registrada(s)`;

    const y = drawHeader(doc, institution, title, subtitle, logoBase64);

    const headers = ["#", "ID Estudiante", "Aula", "Año", "Período", "Turno", "Sección", "Estado"];
    const colWidths = [8, 28, 25, 15, 25, 20, 20, 25];

    const rows = enrollments.map((e, i) => [
      String(i + 1),
      e.studentId || "—",
      e.classroomId || "—",
      e.academicYear || "—",
      e.academicPeriodId || "—",
      e.shift || "—",
      e.section || "—",
      getStatusText(e.enrollmentStatus) || "—",
    ]);

    drawTable(doc, headers, colWidths, rows, y, institution, title, subtitle, logoBase64);

    const fileName = `Matriculas_${enrollments[0]?.academicYear || "Lista"}_${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(fileName);
  },

  /**
   * Exporta un reporte de período académico a PDF
   * @param {Object} period - Datos del período académico
   * @param {Array} enrollments - Enrollments del período
   * @param {Object} institution - Datos de la institución
   * @returns {Promise<void>}
   */
  exportAcademicPeriodReport: async (period, enrollments = [], institution = {}) => {
    const doc = new jsPDF("portrait", "mm", "a4");
    const pageWidth = doc.internal.pageSize.width;
    const logoBase64 = await loadLogoBase64(institution.logoUrl);

    const title = "Reporte de Período Académico";
    const subtitle = `${period.periodName || "Período"} — ${period.academicYear || ""}`;

    let y = drawHeader(doc, institution, title, subtitle, logoBase64);

    const col1X = MARGIN.left;
    const col2X = pageWidth / 2 + 4;

    // ── Información del Período ──────────────────────────────────────
    y = drawSectionTitle(doc, "I. Información del Período", y);

    drawField(doc, "Período", period.periodName || "—", col1X, y);
    drawField(doc, "Estado", getStatusText(period.status), col2X, y);
    y += 6;
    drawField(doc, "Año Académico", period.academicYear || "—", col1X, y);
    drawField(doc, "Fecha Inicio", formatDate(period.startDate), col2X, y);
    y += 6;
    drawField(doc, "Fecha Fin", formatDate(period.endDate), col1X, y);
    y += 8;

    // ── Estadísticas de Matrículas ───────────────────────────────────
    y = drawSectionTitle(doc, "II. Estadísticas de Matrículas", y);

    const activeCount = enrollments.filter((e) => e.enrollmentStatus === "ACTIVE").length;
    const pendingCount = enrollments.filter((e) => e.enrollmentStatus === "PENDING").length;
    const cancelledCount = enrollments.filter((e) => e.enrollmentStatus === "CANCELLED").length;

    drawField(doc, "Total Matrículas", String(enrollments.length), col1X, y);
    drawField(doc, "Matrículas Activas", String(activeCount), col2X, y);
    y += 6;
    drawField(doc, "Matrículas Pendientes", String(pendingCount), col1X, y);
    drawField(doc, "Matrículas Canceladas", String(cancelledCount), col2X, y);
    y += 8;

    drawFooter(doc, institution, 1, 1);

    const fileName = `Reporte_Periodo_${period.academicYear}_${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(fileName);
  },
};

// ========================================
// FUNCIONES AUXILIARES
// ========================================

/**
 * Obtiene el texto legible del estado
 * @param {string} status - Estado a traducir
 * @returns {string} Texto del estado en español
 */
function getStatusText(status) {
  const statusMap = {
    ACTIVE: "Activa",
    INACTIVE: "Inactiva",
    PENDING: "Pendiente",
    CANCELLED: "Cancelada",
  };
  return statusMap[status] || status;
}

/**
 * Formatea una fecha al formato de Perú
 * @param {string} dateString - Fecha a formatear
 * @returns {string} Fecha formateada
 */
function formatDate(dateString) {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("es-PE");
  } catch {
    return "N/A";
  }
}
