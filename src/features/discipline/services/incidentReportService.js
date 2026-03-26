import { jsPDF } from "jspdf";
import {
     INCIDENT_STATUS_LABELS,
     INCIDENT_TYPE_LABELS,
     SEVERITY_LEVEL_LABELS,
} from "../models/disciplineModel";

const SIGEI_LOGO_URL = `${import.meta.env.BASE_URL}SigeiLogo.png`;
let logoDataUrlPromise;

function formatDateValue(value) {
     if (!value) return "";
     const date = new Date(`${value}T00:00:00`);
     if (Number.isNaN(date.getTime())) return "";
     return date.toLocaleDateString("es-PE");
}

function sanitizeCsvValue(value) {
     const raw = value == null ? "" : String(value);
     return `"${raw.replace(/"/g, '""')}"`;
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

function downloadBlob(blob, fileName) {
     const url = URL.createObjectURL(blob);
     const link = document.createElement("a");
     link.href = url;
     link.download = fileName;
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
     URL.revokeObjectURL(url);
}

function addPdfLine(doc, text, yRef, options = {}) {
     const margin = options.margin || 44;
     const pageHeight = doc.internal.pageSize.getHeight();
     const maxWidth = options.maxWidth || doc.internal.pageSize.getWidth() - margin * 2;
     const lineHeight = options.lineHeight || 14;
     const spacing = options.spacing ?? 4;
     const lines = doc.splitTextToSize(text, maxWidth);

     if (yRef.value + lines.length * lineHeight > pageHeight - 48) {
          doc.addPage();
          yRef.value = options.onPageBreak ? options.onPageBreak(doc) : 48;
     }

     doc.text(lines, margin, yRef.value);
     yRef.value += lines.length * lineHeight + spacing;
}

function getLogoDataUrl() {
     if (!logoDataUrlPromise) {
          logoDataUrlPromise = fetch(SIGEI_LOGO_URL)
               .then((response) => {
                    if (!response.ok) {
                         throw new Error("No se pudo cargar el logo");
                    }
                    return response.blob();
               })
               .then(
                    (blob) =>
                         new Promise((resolve, reject) => {
                              const reader = new FileReader();
                              reader.onloadend = () => resolve(String(reader.result || ""));
                              reader.onerror = () => reject(new Error("No se pudo leer el logo"));
                              reader.readAsDataURL(blob);
                         })
               )
               .catch(() => null);
     }

     return logoDataUrlPromise;
}

function drawPdfHeader(doc, { title, generatedBy, generatedAt, logoDataUrl }) {
     const pageWidth = doc.internal.pageSize.getWidth();
     const headerTop = 24;
     const headerHeight = 158;

     doc.setFillColor(248, 250, 252);
     doc.rect(28, headerTop, pageWidth - 56, headerHeight, "F");
     doc.setDrawColor(203, 213, 225);
     doc.rect(28, headerTop, pageWidth - 56, headerHeight);

     if (logoDataUrl) {
          const logoWidth = 136;
          const logoHeight = 76;
          const logoX = 44;
          doc.addImage(logoDataUrl, "PNG", logoX, 44, logoWidth, logoHeight);
     }

     doc.setTextColor(15, 23, 42);
     doc.setFont("helvetica", "bold");
     doc.setFontSize(16);
     doc.text(title, 206, 80);

     doc.setFont("helvetica", "normal");
     doc.setFontSize(10);
     doc.setTextColor(51, 65, 85);
     doc.text("SIGEI - Sistema de Gestion de Educacion Inicial", 206, 96);
     doc.text(`Generado por: ${generatedBy || "Sistema"}`, 206, 110);
     doc.text(`Fecha de generacion: ${generatedAt}`, 206, 124);

     doc.setDrawColor(37, 99, 235);
     doc.setLineWidth(1.2);
     doc.line(40, 190, pageWidth - 40, 190);

     doc.setTextColor(17, 24, 39);
     return 210;
}

function getStatusLabel(status) {
     return INCIDENT_STATUS_LABELS[status] || status || "Sin estado";
}

function getTypeLabel(type) {
     return INCIDENT_TYPE_LABELS[type] || type || "Sin tipo";
}

function getSeverityLabel(severity) {
     return SEVERITY_LEVEL_LABELS[severity] || severity || "Sin severidad";
}

function buildSummary(incidents) {
     const byStatus = incidents.reduce((acc, incident) => {
          const key = getStatusLabel(incident.status);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     const byType = incidents.reduce((acc, incident) => {
          const key = getTypeLabel(incident.incidentType);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     const bySeverity = incidents.reduce((acc, incident) => {
          const key = getSeverityLabel(incident.severityLevel);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     return {
          total: incidents.length,
          byStatus,
          byType,
          bySeverity,
     };
}

function mapIncidentRow(incident) {
     return {
          date: formatDateValue(incident.incidentDate),
          time: incident.incidentTime || "",
          type: getTypeLabel(incident.incidentType),
          severity: getSeverityLabel(incident.severityLevel),
          status: getStatusLabel(incident.status),
          studentName: incident.studentName || incident.studentId || "",
          location: incident.location || "",
          reportedBy: incident.reportedBy || "",
          resolvedBy: incident.resolvedBy || "",
          description: incident.description || "",
     };
}

export const incidentReportService = {
     generateCsvReport({ incidents, filters, generatedBy }) {
          const rows = incidents.map(mapIncidentRow);
          const summary = buildSummary(incidents);
          const generatedAt = new Date().toLocaleString("es-PE");

          const headerLines = [
               ["Reporte", "Incidencias disciplinarias"],
               ["Generado por", generatedBy || "Sistema"],
               ["Fecha de generacion", generatedAt],
               ["Busqueda", filters?.search || "Sin busqueda"],
               ["Total incidencias", String(summary.total)],
          ];

          const statusSummary = Object.entries(summary.byStatus).map(([status, count]) => ["Estado", `${status}: ${count}`]);
          const typeSummary = Object.entries(summary.byType).map(([type, count]) => ["Tipo", `${type}: ${count}`]);
          const severitySummary = Object.entries(summary.bySeverity).map(([severity, count]) => ["Severidad", `${severity}: ${count}`]);

          const lines = [];
          lines.push("METADATOS");
          lines.push("Campo,Valor");

          headerLines.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          statusSummary.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          typeSummary.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          severitySummary.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          lines.push("");
          lines.push("DETALLE_DE_INCIDENCIAS");
          lines.push("Fecha,Hora,Tipo,Severidad,Estado,Alumno,Ubicacion,Reportado por,Responsable,Descripcion");

          rows.forEach((row) => {
               lines.push(
                    [
                         sanitizeCsvValue(row.date),
                         sanitizeCsvValue(row.time),
                         sanitizeCsvValue(row.type),
                         sanitizeCsvValue(row.severity),
                         sanitizeCsvValue(row.status),
                         sanitizeCsvValue(row.studentName),
                         sanitizeCsvValue(row.location),
                         sanitizeCsvValue(row.reportedBy),
                         sanitizeCsvValue(row.resolvedBy || "-"),
                         sanitizeCsvValue(row.description),
                    ].join(",")
               );
          });

          const csv = lines.join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const fileName = `reporte_incidencias_${buildFileStamp()}.csv`;
          downloadBlob(blob, fileName);
     },

     async generatePdfReport({ incidents, filters, generatedBy }) {
          const rows = incidents.map(mapIncidentRow);
          const summary = buildSummary(incidents);
          const generatedAt = new Date().toLocaleString("es-PE");
          const logoDataUrl = await getLogoDataUrl();

          const doc = new jsPDF({ unit: "pt", format: "a4" });
          const drawHeader = (pdfDoc) =>
               drawPdfHeader(pdfDoc, {
                    title: "Reporte de Incidencias",
                    generatedBy,
                    generatedAt,
                    logoDataUrl,
               });
          const yRef = { value: drawHeader(doc) };
          const writeLine = (text, options = {}) => addPdfLine(doc, text, yRef, { ...options, onPageBreak: drawHeader });

          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          writeLine(`Busqueda: ${filters?.search || "Sin busqueda"}`);
          writeLine(`Total incidencias: ${summary.total}`);

          writeLine("", { spacing: 8 });
          doc.setFont("helvetica", "bold");
          doc.setTextColor(30, 64, 175);
          writeLine("RESUMEN POR ESTADO", { lineHeight: 12, spacing: 6 });
          doc.setTextColor(17, 24, 39);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byStatus).forEach(([status, count]) => {
               writeLine(`- ${status}: ${count}`);
          });

          doc.setFont("helvetica", "bold");
          doc.setTextColor(30, 64, 175);
          writeLine("RESUMEN POR TIPO", { lineHeight: 12, spacing: 6 });
          doc.setTextColor(17, 24, 39);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byType).forEach(([type, count]) => {
               writeLine(`- ${type}: ${count}`);
          });

          doc.setFont("helvetica", "bold");
          doc.setTextColor(30, 64, 175);
          writeLine("RESUMEN POR SEVERIDAD", { lineHeight: 12, spacing: 6 });
          doc.setTextColor(17, 24, 39);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.bySeverity).forEach(([severity, count]) => {
               writeLine(`- ${severity}: ${count}`);
          });

          writeLine("", { spacing: 8 });
          doc.setFont("helvetica", "bold");
          doc.setTextColor(30, 64, 175);
          writeLine("DETALLE DE INCIDENCIAS", { lineHeight: 12, spacing: 6 });
          doc.setTextColor(17, 24, 39);
          doc.setFont("helvetica", "normal");

          rows.forEach((row, index) => {
               writeLine(`${index + 1}. ${row.type} (${row.status})`);
               writeLine(`   Fecha: ${row.date} ${row.time}`.trim());
               writeLine(`   Severidad: ${row.severity}`);
               writeLine(`   Alumno: ${row.studentName || "-"}`);
               writeLine(`   Ubicacion: ${row.location || "-"}`);
               writeLine(`   Reportado por: ${row.reportedBy || "-"}`);
               if (row.resolvedBy) {
                    writeLine(`   Responsable: ${row.resolvedBy}`);
               }
               if (row.description) {
                    writeLine(`   Descripcion: ${row.description}`, { maxWidth: 500 });
               }
               writeLine("", { spacing: 6 });
          });

          const fileName = `reporte_incidencias_${buildFileStamp()}.pdf`;
          doc.save(fileName);
     },
};