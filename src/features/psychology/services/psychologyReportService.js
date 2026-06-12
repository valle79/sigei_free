import { jsPDF } from "jspdf";
import {
  drawHeader,
  drawFooter,
  drawSectionTitle,
  drawField,
  loadLogoBase64,
  FONT,
  MARGIN,
  COLOR,
} from "@/core/utils/reportGenerator";

const EVAL_TYPE_LABELS = {
  INICIAL: "Inicial",
  SEGUIMIENTO: "Seguimiento",
  ESPECIAL: "Especial",
  DERIVACION: "Derivación",
};

const FREQ_LABELS = {
  SEMANAL: "Semanal",
  QUINCENAL: "Quincenal",
  MENSUAL: "Mensual",
  BIMESTRAL: "Bimestral",
};

function typeLabel(t) {
  return EVAL_TYPE_LABELS[t] || t || "\u2014";
}

function statusLabel(s) {
  if (s === "ACTIVE") return "Activa";
  if (s === "INACTIVE") return "Inactiva";
  if (s === "SCHEDULED") return "Programada";
  return s || "\u2014";
}

function buildFileStamp() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Lima",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const find = (t) => parts.find(p => p.type === t).value;
  return `${find("year")}${find("month")}${find("day")}_${find("hour")}${find("minute")}`;
}

function renderMultiLineText(doc, text, x, y, maxW, font = "normal", fontSize = FONT.BODY, color = COLOR.DARK) {
  if (!text || !text.trim()) return y;
  doc.setFont("helvetica", font);
  doc.setFontSize(fontSize);
  doc.setTextColor(...color);
  const lines = doc.splitTextToSize(String(text), maxW);
  const lineH = fontSize * 0.5 + 1;
  lines.forEach((line) => {
    doc.text(line, x, y);
    y += lineH;
  });
  return y;
}

function formatDatePE(dateStr) {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "\u2014";
  return d.toLocaleDateString("es-PE", { timeZone: "America/Lima", year: "numeric", month: "long", day: "numeric" });
}

// ── Shared renderer: renders one evaluation's full content on the current doc ──

