import { jsPDF } from "jspdf";
import {
  drawHeader,
  drawTable,
  loadLogoBase64,
} from "@/core/utils/reportGenerator";
import { ENROLLMENT_STATUS_LABELS, ENROLLMENT_TYPE_LABELS } from "../models/enrollmentModel";

/**
 * Servicio para generar reportes PDF de matrículas (enrollments)
 * Reutiliza las funciones de reportGenerator.js para mantener consistencia
 */

// ── Funciones auxiliares ─────────────────────────────────────────────────────

function statusLabel(s) {
  return ENROLLMENT_STATUS_LABELS[s] || s || "—";
}

function typeLabel(t) {
  return ENROLLMENT_TYPE_LABELS[t] || t || "—";
}

function buildFileStamp() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  return `${yyyy}${mm}${dd}_${hh}${min}`;
}

function truncate(text, maxLen = 60) {
  if (!text) return "—";
  return text.length > maxLen ? text.substring(0, maxLen - 1) + "…" : text;
}

// ── PDF Report: Lista de Matrículas ──────────────────────────────────────────

/**
 * Genera un reporte PDF con la lista de matrículas
 * @param {Array} enrollments - Lista de matrículas
 * @param {Object} institution - Datos de la institución
 * @param {Object} filters - Filtros aplicados (opcional)
 */
export async function generateEnrollmentsListReport(enrollments, institution, filters = {}) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const logoBase64 = await loadLogoBase64(institution?.logoUrl);

  // Construir subtítulo con filtros
  let subtitle = `Total: ${enrollments.length} matrícula(s) registrada(s)`;
  if (filters.academicYear) subtitle += ` | Año: ${filters.academicYear}`;
  if (filters.status) subtitle += ` | Estado: ${statusLabel(filters.status)}`;
  if (filters.ageGroup) subtitle += ` | Edad: ${filters.ageGroup}`;

  const title = "Reporte de Matrículas";
  const y = drawHeader(doc, institution, title, subtitle, logoBase64);

  // Preparar datos para la tabla
  const headers = ["#", "Código", "Estudiante", "Aula", "Edad", "Turno", "Sección", "Estado"];
  const colWidths = [10, 25, 55, 35, 20, 25, 20, 25];

  const rows = enrollments.map((enrollment, i) => [
    String(i + 1),
    truncate(enrollment.enrollmentCode || "Sin código", 20),
    truncate(enrollment.studentFullName || "Sin nombre", 45),
    truncate(enrollment.classroomName || "—", 30),
    enrollment.ageGroup || "—",
    enrollment.shift || "—",
    enrollment.section || "—",
    statusLabel(enrollment.enrollmentStatus),
  ]);

  drawTable(doc, headers, colWidths, rows, y, institution, title, subtitle, logoBase64);

  doc.save(`reporte_matriculas_${buildFileStamp()}.pdf`);
}

// ── PDF Report: Ficha de Matrícula Individual ───────────────────────────────

/**
 * Genera un reporte PDF detallado de una matrícula específica
 * @param {Object} enrollment - Datos de la matrícula
 * @param {Object} student - Datos del estudiante
 * @param {Object} institution - Datos de la institución
 * @param {Object} classroom - Datos del aula (opcional)
 * @param {Object} academicPeriod - Datos del período académico (opcional)
 */
export async function generateEnrollmentDetailReport(
  enrollment,
  student,
  institution,
  classroom = null,
  academicPeriod = null
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logoBase64 = await loadLogoBase64(institution?.logoUrl);

  const subtitle = `Código: ${enrollment.enrollmentCode || "Sin código"} | Estudiante: ${truncate(enrollment.studentFullName || student?.firstName + " " + student?.lastName || "Sin nombre", 40)}`;
  const title = "Ficha de Matrícula";
  const y = drawHeader(doc, institution, title, subtitle, logoBase64);

  // Preparar datos para la tabla de información
  const headers = ["Campo", "Valor"];
  const colWidths = [70, 110];

  const rows = [
    ["Código de Matrícula", enrollment.enrollmentCode || "—"],
    ["Estudiante", enrollment.studentFullName || student?.firstName + " " + student?.lastName || "—"],
    ["CUI", student?.cui || "—"],
    ["Documento", `${student?.documentType || ""} ${student?.documentNumber || ""}`.trim() || "—"],
    ["Año Académico", enrollment.academicYear || "—"],
    ["Período Académico", academicPeriod?.periodName || "—"],
    ["Aula", classroom?.classroomName || enrollment.classroomName || "—"],
    ["Grupo de Edad", enrollment.ageGroup || "—"],
    ["Turno", enrollment.shift || "—"],
    ["Sección", enrollment.section || "—"],
    ["Modalidad", enrollment.modality || "—"],
    ["Tipo de Matrícula", typeLabel(enrollment.enrollmentType)],
    ["Estado", statusLabel(enrollment.enrollmentStatus)],
    ["Fecha de Matrícula", enrollment.enrollmentDate || "—"],
  ];

  if (enrollment.observations) {
    rows.push(["Observaciones", truncate(enrollment.observations, 80)]);
  }

  drawTable(doc, headers, colWidths, rows, y, institution, title, subtitle, logoBase64);

  doc.save(`ficha_matricula_${enrollment.enrollmentCode || buildFileStamp()}.pdf`);
}

