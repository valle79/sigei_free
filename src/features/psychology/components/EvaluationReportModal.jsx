import { useState } from "react";
import { FileText, X, Download, CheckCircle2, XCircle, LayoutList, Loader2, FileSpreadsheet } from "lucide-react";
import jsPDF from "jspdf";
import { exportEvaluationsCSV } from "../utils/csvExport";

const REPORT_OPTIONS = [
     { key: "active",   label: "Solo Activas",   description: "Evaluaciones con estado ACTIVE",   icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200", selected: "bg-emerald-600 text-white border-emerald-600" },
     { key: "inactive", label: "Solo Inactivas",  description: "Evaluaciones con estado INACTIVE", icon: XCircle,      color: "text-red-500",     bg: "bg-red-50 border-red-200",         selected: "bg-red-500 text-white border-red-500" },
     { key: "all",      label: "Todas",           description: "Activas e inactivas",              icon: LayoutList,   color: "text-primary-600", bg: "bg-primary-50 border-primary-200", selected: "bg-primary-600 text-white border-primary-600" },
];

const SESSION_BG   = [[219,234,254],[220,252,231],[237,233,254],[254,243,199],[252,231,243],[207,250,254]];
const SESSION_TEXT = [[29,78,216],[21,128,61],[109,40,217],[180,83,9],[157,23,77],[14,116,144]];

function fmtDate(d) {
     if (!d) return "—";
     try {
          const s = typeof d === "string" ? d.replace(/(\.\d{3})\d+/, "$1") : d;
          const dt = new Date(typeof s === "string" && !s.includes("T") ? s + "T00:00:00" : s);
          return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
     } catch { return "—"; }
}

function trunc(text, maxW, charW) {
     const s = String(text || "—");
     const max = Math.floor(maxW / charW);
     return s.length > max ? s.slice(0, max - 1) + "…" : s;
}


export default function EvaluationReportModal({ isOpen, onClose, evaluations }) {
     const [selected, setSelected] = useState("all");
     const [generating, setGenerating] = useState(false);

     if (!isOpen) return null;

     const filtered = evaluations.filter(ev =>
          selected === "active" ? ev.status === "ACTIVE" :
          selected === "inactive" ? ev.status === "INACTIVE" : true
     );

     // Group by student
     const grouped = {};
     filtered.forEach(ev => {
          const key = ev.studentId || ev.studentName || "x";
          if (!grouped[key]) grouped[key] = { studentName: ev.studentName, evals: [] };
          grouped[key].evals.push(ev);
     });
     Object.values(grouped).forEach(g => g.evals.sort((a, b) => (a.sessionNumber || 0) - (b.sessionNumber || 0)));
     const groups = Object.values(grouped);

     async function handleGenerate() {
          setGenerating(true);
          try {
               const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
               const W = pdf.internal.pageSize.getWidth();
               const H = pdf.internal.pageSize.getHeight();
               const M = 12;
               const now = new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" });
               const labelMap = { active: "Activas", inactive: "Inactivas", all: "Todas" };

               const cols = [
                    { h: "SESIÓN",      w: 22 },
                    { h: "ESTUDIANTE",  w: 40 },
                    { h: "INSTITUCIÓN", w: 50 },
                    { h: "AULA",        w: 22 },
                    { h: "TIPO",        w: 24 },
                    { h: "FECHA",       w: 26 },
                    { h: "EVALUADOR",   w: 34 },
                    { h: "SEGUIMIENTO", w: 22 },
                    { h: "ESTADO",      w: 18 },
               ];
               const TW = cols.reduce((s, c) => s + c.w, 0);
               const ROW = 8.5;
               const GH  = 9;
               const CH  = 8;

               function pageHeader() {
                    pdf.setFillColor(30, 64, 175);
                    pdf.rect(0, 0, W, 20, "F");
                    pdf.setFillColor(59, 130, 246);
                    pdf.rect(0, 20, W, 2, "F");
                    pdf.setTextColor(255, 255, 255);
                    pdf.setFontSize(13); pdf.setFont("helvetica", "bold");
                    pdf.text("Reporte de Evaluaciones Psicológicas", M, 9);
                    pdf.setFontSize(7.5); pdf.setFont("helvetica", "normal");
                    pdf.text("Institución Educativa Valle Grande  ·  Sistema SIGEI", M, 15);
                    pdf.text(`Generado: ${now}   |   Filtro: ${labelMap[selected]}   |   Total: ${filtered.length} evaluaciones`, W - M, 15, { align: "right" });
               }

               function colHeader(y) {
                    pdf.setFillColor(15, 23, 42);
                    pdf.rect(M, y, TW, CH, "F");
                    pdf.setTextColor(255, 255, 255);
                    pdf.setFontSize(7); pdf.setFont("helvetica", "bold");
                    let x = M + 2;
                    cols.forEach(c => { pdf.text(c.h, x, y + 5.5); x += c.w; });
                    return y + CH;
               }

               pageHeader();
               let y = 26;
               y = colHeader(y);
               let gi = 0;

               groups.forEach(group => {
                    const multi = group.evals.length >= 2;
                    const need = (multi ? GH : 0) + ROW;
                    if (y + need > H - 12) { pdf.addPage(); pageHeader(); y = 26; y = colHeader(y); }

                    // ── Group header ──────────────────────────────────────────
                    if (multi) {
                         pdf.setFillColor(239, 246, 255);
                         pdf.rect(M, y, TW, GH, "F");
                         pdf.setFillColor(37, 99, 235);
                         pdf.rect(M, y, 3, GH, "F");
                         pdf.setDrawColor(147, 197, 253);
                         pdf.line(M, y + GH, M + TW, y + GH);

                         // chevron
                         pdf.setFillColor(37, 99, 235);
                         pdf.triangle(M + 6, y + 3.2, M + 9.5, y + 3.2, M + 7.8, y + 6.2, "F");

                         // person circle
                         pdf.setFillColor(219, 234, 254);
                         pdf.circle(M + 14, y + 4.5, 2.8, "F");
                         pdf.setTextColor(37, 99, 235);
                         pdf.setFontSize(5.5); pdf.setFont("helvetica", "bold");
                         pdf.text("P", M + 13.2, y + 5.9);

                         // name
                         pdf.setTextColor(15, 23, 42);
                         pdf.setFontSize(8); pdf.setFont("helvetica", "bold");
                         pdf.text(trunc(group.studentName, 120, 2.2), M + 19, y + 5.9);

                         // badge
                         const bx = M + TW - 32;
                         pdf.setFillColor(37, 99, 235);
                         pdf.roundedRect(bx, y + 2, 28, 5, 2, 2, "F");
                         pdf.setTextColor(255, 255, 255);
                         pdf.setFontSize(6.5); pdf.setFont("helvetica", "bold");
                         pdf.text(`${group.evals.length} sesiones`, bx + 14, y + 5.5, { align: "center" });

                         y += GH;
                    }

                    // ── Session rows ──────────────────────────────────────────
                    group.evals.forEach(ev => {
                         if (y + ROW > H - 12) { pdf.addPage(); pageHeader(); y = 26; y = colHeader(y); }

                         const even = gi % 2 === 0;
                         const bg = multi ? (even ? [248,250,255] : [255,255,255]) : (even ? [248,250,252] : [255,255,255]);
                         pdf.setFillColor(...bg);
                         pdf.rect(M, y, TW, ROW, "F");
                         if (multi) { pdf.setFillColor(219, 234, 254); pdf.rect(M, y, 3, ROW, "F"); }
                         pdf.setDrawColor(226, 232, 240);
                         pdf.line(M, y + ROW, M + TW, y + ROW);

                         const sn = ev.sessionNumber || 1;
                         const ci = (sn - 1) % SESSION_BG.length;
                         const isActive = ev.status === "ACTIVE";
                         let x = M + (multi ? 5 : 2);

                         // session badge
                         const bw = 16, bh = 5, by = y + (ROW - bh) / 2;
                         pdf.setFillColor(...SESSION_BG[ci]);
                         pdf.roundedRect(x, by, bw, bh, 2, 2, "F");
                         pdf.setTextColor(...SESSION_TEXT[ci]);
                         pdf.setFontSize(6); pdf.setFont("helvetica", "bold");
                         pdf.text(`Sesión #${sn}`, x + bw / 2, by + 3.5, { align: "center" });
                         x += cols[0].w;

                         // student name + year
                         pdf.setTextColor(15, 23, 42);
                         pdf.setFontSize(7); pdf.setFont("helvetica", "bold");
                         pdf.text(trunc(ev.studentName, cols[1].w - 3, 1.9), x, y + 4.5);
                         pdf.setFont("helvetica", "normal"); pdf.setTextColor(100, 116, 139); pdf.setFontSize(6);
                         pdf.text(`Año ${ev.academicYear || "—"}`, x, y + 7.5);
                         x += cols[1].w;

                         // middle cols
                         [ev.institutionName, ev.classroomName, ev.evaluationType, fmtDate(ev.evaluationDate), ev.evaluatorName, ev.requiresFollowUp ? "Sí" : "No"].forEach((v, i) => {
                              pdf.setTextColor(30, 41, 59); pdf.setFontSize(7); pdf.setFont("helvetica", "normal");
                              pdf.text(trunc(v, cols[i + 2].w - 3, 1.9), x, y + 5.5);
                              x += cols[i + 2].w;
                         });

                         // status badge
                         const sw = 14, sh = 5, sy = y + (ROW - sh) / 2;
                         pdf.setFillColor(...(isActive ? [220,252,231] : [254,226,226]));
                         pdf.roundedRect(x, sy, sw, sh, 2, 2, "F");
                         pdf.setTextColor(...(isActive ? [21,128,61] : [185,28,28]));
                         pdf.setFontSize(6); pdf.setFont("helvetica", "bold");
                         pdf.text(isActive ? "Activa" : "Inactiva", x + sw / 2, sy + 3.5, { align: "center" });

                         y += ROW;
                         gi++;
                    });

                    y += 2; // gap between groups
               });

               // ── Página de áreas de desarrollo ──────────────────────────────
               const evWithDev = filtered.filter(ev =>
                    ev.emotionalDevelopment || ev.socialDevelopment ||
                    ev.cognitiveDevelopment || ev.motorDevelopment
               );
               if (evWithDev.length > 0) {
                    pdf.addPage();
                    pageHeader();
                    y = 28;

                    pdf.setFontSize(10); pdf.setFont("helvetica", "bold"); pdf.setTextColor(15, 23, 42);
                    pdf.text("Áreas de Desarrollo Psicológico", M, y);
                    y += 8;

                    const devCols = [
                         { h: "ESTUDIANTE",  w: 45 },
                         { h: "SESIÓN",      w: 18 },
                         { h: "EMOCIONAL",   w: 44 },
                         { h: "SOCIAL",      w: 44 },
                         { h: "COGNITIVO",   w: 44 },
                         { h: "MOTOR",       w: 44 },
                    ];
                    const DTW = devCols.reduce((s, c) => s + c.w, 0);
                    const DH = 7;

                    // Dev table header
                    pdf.setFillColor(15, 23, 42);
                    pdf.rect(M, y, DTW, DH, "F");
                    pdf.setTextColor(255, 255, 255); pdf.setFontSize(6.5); pdf.setFont("helvetica", "bold");
                    let dx = M + 2;
                    devCols.forEach(c => { pdf.text(c.h, dx, y + 5); dx += c.w; });
                    y += DH;

                    evWithDev.forEach((ev, idx) => {
                         const rowH = 10;
                         if (y + rowH > H - 12) { pdf.addPage(); pageHeader(); y = 28; }
                         const even = idx % 2 === 0;
                         pdf.setFillColor(...(even ? [248, 250, 252] : [255, 255, 255]));
                         pdf.rect(M, y, DTW, rowH, "F");
                         pdf.setDrawColor(226, 232, 240);
                         pdf.line(M, y + rowH, M + DTW, y + rowH);

                         pdf.setTextColor(15, 23, 42); pdf.setFontSize(6.5); pdf.setFont("helvetica", "normal");
                         let cx = M + 2;
                         const devVals = [
                              ev.studentName,
                              `#${ev.sessionNumber || 1}`,
                              ev.emotionalDevelopment,
                              ev.socialDevelopment,
                              ev.cognitiveDevelopment,
                              ev.motorDevelopment,
                         ];
                         devCols.forEach((col, i) => {
                              const lines = pdf.splitTextToSize(String(devVals[i] || "—"), col.w - 3);
                              pdf.text(lines[0] || "—", cx, y + 6.5);
                              cx += col.w;
                         });
                         y += rowH;
                    });
               }

               // footer
               const tp = pdf.internal.getNumberOfPages();
               for (let i = 1; i <= tp; i++) {
                    pdf.setPage(i);
                    pdf.setFillColor(241, 245, 249);
                    pdf.rect(0, H - 9, W, 9, "F");
                    pdf.setDrawColor(203, 213, 225);
                    pdf.line(0, H - 9, W, H - 9);
                    pdf.setTextColor(100, 116, 139); pdf.setFontSize(6.5); pdf.setFont("helvetica", "normal");
                    pdf.text("Sistema SIGEI  ·  Bienestar Psicológico Estudiantil  ·  Institución Educativa Valle Grande", M, H - 3.5);
                    pdf.text(`Página ${i} de ${tp}`, W - M, H - 3.5, { align: "right" });
               }

               pdf.save(`reporte-evaluaciones-${selected}-${Date.now()}.pdf`);
               onClose();
          } catch (err) {
               console.error("Error generando PDF:", err);
          } finally {
               setGenerating(false);
          }
     }

     return (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
               <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
               <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                    <div className="bg-gradient-to-r from-primary-700 to-primary-500 px-6 py-4 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                                   <FileText className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                   <h2 className="text-white font-bold text-base leading-none">Generar Reporte PDF</h2>
                                   <p className="text-primary-200 text-xs mt-0.5">Evaluaciones agrupadas por sesión</p>
                              </div>
                         </div>
                         <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
                              <X className="w-5 h-5" />
                         </button>
                    </div>

                    <div className="p-6">
                         <p className="text-sm text-gray-500 mb-4">Selecciona qué evaluaciones deseas incluir en el reporte:</p>
                         <div className="space-y-2.5">
                              {REPORT_OPTIONS.map(opt => {
                                   const Icon = opt.icon;
                                   const isSel = selected === opt.key;
                                   const count = evaluations.filter(ev =>
                                        opt.key === "active" ? ev.status === "ACTIVE" :
                                        opt.key === "inactive" ? ev.status === "INACTIVE" : true
                                   ).length;
                                   return (
                                        <button key={opt.key} onClick={() => setSelected(opt.key)}
                                             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all text-left ${isSel ? opt.selected : `${opt.bg} hover:opacity-80`}`}>
                                             <Icon className={`w-5 h-5 flex-shrink-0 ${isSel ? "text-white" : opt.color}`} />
                                             <div>
                                                  <p className={`text-sm font-semibold ${isSel ? "text-white" : "text-gray-800"}`}>{opt.label}</p>
                                                  <p className={`text-xs ${isSel ? "text-white/80" : "text-gray-500"}`}>{opt.description}</p>
                                             </div>
                                             <span className={`ml-auto text-xs font-bold px-2.5 py-0.5 rounded-full ${isSel ? "bg-white/20 text-white" : "bg-white text-gray-600 border border-gray-200"}`}>
                                                  {count}
                                             </span>
                                        </button>
                                   );
                              })}
                         </div>
                         <div className="mt-5 pt-4 border-t border-gray-100">
                              <div className="flex items-center justify-between mb-3">
                                   <p className="text-xs text-gray-400">
                                        <span className="font-semibold text-gray-700">{filtered.length}</span> evaluaciones · <span className="font-semibold text-gray-700">{groups.length}</span> estudiantes
                                   </p>
                                   <button onClick={onClose} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                                        Cancelar
                                   </button>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                   <button
                                        onClick={() => { exportEvaluationsCSV(filtered, `evaluaciones-${selected}`); onClose(); }}
                                        disabled={filtered.length === 0}
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                   >
                                        <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Exportar CSV
                                   </button>
                                   <button
                                        onClick={handleGenerate}
                                        disabled={generating || filtered.length === 0}
                                        className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                   >
                                        {generating
                                             ? <><Loader2 className="w-4 h-4 animate-spin" /> Generando...</>
                                             : <><Download className="w-4 h-4" /> Descargar PDF</>}
                                   </button>
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     );
}
