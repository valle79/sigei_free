import { jsPDF } from "jspdf";
import { INSTITUTION_STATUS_LABELS } from "../models/institutionModel";

const SIGEI_LOGO_URL = `${import.meta.env.BASE_URL}SigeiLogo.png`;
let logoDataUrlPromise;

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

     async generatePdfReport({ institutions, filters, generatedBy }) {
          const rows = institutions.map(mapInstitutionRow);
          const summary = buildSummary(institutions);
          const generatedAt = new Date().toLocaleString("es-PE");
          const logoDataUrl = await getLogoDataUrl();

          const doc = new jsPDF({ unit: "pt", format: "a4" });
          const drawHeader = (pdfDoc) =>
               drawPdfHeader(pdfDoc, {
                    title: "Reporte de Instituciones",
                    generatedBy,
                    generatedAt,
                    logoDataUrl,
               });
          const yRef = { value: drawHeader(doc) };
          const writeLine = (text, options = {}) => addPdfLine(doc, text, yRef, { ...options, onPageBreak: drawHeader });

          doc.setFont("helvetica", "normal");
          doc.setFontSize(11);
          writeLine(`Busqueda: ${filters?.search || "Sin busqueda"}`);
          writeLine(`Total instituciones: ${summary.total}`);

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
          writeLine("RESUMEN POR NIVEL", { lineHeight: 12, spacing: 6 });
          doc.setTextColor(17, 24, 39);
          doc.setFont("helvetica", "normal");
          Object.entries(summary.byLevel).forEach(([level, count]) => {
               writeLine(`- ${level}: ${count}`);
          });

          writeLine("", { spacing: 8 });
          doc.setFont("helvetica", "bold");
          doc.setTextColor(30, 64, 175);
          writeLine("DETALLE DE INSTITUCIONES", { lineHeight: 12, spacing: 6 });
          doc.setTextColor(17, 24, 39);
          doc.setFont("helvetica", "normal");

          rows.forEach((row, index) => {
               writeLine(`${index + 1}. ${row.name}`);
               writeLine(`   Codigo modular: ${row.modularCode || "-"}`);
               writeLine(`   Tipo/Nivel: ${row.type} / ${row.level}`);
               writeLine(`   Estado: ${row.status}`);
               writeLine(`   Director: ${row.director || "-"}`);
               writeLine(`   Ubicacion: ${row.location || "-"}`, { maxWidth: 500 });
               writeLine(`   Telefono: ${row.phone || "-"} | Correo: ${row.email || "-"}`, { maxWidth: 500 });
               writeLine("", { spacing: 6 });
          });

          const fileName = `reporte_instituciones_${buildFileStamp()}.pdf`;
          doc.save(fileName);
     },
};