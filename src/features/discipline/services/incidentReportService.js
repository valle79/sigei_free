import { jsPDF } from "jspdf";
import {
     INCIDENT_STATUS_LABELS,
     INCIDENT_TYPE_LABELS,
     SEVERITY_LEVEL_LABELS,
} from "../models/disciplineModel";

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
     const margin = 40;
     const pageHeight = doc.internal.pageSize.getHeight();
     const maxWidth = options.maxWidth || doc.internal.pageSize.getWidth() - margin * 2;
     const lines = doc.splitTextToSize(text, maxWidth);

     if (yRef.value + lines.length * 14 > pageHeight - 40) {
          doc.addPage();
          yRef.value = 40;
     }

     doc.text(lines, margin, yRef.value);
     yRef.value += lines.length * 14 + 4;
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

     generatePdfReport({ incidents, filters, generatedBy }) {
          const rows = incidents.map(mapIncidentRow);
          const summary = buildSummary(incidents);
          const generatedAt = new Date().toLocaleString("es-PE");

          const doc = new jsPDF({ unit: "pt", format: "a4" });
          const yRef = { value: 48 };

          doc.setFont("helvetica", "bold");
          doc.setFontSize(16);
          addPdfLine(doc, "Reporte de Incidencias", yRef);

          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          addPdfLine(doc, `Generado por: ${generatedBy || "Sistema"}`, yRef);
          addPdfLine(doc, `Fecha de generacion: ${generatedAt}`, yRef);
          addPdfLine(doc, `Busqueda: ${filters?.search || "Sin busqueda"}`, yRef);
          addPdfLine(doc, `Total incidencias: ${summary.total}`, yRef);

          addPdfLine(doc, "", yRef);
          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Resumen por estado:", yRef);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byStatus).forEach(([status, count]) => {
               addPdfLine(doc, `- ${status}: ${count}`, yRef);
          });

          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Resumen por tipo:", yRef);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byType).forEach(([type, count]) => {
               addPdfLine(doc, `- ${type}: ${count}`, yRef);
          });

          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Resumen por severidad:", yRef);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.bySeverity).forEach(([severity, count]) => {
               addPdfLine(doc, `- ${severity}: ${count}`, yRef);
          });

          addPdfLine(doc, "", yRef);
          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Detalle de incidencias:", yRef);
          doc.setFont("helvetica", "normal");

          rows.forEach((row, index) => {
               addPdfLine(doc, `${index + 1}. ${row.type} (${row.status})`, yRef);
               addPdfLine(doc, `   Fecha: ${row.date} ${row.time}`.trim(), yRef);
               addPdfLine(doc, `   Severidad: ${row.severity}`, yRef);
               addPdfLine(doc, `   Alumno: ${row.studentName || "-"}`, yRef);
               addPdfLine(doc, `   Ubicacion: ${row.location || "-"}`, yRef);
               addPdfLine(doc, `   Reportado por: ${row.reportedBy || "-"}`, yRef);
               if (row.resolvedBy) {
                    addPdfLine(doc, `   Responsable: ${row.resolvedBy}`, yRef);
               }
               if (row.description) {
                    addPdfLine(doc, `   Descripcion: ${row.description}`, yRef, { maxWidth: 500 });
               }
               addPdfLine(doc, "", yRef);
          });

          const fileName = `reporte_incidencias_${buildFileStamp()}.pdf`;
          doc.save(fileName);
     },
};