// ── PDF Report: Lista de Estudiantes por Aula ───────────────────────────────

/**
 * Genera un reporte consolidado de matrículas por aula
 * @param {Array} enrollments - Lista de matrículas
 * @param {Object} classroom - Datos del aula
 * @param {Object} institution - Datos de la institución
 */
export async function generateClassroomEnrollmentsReport(enrollments, classroom, institution) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const logoBase64 = await loadLogoBase64(institution?.logoUrl);

  const subtitle = `Aula: ${classroom.classroomName} | Edad: ${classroom.classroomAge} | Total: ${enrollments.length}/${classroom.capacity} estudiantes`;
  const title = "Lista de Estudiantes por Aula";
  const y = drawHeader(doc, institution, title, subtitle, logoBase64);

  // Preparar datos para la tabla
  const headers = ["#", "Código", "Estudiante", "CUI", "Turno", "Sección", "Estado"];
  const colWidths = [10, 25, 70, 30, 25, 20, 25];

  const rows = enrollments.map((enrollment, i) => [
    String(i + 1),
    truncate(enrollment.enrollmentCode || "Sin código", 20),
    truncate(enrollment.studentFullName || "Sin nombre", 60),
    enrollment.student?.cui || "—",
    enrollment.shift || "—",
    enrollment.section || "—",
    statusLabel(enrollment.enrollmentStatus),
  ]);

  drawTable(doc, headers, colWidths, rows, y, institution, title, subtitle, logoBase64);

  doc.save(`lista_aula_${classroom.classroomName}_${buildFileStamp()}.pdf`);
}

// ── PDF Report: Estadísticas de Matrículas ──────────────────────────────────

/**
 * Genera un reporte estadístico de matrículas
 * @param {Object} stats - Estadísticas de matrículas
 * @param {Object} institution - Datos de la institución
 */
export async function generateEnrollmentStatsReport(stats, institution) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logoBase64 = await loadLogoBase64(institution?.logoUrl);

  const subtitle = `Período: ${stats.academicYear || "Todos"} | Total: ${stats.totalEnrollments || 0} matrícula(s)`;
  const title = "Estadísticas de Matrículas";
  const y = drawHeader(doc, institution, title, subtitle, logoBase64);

  // Preparar datos para la tabla de resumen
  const headers = ["Indicador", "Cantidad"];
  const colWidths = [120, 60];

  const rows = [
    ["Total de Matrículas", String(stats.totalEnrollments || 0)],
    ["Matrículas Activas", String(stats.activeEnrollments || 0)],
    ["Matrículas Pendientes", String(stats.pendingEnrollments || 0)],
    ["Matrículas Inactivas", String(stats.inactiveEnrollments || 0)],
    ["Matrículas Canceladas", String(stats.cancelledEnrollments || 0)],
  ];

  // Agregar distribución por edad si existe
  if (stats.byAgeGroup && stats.byAgeGroup.length > 0) {
    rows.push(["", ""]); // Separador
    rows.push(["DISTRIBUCIÓN POR EDAD", ""]);
    stats.byAgeGroup.forEach((item) => {
      rows.push([`  ${item.ageGroup}`, `${item.count} (${item.percentage}%)`]);
    });
  }

  drawTable(doc, headers, colWidths, rows, y, institution, title, subtitle, logoBase64);

  doc.save(`estadisticas_matriculas_${buildFileStamp()}.pdf`);
}

// ── Legacy wrapper (backward compatibility) ──────────────────────────────────

export const enrollmentReportService = {
  async generatePdfReport({ enrollments, institution, filters }) {
    await generateEnrollmentsListReport(enrollments, institution, filters);
  },
};