function renderEvaluationSections(doc, evaluation, institution, logoBase64) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const isLandscape = pageW > pageH;

  const subtitle = `Estudiante: ${evaluation.studentName || "\u2014"}`;
  const title = "Ficha de Evaluaci\u00f3n Psicol\u00f3gica";
  let y = drawHeader(doc, institution, title, subtitle, logoBase64);

  const col1 = MARGIN.left;
  const maxW = pageW - MARGIN.left - MARGIN.right;

  // Landscape uses two wider columns, portrait uses two narrower ones
  const labelW = isLandscape ? 55 : 42;
  const midX = isLandscape ? pageW / 2 + 5 : 110;

  // ── Datos Generales ──
  y = drawSectionTitle(doc, "Datos Generales", y, institution);
  y += 2;

  drawField(doc, "Estudiante", evaluation.studentName || "\u2014", col1, y, labelW);
  drawField(doc, "Tipo", typeLabel(evaluation.evaluationType), midX, y, labelW);
  y += 6;

  drawField(doc, "N\u00b0 Sesi\u00f3n", evaluation.sessionNumber ? `#${evaluation.sessionNumber}` : "\u2014", col1, y, labelW);
  drawField(doc, "Aula", evaluation.classroomName || "\u2014", midX, y, labelW);
  y += 6;

  drawField(doc, "Evaluador", evaluation.evaluatorName || "\u2014", col1, y, labelW);
  drawField(doc, "A\u00f1o Acad\u00e9mico", String(evaluation.academicYear || "\u2014"), midX, y, labelW);
  y += 6;

  drawField(doc, "Estado", statusLabel(evaluation.status), col1, y, labelW);
  y += 6;

  // ── Motivo ──
  doc.setFont("helvetica", "bold");
  doc.setFontSize(FONT.BODY);
  doc.setTextColor(...COLOR.PRIMARY);
  doc.text("Motivo:", col1, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FONT.BODY);
  doc.setTextColor(...COLOR.DARK);
  y = renderMultiLineText(doc, evaluation.evaluationReason || "\u2014", col1 + 14, y, maxW - 14, "normal", FONT.BODY, COLOR.DARK);
  y += 4;

  // ── Seguimiento ──
  if (y > pageH - 45) {
    drawFooter(doc, institution, "?", "?");
    doc.addPage();
    y = drawHeader(doc, institution, title, subtitle, logoBase64);
  }
  y = drawSectionTitle(doc, "Seguimiento", y, institution);
  y += 2;
  const followUpText = evaluation.requiresFollowUp
    ? `S\u00ed \u2014 ${FREQ_LABELS[evaluation.followUpFrequency] || evaluation.followUpFrequency || "Sin frecuencia"}`
    : "No requiere seguimiento";
  drawField(doc, "Requiere seguimiento", followUpText, col1, y, labelW);
  y += 8;

  // ── Áreas de Desarrollo ──
  if (y > pageH - 45) {
    drawFooter(doc, institution, "?", "?");
    doc.addPage();
    y = drawHeader(doc, institution, title, subtitle, logoBase64);
  }
  y = drawSectionTitle(doc, "\u00c1reas de Desarrollo", y, institution);
  y += 3;

  const areas = [
    { label: "Emocional", value: evaluation.emotionalDevelopment },
    { label: "Social", value: evaluation.socialDevelopment },
    { label: "Cognitivo", value: evaluation.cognitiveDevelopment },
    { label: "Motor", value: evaluation.motorDevelopment },
  ];

  const labelColW = isLandscape ? 30 : 26;
  const tableX = col1;
  let isFirstAreaRow = true;

  areas.forEach(({ label, value }) => {
    const text = (value && value.trim()) ? value : "\u2014";
    const lines = doc.splitTextToSize(text, maxW - labelColW - 6);
    const rowH = Math.max(10, lines.length * 4.2 + 6);
    const rowBot = y + rowH;

    if (rowBot > pageH - 25) {
      drawFooter(doc, institution, "?", "?");
      doc.addPage();
      y = drawHeader(doc, institution, title, subtitle, logoBase64);
      isFirstAreaRow = true;
    }

    doc.setFillColor(...COLOR.LIGHT_GRAY);
    doc.rect(tableX, y, labelColW, rowH, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...COLOR.PRIMARY_DARK);
    doc.text(label, tableX + 3, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(FONT.BODY);
    doc.setTextColor(...COLOR.DARK);
    lines.forEach((line, li) => {
      doc.text(line, tableX + labelColW + 3, y + 6 + li * 4.2);
    });

    doc.setDrawColor(...COLOR.LINE);
    doc.setLineWidth(0.25);

    if (isFirstAreaRow) {
      doc.line(tableX, y, tableX + maxW, y);
      isFirstAreaRow = false;
    }

    doc.line(tableX, rowBot, tableX + maxW, rowBot);
    doc.line(tableX, y, tableX, rowBot);
    doc.line(tableX + maxW, y, tableX + maxW, rowBot);

    doc.setLineWidth(0.15);
    doc.line(tableX + labelColW, y, tableX + labelColW, rowBot);

    y = rowBot;
  });
  y += 2;

  // ── Observaciones ──
  if (y > pageH - 50) {
    drawFooter(doc, institution, "?", "?");
    doc.addPage();
    y = drawHeader(doc, institution, title, subtitle, logoBase64);
  }

  y = drawSectionTitle(doc, "Observaciones", y, institution);
  y += 3;
  y = renderMultiLineText(
    doc,
    (evaluation.observations && evaluation.observations.trim()) ? evaluation.observations : "Sin observaciones registradas.",
    col1, y, maxW, "normal", FONT.BODY, evaluation.observations?.trim() ? COLOR.DARK : COLOR.GRAY
  );
  y += 5;

  // ── Recomendaciones ──
  if (y > pageH - 50) {
    drawFooter(doc, institution, "?", "?");
    doc.addPage();
    y = drawHeader(doc, institution, title, subtitle, logoBase64);
  }

  y = drawSectionTitle(doc, "Recomendaciones", y, institution);
  y += 3;
  y = renderMultiLineText(
    doc,
    (evaluation.recommendations && evaluation.recommendations.trim()) ? evaluation.recommendations : "Sin recomendaciones registradas.",
    col1, y, maxW, "normal", FONT.BODY, evaluation.recommendations?.trim() ? COLOR.DARK : COLOR.GRAY
  );

  drawFooter(doc, institution, "?", "?");
}

// ── General Report ────────────────────────────────────────────────────────────

export async function generateGeneralReport(evaluations, institution) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const logoBase64 = await loadLogoBase64(institution?.logoUrl);

  evaluations.forEach((ev, i) => {
    if (i > 0) doc.addPage();
    renderEvaluationSections(doc, ev, institution, logoBase64);
  });

  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(doc, institution, p, totalPages);
  }

  const fileName = `reporte_evaluaciones_psicologicas_${buildFileStamp()}.pdf`;
  doc.save(fileName);
}

// ── Individual Report ─────────────────────────────────────────────────────────

export async function generateIndividualReport(evaluation, institution) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logoBase64 = await loadLogoBase64(institution?.logoUrl);

  renderEvaluationSections(doc, evaluation, institution, logoBase64);

  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawFooter(doc, institution, p, totalPages);
  }

  const studentName = (evaluation.studentName || "evaluacion").replace(/\s+/g, "_");
  const fileName = `ficha_evaluacion_${studentName}_${buildFileStamp()}.pdf`;
  doc.save(fileName);
}
