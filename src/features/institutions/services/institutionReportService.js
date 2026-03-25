import { jsPDF } from "jspdf";
import { INSTITUTION_STATUS_LABELS } from "../models/institutionModel";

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
     return INSTITUTION_STATUS_LABELS[status] || status || "Sin estado";
}

function getTypeLabel(type) {
     return type || "Sin tipo";
}

function getLevelLabel(level) {
     return level || "Sin nivel";
}

function mapInstitutionRow(institution) {
     const address = institution.address || {};
     return {
          modularCode: institution.modularCode || "",
          name: institution.name || "",
          type: getTypeLabel(institution.institutionType),
          level: getLevelLabel(institution.level),
          status: getStatusLabel(institution.status),
          director: institution.directorName || institution.director || "",
          location: [address.district, address.province, address.department].filter(Boolean).join(", "),
          phone: institution.phone || "",
          email: institution.email || "",
     };
}

function buildSummary(institutions) {
     const byStatus = institutions.reduce((acc, item) => {
          const key = getStatusLabel(item.status);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     const byType = institutions.reduce((acc, item) => {
          const key = getTypeLabel(item.institutionType);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     const byLevel = institutions.reduce((acc, item) => {
          const key = getLevelLabel(item.level);
          acc[key] = (acc[key] || 0) + 1;
          return acc;
     }, {});

     return {
          total: institutions.length,
          byStatus,
          byType,
          byLevel,
     };
}

export const institutionReportService = {
     generateCsvReport({ institutions, filters, generatedBy }) {
          const rows = institutions.map(mapInstitutionRow);
          const summary = buildSummary(institutions);
          const generatedAt = new Date().toLocaleString("es-PE");

          const headerLines = [
               ["Reporte", "Instituciones educativas"],
               ["Generado por", generatedBy || "Sistema"],
               ["Fecha de generacion", generatedAt],
               ["Busqueda", filters?.search || "Sin busqueda"],
               ["Total instituciones", String(summary.total)],
          ];

          const statusSummary = Object.entries(summary.byStatus).map(([status, count]) => ["Estado", `${status}: ${count}`]);
          const typeSummary = Object.entries(summary.byType).map(([type, count]) => ["Tipo", `${type}: ${count}`]);
          const levelSummary = Object.entries(summary.byLevel).map(([level, count]) => ["Nivel", `${level}: ${count}`]);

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

          levelSummary.forEach(([field, value]) => {
               lines.push(`${sanitizeCsvValue(field)},${sanitizeCsvValue(value)}`);
          });

          lines.push("");
          lines.push("DETALLE_DE_INSTITUCIONES");
          lines.push("Codigo modular,Institucion,Tipo,Nivel,Estado,Director,Ubicacion,Telefono,Correo");

          rows.forEach((row) => {
               lines.push(
                    [
                         sanitizeCsvValue(row.modularCode),
                         sanitizeCsvValue(row.name),
                         sanitizeCsvValue(row.type),
                         sanitizeCsvValue(row.level),
                         sanitizeCsvValue(row.status),
                         sanitizeCsvValue(row.director || "-"),
                         sanitizeCsvValue(row.location || "-"),
                         sanitizeCsvValue(row.phone || "-"),
                         sanitizeCsvValue(row.email || "-"),
                    ].join(",")
               );
          });

          const csv = lines.join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const fileName = `reporte_instituciones_${buildFileStamp()}.csv`;
          downloadBlob(blob, fileName);
     },

     generatePdfReport({ institutions, filters, generatedBy }) {
          const rows = institutions.map(mapInstitutionRow);
          const summary = buildSummary(institutions);
          const generatedAt = new Date().toLocaleString("es-PE");

          const doc = new jsPDF({ unit: "pt", format: "a4" });
          const yRef = { value: 48 };

          doc.setFont("helvetica", "bold");
          doc.setFontSize(16);
          addPdfLine(doc, "Reporte de Instituciones", yRef);

          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          addPdfLine(doc, `Generado por: ${generatedBy || "Sistema"}`, yRef);
          addPdfLine(doc, `Fecha de generacion: ${generatedAt}`, yRef);
          addPdfLine(doc, `Busqueda: ${filters?.search || "Sin busqueda"}`, yRef);
          addPdfLine(doc, `Total instituciones: ${summary.total}`, yRef);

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
          addPdfLine(doc, "Resumen por nivel:", yRef);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byLevel).forEach(([level, count]) => {
               addPdfLine(doc, `- ${level}: ${count}`, yRef);
          });

          addPdfLine(doc, "", yRef);
          doc.setFont("helvetica", "bold");
          addPdfLine(doc, "Detalle de instituciones:", yRef);
          doc.setFont("helvetica", "normal");

          rows.forEach((row, index) => {
               addPdfLine(doc, `${index + 1}. ${row.name}`, yRef);
               addPdfLine(doc, `   Codigo modular: ${row.modularCode || "-"}`, yRef);
               addPdfLine(doc, `   Tipo/Nivel: ${row.type} / ${row.level}`, yRef);
               addPdfLine(doc, `   Estado: ${row.status}`, yRef);
               addPdfLine(doc, `   Director: ${row.director || "-"}`, yRef);
               addPdfLine(doc, `   Ubicacion: ${row.location || "-"}`, yRef, { maxWidth: 500 });
               addPdfLine(doc, `   Telefono: ${row.phone || "-"} | Correo: ${row.email || "-"}`, yRef, { maxWidth: 500 });
               addPdfLine(doc, "", yRef);
          });

          const fileName = `reporte_instituciones_${buildFileStamp()}.pdf`;
          doc.save(fileName);
     },
};