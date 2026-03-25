import { jsPDF } from "jspdf";
import { CLASSROOM_STATUS_LABELS } from "../models/classroomModel";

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
     return CLASSROOM_STATUS_LABELS[status] || status || "Sin estado";
}

function buildSummary(classrooms) {
     const byStatus = classrooms.reduce((acc, item) => {
          const key = getStatusLabel(item.status);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     return {
          total: classrooms.length,
          byStatus,
          capacityTotal: classrooms.reduce((sum, item) => sum + (Number(item.capacity) || 0), 0),
     };
}

export const classroomReportService = {
     generateCsvReport({ classrooms, institution, filters, generatedBy }) {
          const summary = buildSummary(classrooms);
          const generatedAt = new Date().toLocaleString("es-PE");

          const headerLines = [
               ["Reporte", "Aulas por institucion"],
               ["Institucion", institution?.name || "No especificada"],
               ["Generado por", generatedBy || "Sistema"],
               ["Fecha de generacion", generatedAt],
               ["Busqueda", filters?.search || "Sin busqueda"],
               ["Total aulas", String(summary.total)],
               ["Capacidad total", String(summary.capacityTotal)],
          ];

          const statusSummary = Object.entries(summary.byStatus).map(([status, count]) => ["Estado", `${status}: ${count}`]);

          const lines = [];
          lines.push("METADATOS");
          lines.push("Campo,Valor");

          headerLines.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          statusSummary.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          lines.push("");
          lines.push("DETALLE_DE_AULAS");
          lines.push("Aula,Edad,Capacidad,Estado");

          classrooms.forEach((row) => {
               lines.push(
                    [
                         sanitizeCsvValue(row.name || ""),
                         sanitizeCsvValue(row.age || ""),
                         sanitizeCsvValue(row.capacity || ""),
                         sanitizeCsvValue(getStatusLabel(row.status)),
                    ].join(",")
               );
          });

          const csv = lines.join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const fileName = `reporte_aulas_${buildFileStamp()}.csv`;
          downloadBlob(blob, fileName);
     },

     generatePdfReport({ classrooms, institution, filters, generatedBy }) {
          const summary = buildSummary(classrooms);
          const generatedAt = new Date().toLocaleString("es-PE");

          const doc = new jsPDF({ unit: "pt", format: "a4" });
          const yRef = { value: 48 };

          doc.setFont("helvetica", "bold");
          doc.setFontSize(16);
          addPdfLine(doc, "Reporte de Aulas", yRef);

          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          addPdfLine(doc, `Institucion: ${institution?.name || "No especificada"}`, yRef);
          addPdfLine(doc, `Generado por: ${generatedBy || "Sistema"}`, yRef);
          addPdfLine(doc, `Fecha de generacion: ${generatedAt}`, yRef);
          addPdfLine(doc, `Busqueda: ${filters?.search || "Sin busqueda"}`, yRef);
          addPdfLine(doc, `Total aulas: ${summary.total}`, yRef);
          addPdfLine(doc, `Capacidad total: ${summary.capacityTotal}`, yRef);

          addPdfLine(doc, "", yRef);
          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Resumen por estado:", yRef);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byStatus).forEach(([status, count]) => {
               addPdfLine(doc, `- ${status}: ${count}`, yRef);
          });

          addPdfLine(doc, "", yRef);
          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Detalle de aulas:", yRef);
          doc.setFont("helvetica", "normal");

          classrooms.forEach((row, index) => {
               addPdfLine(doc, `${index + 1}. ${row.name || "Aula sin nombre"}`, yRef);
               addPdfLine(doc, `   Edad: ${row.age || "-"} | Capacidad: ${row.capacity || "-"}`, yRef);
               addPdfLine(doc, `   Estado: ${getStatusLabel(row.status)}`, yRef);
               addPdfLine(doc, "", yRef);
          });

          const fileName = `reporte_aulas_${buildFileStamp()}.pdf`;
          doc.save(fileName);
     },
};