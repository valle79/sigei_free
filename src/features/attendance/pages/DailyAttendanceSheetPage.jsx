import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Users, CheckCircle2, ChevronLeft, Search,
  RefreshCw, Download, Plus, Clock, AlertTriangle,
  CalendarDays, UserCheck, UserX, MinusCircle,
  MoreHorizontal, ArrowUpDown, Activity, CheckCircle, X,
  FileText, Lock, Paperclip, ClipboardList,
} from "lucide-react";
import Swal from "sweetalert2";

import { useAuth } from "@/core/auth/AuthContext";
import { useAttendance } from "../hooks/useAttendance";
import { attendanceService } from "../services/attendanceService";
import { parseAttendanceFromApi } from "../models/attendanceModel";
import ViewDocumentModal from "../components/ViewDocumentModal";
import { exportAttendanceCsv, exportAttendancePdf, exportAttendancePdfAllDays } from "../services/attendanceReportService";
import { calendarService } from "@/features/events/services/calendarService";

function getPeruNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" }));
}
function getTodayYmd() {
  return getPeruNow().toISOString().split("T")[0];
}
function getNowTimeHm() {
  const now = getPeruNow();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}
function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/* ── Status config ── */
const SC = {
  PRESENT:   { label: "Presente",    short: "P", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500", cell: "bg-emerald-500 text-white",   header: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  LATE:      { label: "Tardanza",    short: "T", badge: "bg-amber-50 text-amber-700 ring-amber-200",     dot: "bg-amber-500",   cell: "bg-amber-500 text-white",     header: "bg-amber-50 border-amber-200 text-amber-800"   },
  JUSTIFIED: { label: "Justificado", short: "J", badge: "bg-blue-50 text-blue-700 ring-blue-200",        dot: "bg-blue-500",    cell: "bg-blue-500 text-white",      header: "bg-blue-50 border-blue-200 text-blue-800"      },
  ABSENT:    { label: "Ausente",     short: "A", badge: "bg-red-50 text-red-600 ring-red-200",           dot: "bg-red-500",     cell: "bg-red-500 text-white",       header: "bg-red-50 border-red-200 text-red-800"         },
  "-":       { label: "Sin registro",short: "–", badge: "bg-slate-100 text-slate-400 ring-slate-200",   dot: "bg-slate-300",   cell: "bg-slate-100 text-slate-400", header: "bg-slate-50 border-slate-200 text-slate-500"   },
};

function getCellConfig(status, justificationReason) {
  if (status === "LATE" && justificationReason)
    return { short: "TJ", label: "Tard. Justif.", badge: "bg-blue-50 text-blue-700 ring-blue-200", dot: "bg-blue-500", cell: "bg-blue-500 text-white", header: "bg-blue-50 border-blue-200 text-blue-800" };
  if (status === "LATE")
    return { short: "TI", label: "Tard. Injust.", badge: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500", cell: "bg-amber-500 text-white", header: "bg-amber-50 border-amber-200 text-amber-800" };
  if (status === "JUSTIFIED" || (status === "ABSENT" && justificationReason))
    return { short: "IJ", label: "Inas. Justif.", badge: "bg-blue-50 text-blue-700 ring-blue-200", dot: "bg-blue-500", cell: "bg-blue-500 text-white", header: "bg-blue-50 border-blue-200 text-blue-800" };
  if (status === "ABSENT")
    return { short: "II", label: "Inas. Injust.", badge: "bg-red-50 text-red-600 ring-red-200", dot: "bg-red-500", cell: "bg-red-500 text-white", header: "bg-red-50 border-red-200 text-red-800" };
  return SC[status] || SC["-"];
}

/* ── Sub-components ── */
function MetricCard({ icon: Icon, label, value, color = "slate" }) {
  const colors = {
    slate:   "bg-slate-50 text-slate-400",
    emerald: "bg-emerald-50 text-emerald-500",
    red:     "bg-red-50 text-red-500",
    amber:   "bg-amber-50 text-amber-500",
  };
  const valColors = {
    slate:   "text-slate-800",
    emerald: "text-emerald-700",
    red:     "text-red-700",
    amber:   "text-amber-700",
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 flex items-start gap-3 shadow-sm">
      <div className={`p-2 rounded-lg ${colors[color] || colors.slate}`}>
        <Icon size={16} strokeWidth={1.8} />
      </div>
      <div>
        <p className="text-xs text-slate-400 mb-0.5">{label}</p>
        <p className={`text-2xl font-semibold leading-none ${valColors[color] || valColors.slate}`}>{value}</p>
      </div>
    </div>
  );
}

function StatusBadge({ cell }) {
  const status = cell?.status || "-";
  const cfg = getCellConfig(status, cell?.justificationReason);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ring-1 ${cfg.badge}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function DayCell({ cell, isToday }) {
  const status = cell?.status || "-";
  const cfg = getCellConfig(status, cell?.justificationReason);
  return (
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-transform hover:scale-110 ${cfg.cell} ${isToday ? "ring-2 ring-offset-1 ring-blue-400" : ""}`}>
      {cfg.short}
    </div>
  );
}

function AlertBanner({ type, message }) {
  const s = type === "holiday"
    ? "bg-red-50/90 border-red-200/80 text-red-700"
    : "bg-amber-50/90 border-amber-200/80 text-amber-700";
  const Icon = type === "holiday" ? AlertTriangle : CalendarDays;
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-3 px-5 py-4 rounded-2xl border text-sm font-semibold ${s} backdrop-blur-sm`}>
      <Icon size={18} className="mt-0.5 shrink-0" strokeWidth={2.5} />
      <p className="leading-relaxed">{message}</p>
    </motion.div>
  );
}

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-5 py-4 border-b border-slate-50 last:border-0 animate-pulse">
      <div className="w-6 h-4 bg-slate-100 rounded" />
      <div className="w-24 h-4 bg-slate-100 rounded" />
      <div className="flex-1 h-4 bg-slate-100 rounded" />
      <div className="hidden sm:flex gap-2.5">
        {[1,2,3,4].map(i => <div key={i} className="w-9 h-9 bg-slate-100 rounded-xl" />)}
      </div>
      <div className="w-24 h-7 bg-slate-100 rounded-full hidden sm:block" />
    </div>
  );
}

/* ── CellEditorPopover — redesigned ── */
function CellEditorPopover({ x, y, student, ymd, cell, onClose, onSave, onOpenDetail }) {
  const [status, setStatus]                   = useState(cell?.status || "ABSENT");
  const [arrivalTime, setArrivalTime]         = useState(cell?.arrivalTime || "");
  const [departureTime, setDepartureTime]     = useState(cell?.departureTime || "");
  const [justificationReason, setJustificationReason] = useState(cell?.justificationReason || "");
  const [evidenceFile, setEvidenceFile]       = useState(null);
  const [uploadHint, setUploadHint]           = useState("");
  const [saving, setSaving]                   = useState(false);
  const [initial, setInitial]                 = useState({
    cellId: cell?.id || null,
    status: cell?.status || "ABSENT",
    arrivalTime: cell?.arrivalTime || "",
    departureTime: cell?.departureTime || "",
  });

  useEffect(() => {
    setStatus(cell?.status || "ABSENT");
    setArrivalTime(cell?.arrivalTime || "");
    setDepartureTime(cell?.departureTime || "");
    setJustificationReason(cell?.justificationReason || "");
    setEvidenceFile(null);
    setUploadHint("");
    setInitial({
      cellId: cell?.id || null,
      status: cell?.status || "ABSENT",
      arrivalTime: cell?.arrivalTime || "",
      departureTime: cell?.departureTime || "",
    });
  }, [cell?.id, cell?.status, cell?.arrivalTime, cell?.departureTime, cell?.justificationReason]);

  const canArrival   = status === "PRESENT" || status === "LATE";
  const canDeparture = status === "PRESENT";
  const canJustify   = status === "LATE" || status === "ABSENT";
  const justifyMissing = canJustify && !String(justificationReason || "").trim();

  const isExistingRecord     = Boolean(initial.cellId);
  const wasPresentPersisted  = isExistingRecord && (initial.status === "PRESENT" || initial.status === "LATE");
  const lockArrival          = wasPresentPersisted && Boolean(initial.arrivalTime);
  const lockDeparture        = wasPresentPersisted && Boolean(initial.departureTime);
  const allowDepartureInput  = canDeparture && !lockDeparture;
  const isClosedReadOnly     = Boolean((cell?.status === "PRESENT" || cell?.status === "LATE") && cell?.arrivalTime && cell?.departureTime);

  const cfg = getCellConfig(status, cell?.justificationReason);

  const statusOptions = [
    { val: "PRESENT",   label: "Presente" },
    { val: "LATE",      label: "Tardanza" },
    { val: "ABSENT",    label: "Ausente" },
    { val: "JUSTIFIED", label: "Justificado" },
  ];

  const left = Math.min(x, (typeof window !== "undefined" ? window.innerWidth : 1200) - 440);
  const top  = Math.min(y, (typeof window !== "undefined" ? window.innerHeight : 800) - 520);

  return (
    <div className="fixed inset-0 z-50" onMouseDown={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: -6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -6 }}
        transition={{ duration: 0.15 }}
        className="absolute"
        style={{ left, top }}
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="w-[420px] bg-white/95 rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden backdrop-blur-md">

          {/* Header */}
          <div className={`px-5 py-4 border-b ${cfg.header} border-opacity-60 flex items-start justify-between`}>
            <div>
              <p className="text-base font-bold text-slate-900">
                {student ? `${student.lastName}, ${student.firstName}` : "Estudiante"}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-mono">{ymd}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors mt-0.5">
              <X size={16} />
            </button>
          </div>

          <div className="p-5 space-y-5">

            {/* Status pills */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">Estado</p>
              <div className="grid grid-cols-2 gap-2">
                {statusOptions.map(opt => {
                  const c = SC[opt.val];
                  const active = status === opt.val;
                  return (
                    <button
                      key={opt.val}
                      disabled={isClosedReadOnly}
                      onClick={() => {
                        setStatus(opt.val);
                        if (opt.val === "PRESENT" || opt.val === "LATE") {
                          setArrivalTime(prev => prev || getNowTimeHm());
                        } else {
                          setDepartureTime("");
                        }
                      }}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                        active
                          ? `${c.badge} ring-1 border-transparent`
                          : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${active ? c.dot : "bg-slate-300"}`} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Times */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Ingreso",  val: arrivalTime,   set: setArrivalTime,   disabled: isClosedReadOnly || !canArrival || lockArrival,   locked: lockArrival   },
                { label: "Salida",   val: departureTime, set: setDepartureTime, disabled: isClosedReadOnly || !allowDepartureInput,          locked: lockDeparture },
              ].map(({ label, val, set, disabled, locked }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
                    {locked && <span className="flex items-center gap-0.5 text-[10px] text-slate-400"><Lock size={10} /> Bloq.</span>}
                  </div>
                  <input
                    type="time"
                    value={val}
                    disabled={disabled}
                    onChange={e => set(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-400 transition-all font-mono"
                  />
                </div>
              ))}
            </div>

            {/* Justification */}
            <div className={`transition-all overflow-hidden ${canJustify ? "max-h-56 opacity-100" : "max-h-0 opacity-0"}`}>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Motivo de justificación</p>
                  <input
                    value={justificationReason}
                    disabled={isClosedReadOnly}
                    onChange={e => setJustificationReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50 transition-all"
                    placeholder="Describe el motivo..."
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Evidencia</p>
                  <label className={`flex items-center gap-2.5 px-3.5 py-3 border border-dashed rounded-xl text-sm cursor-pointer transition-all ${
                    canJustify && !isClosedReadOnly
                      ? "border-slate-300 hover:border-blue-300 hover:bg-blue-50/50 text-slate-600"
                      : "border-slate-200 bg-slate-50 cursor-not-allowed text-slate-400"
                  }`}>
                    <Paperclip size={14} />
                    <span className="truncate">{evidenceFile ? evidenceFile.name : "Seleccionar archivo"}</span>
                    <input
                      type="file"
                      disabled={isClosedReadOnly || !canJustify}
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={e => {
                        const f = e.target.files?.[0] || null;
                        setEvidenceFile(f);
                        setUploadHint(f ? "Se subirá al guardar" : "");
                      }}
                    />
                  </label>
                  {!!cell?.justificationDocumentUrl && !evidenceFile && (
                    <div className="mt-2 flex items-center gap-1.5 text-sm text-emerald-600 font-semibold">
                      <CheckCircle size={13} /> Evidencia adjunta
                    </div>
                  )}
                  {uploadHint && <p className="mt-2 text-sm text-blue-600">{uploadHint}</p>}
                </div>
              </div>
            </div>

            {/* Alerts */}
            {isClosedReadOnly && (
              <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <Lock size={14} className="text-amber-600 shrink-0" />
                <p className="text-sm text-amber-800 font-semibold">Registro cerrado — solo lectura</p>
              </div>
            )}
            {justifyMissing && (
              <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertTriangle size={14} className="text-red-600 shrink-0" />
                <p className="text-sm text-red-800 font-semibold">Falta el motivo de justificación</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2">
            {cell?.id && (
              <button type="button" onClick={onOpenDetail}
                className="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition-all">
                <FileText size={13} /> Ver detalle
              </button>
            )}
            <div className="flex items-center gap-2.5 ml-auto">
              <button type="button" onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-200 rounded-xl transition-all">
                Cancelar
              </button>
              {!isClosedReadOnly && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    if (justifyMissing) {
                      await Swal.fire({ icon: "warning", title: "Motivo requerido", text: "Para marcar como Justificado es obligatorio ingresar el motivo.", confirmButtonColor: "#2563eb" });
                      return;
                    }
                    const completingTimes = status === "PRESENT" && Boolean(arrivalTime) && Boolean(departureTime) && !lockDeparture;
                    if (completingTimes) {
                      const confirm = await Swal.fire({ icon: "warning", title: "Confirmar horarios", text: "Al guardar con hora de ingreso y salida, ya no se podrán modificar después. ¿Deseas continuar?", showCancelButton: true, confirmButtonText: "Sí, guardar", cancelButtonText: "Cancelar", confirmButtonColor: "#2563eb", cancelButtonColor: "#6b7280" });
                      if (!confirm.isConfirmed) return;
                    }
                    setSaving(true);
                    const patch = { status, arrivalTime: canArrival ? arrivalTime : "", departureTime: canDeparture ? departureTime : "", justificationReason: canJustify ? justificationReason : "" };
                    await onSave(patch, canJustify ? evidenceFile : null);
                    setSaving(false);
                    onClose();
                  }}
                  className="px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {saving ? <RefreshCw size={13} className="animate-spin" /> : <CheckCircle size={13} />}
                  {saving ? "Guardando…" : "Guardar"}
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── DayDetailModal — redesigned ── */
function DayDetailModal({ student, ymd, cell, onClose, onViewDocument }) {
  const secureUrl = cell?.justificationDocumentUrl?.replace(/^http:/, "https:");
  const cfg = getCellConfig(cell?.status || "-", cell?.justificationReason);

  const fields = [
    { label: "DNI",      val: student?.documentNumber || "-" },
    { label: "Ingreso",  val: cell?.arrivalTime || "-" },
    { label: "Salida",   val: cell?.departureTime || "-" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.2 }}
        className="relative bg-white/95 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200/80 backdrop-blur-md">

        {/* Header */}
        <div className={`px-5 py-4 border-b ${cfg.header} flex items-start justify-between`}>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {student ? `${student.lastName}, ${student.firstName}` : "Estudiante"}
            </p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="font-mono text-xs text-slate-500">{ymd}</span>
              <StatusBadge status={cell?.status || "-"} />
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Key fields grid */}
          <div className="grid grid-cols-3 gap-3">
            {fields.map(f => (
              <div key={f.label} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">{f.label}</p>
                <p className="text-sm font-bold text-slate-800 font-mono">{f.val}</p>
              </div>
            ))}
          </div>

          {/* Justification */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Justificación</p>
            <p className="text-sm text-slate-700">{cell?.justificationReason || "Sin justificación registrada"}</p>
          </div>

          {/* Document */}
          {secureUrl ? (
            <button type="button" onClick={() => onViewDocument(secureUrl)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors">
              <FileText size={14} /> Ver documento adjunto
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2 py-2.5 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
              <Paperclip size={12} /> Sin documento adjunto
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ── StudentIncidenceModal ── */
function StudentIncidenceModal({ student, attendances, onClose }) {
  const counts = useMemo(() => {
    let inasJust = 0, inasInjust = 0, tardJust = 0, tardInjust = 0;
    for (const a of attendances || []) {
      const st = a.status;
      if (st === "JUSTIFIED") inasJust++;
      else if (st === "ABSENT") inasInjust++;
      else if (st === "LATE" && a.justificationReason) tardJust++;
      else if (st === "LATE") tardInjust++;
    }
    return { inasJust, inasInjust, tardJust, tardInjust };
  }, [attendances]);

  const items = [
    { label: "Inasistencias Justificadas", value: counts.inasJust, color: "blue" },
    { label: "Inasistencias Injustificadas", value: counts.inasInjust, color: "red" },
    { label: "Tardanzas Justificadas", value: counts.tardJust, color: "amber" },
    { label: "Tardanzas Injustificadas", value: counts.tardInjust, color: "orange" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.2 }}
        className="relative bg-white/95 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200/80 backdrop-blur-md">
        <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-800 to-slate-700 flex items-start justify-between">
          <div>
            <p className="text-sm font-bold text-white">
              {student ? `${student.lastName}, ${student.firstName}` : "Estudiante"}
            </p>
            <p className="text-xs text-white/60 mt-1">Incidencias registradas</p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          {items.map(item => {
            const colorMap = {
              blue: "from-blue-500 to-blue-600",
              red: "from-red-500 to-red-600",
              amber: "from-amber-500 to-amber-600",
              orange: "from-orange-500 to-orange-600",
            };
            const bgMap = {
              blue: "bg-blue-50 border-blue-200",
              red: "bg-red-50 border-red-200",
              amber: "bg-amber-50 border-amber-200",
              orange: "bg-orange-50 border-orange-200",
            };
            const textMap = {
              blue: "text-blue-800",
              red: "text-red-800",
              amber: "text-amber-800",
              orange: "text-orange-800",
            };
            return (
              <div key={item.label} className={`rounded-xl p-3.5 border ${bgMap[item.color]} flex items-center justify-between`}>
                <p className={`text-sm font-semibold ${textMap[item.color]}`}>{item.label}</p>
                <span className={`text-xl font-black ${textMap[item.color]}`}>{item.value}</span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

/* ── Main page ── */
export default function DailyAttendanceSheetPage() {
  const { user }    = useAuth();
  const navigate    = useNavigate();
  const { classroomId } = useParams();

  const { students, classrooms, loading, fetchAll, fetchStudentsByClassroom, updateAttendance } = useAttendance(user);

  const [sheetLoading, setSheetLoading]         = useState(false);
  const [startingDay, setStartingDay]           = useState(false);
  const [classroomAttendances, setClassroomAttendances] = useState([]);
  const [cellEditor, setCellEditor]             = useState({ open: false, studentId: null, ymd: null, x: 0, y: 0 });
  const [detailModal, setDetailModal]           = useState({ open: false, studentId: null, ymd: null });
  const [docModal, setDocModal]                 = useState({ open: false, url: "", title: "" });
  const [incidenceModal, setIncidenceModal]     = useState({ open: false, studentId: null });
  const [celebrations, setCelebrations]         = useState([]);
  const [blockedReason, setBlockedReason]       = useState("");
  const [lastSync, setLastSync]                 = useState(new Date());
  const [search, setSearch]                     = useState("");
  const [sortDir, setSortDir]                   = useState("asc");

  const todayYmd = useMemo(() => getTodayYmd(), []);
  const todayStr = useMemo(() => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" })).toISOString().split("T")[0], []);

  const currentClassroom = useMemo(
    () => (classrooms || []).find(c => String(c.id) === String(classroomId)) || null,
    [classrooms, classroomId]
  );

  const refresh = async () => {
    setSheetLoading(true);
    try {
      await fetchAll();
      if (classroomId) await fetchStudentsByClassroom(classroomId);
      const response = await attendanceService.getByClassroom(classroomId);
      const list = Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [];
      const filtered = (list || []).filter(a => user?.institutionId ? String(a.institutionId) === String(user.institutionId) : true);
      setClassroomAttendances(filtered.map(a => parseAttendanceFromApi(a)));
      setLastSync(new Date());
    } catch (err) {
      console.error("Error loading daily sheet:", err);
      setClassroomAttendances([]);
      Swal.fire({ icon: "error", title: "No se pudo cargar", text: "Intenta nuevamente.", confirmButtonColor: "#2563eb" });
    } finally {
      setSheetLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.institutionId) return;
    (async () => {
      try {
        const calendars = await calendarService.getByInstitution(user.institutionId);
        const active = (calendars || []).find(c =>
          c.status === "ACTIVE" && todayStr >= String(c.startDate).slice(0, 10) && todayStr <= String(c.endDate).slice(0, 10)
        );
        if (!active?.id) return;
        const { events = [] } = await calendarService.getWithEvents(active.id);
        const todayEvents = events.filter(ev => {
          if (ev.status && ev.status !== "ACTIVE") return false;
          const s = String(ev.startDate).slice(0, 10);
          const e = String(ev.endDate || ev.startDate).slice(0, 10);
          return todayStr >= s && todayStr <= e;
        });
        setCelebrations(todayEvents);
        const holiday = todayEvents.find(ev => ev.isHoliday);
        if (holiday) setBlockedReason(`Feriado: "${holiday.title}". No se puede registrar asistencia.`);
      } catch (e) { console.error(e); }
    })();
  }, [user?.institutionId, todayStr]);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classroomId]);

  const dateColumns = useMemo(() => {
    const set = new Set();
    for (const a of classroomAttendances || []) {
      const ymd = String(a.attendanceDate || "").slice(0, 10);
      if (ymd) set.add(ymd);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [classroomAttendances]);

  const attendanceByStudentDate = useMemo(() => {
    const map = new Map();
    for (const a of classroomAttendances || []) {
      const ymd = String(a.attendanceDate || "").slice(0, 10);
      if (!ymd) continue;
      map.set(`${String(a.studentId)}|${ymd}`, a);
    }
    return map;
  }, [classroomAttendances]);

  const getCell = (studentId, ymd) => attendanceByStudentDate.get(`${String(studentId)}|${ymd}`) || null;

  const rows = useMemo(() => {
    const q = search.toLowerCase();
    return (students || [])
      .slice()
      .sort((a, b) => {
        const an = `${a.lastName || ""} ${a.firstName || ""}`.trim().toLowerCase();
        const bn = `${b.lastName || ""} ${b.firstName || ""}`.trim().toLowerCase();
        return sortDir === "asc" ? an.localeCompare(bn) : bn.localeCompare(an);
      })
      .map((s, i) => ({ idx: i + 1, student: s, todayAttendance: attendanceByStudentDate.get(`${String(s.id)}|${todayYmd}`) || null }))
      .filter(r => {
        if (!q) return true;
        const name = `${r.student.firstName} ${r.student.lastName}`.toLowerCase();
        return name.includes(q) || (r.student.documentNumber || "").includes(q);
      });
  }, [students, attendanceByStudentDate, todayYmd, search, sortDir]);

  const stats = useMemo(() => {
    let present = 0, late = 0, absent = 0, justified = 0;
    for (const r of rows) {
      const st = attendanceByStudentDate.get(`${String(r.student.id)}|${todayYmd}`)?.status || "ABSENT";
      if (st === "PRESENT")   present++;
      else if (st === "LATE") late++;
      else if (st === "JUSTIFIED") justified++;
      else absent++;
    }
    return { total: rows.length, present: present + late, absent, justified };
  }, [rows, attendanceByStudentDate, todayYmd]);

  const todayLabel = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" }))
    .toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" })
    .replace(/^\w/, l => l.toUpperCase());

  const isTeacher = window.location.pathname.includes("/docente/");

  const handleDateDelete = async (ymd) => {
    if (isTeacher) {
      await Swal.fire({ icon: "warning", title: "Acción no permitida", text: "Los docentes no pueden eliminar registros de asistencia.", confirmButtonColor: "#2563eb" });
      return;
    }
    if (ymd !== todayYmd) {
      await Swal.fire({ icon: "info", title: "Solo hoy", text: "Solo se puede restablecer el día de hoy.", confirmButtonColor: "#2563eb" });
      return;
    }
    const records = (classroomAttendances || []).filter(a => String(a.attendanceDate || "").slice(0, 10) === ymd);
    if (!records.length) {
      await Swal.fire({ icon: "info", title: "Sin registros", text: "No hay registros para esta fecha.", confirmButtonColor: "#2563eb" });
      return;
    }
    const confirm = await Swal.fire({ icon: "warning", title: "Restablecer día", text: `Se eliminarán todos los registros de asistencia de ${formatDate(ymd)}. ¿Deseas continuar?`, showCancelButton: true, confirmButtonText: "Sí, eliminar", cancelButtonText: "Cancelar", confirmButtonColor: "#ef4444", cancelButtonColor: "#6b7280" });
    if (!confirm.isConfirmed) return;
    try {
      await Promise.all(records.map(r => attendanceService.delete(r.id).catch(() => {})));
      await refresh();
      await Swal.fire({ icon: "success", title: "Día restablecido", text: "Registros eliminados correctamente.", timer: 1500, showConfirmButton: false });
    } catch (err) {
      console.error("Error deleting day:", err);
      await Swal.fire({ icon: "error", title: "Error", text: "No se pudieron eliminar los registros.", confirmButtonColor: "#2563eb" });
    }
  };

  const classroomName = currentClassroom?.classroomName || currentClassroom?.name || "Aula";
  const classroomSub  = [currentClassroom?.level, currentClassroom?.section].filter(Boolean).join(" · ") || "Hoja de asistencia diaria";

  const ensureCellExists = async ({ studentId, ymd }) => {
    const existing = getCell(studentId, ymd);
    if (existing?.id) return existing;
    if (!user?.institutionId) return null;
    try {
      const now = getPeruNow();
      await attendanceService.create({ studentId, classroomId, institutionId: user.institutionId, attendanceDate: ymd, academicYear: now.getFullYear(), status: "ABSENT", registeredBy: user?.userId || user?.id });
      await refresh();
      return getCell(studentId, ymd);
    } catch (err) {
      if (err?.response?.status === 409) { await refresh(); return getCell(studentId, ymd); }
      console.error("Error creating missing attendance cell:", err);
      return null;
    }
  };

  const saveCell = async ({ studentId, ymd, patch }) => {
    const cell = await ensureCellExists({ studentId, ymd });
    if (!cell?.id) { await Swal.fire({ icon: "warning", title: "No se pudo guardar", text: "No se pudo crear/leer el registro.", confirmButtonColor: "#2563eb" }); return; }
    const isClosed = cell.status === "PRESENT" && Boolean(cell.arrivalTime) && Boolean(cell.departureTime);
    if (isClosed) { await Swal.fire({ icon: "info", title: "Registro cerrado", text: "Este registro ya tiene hora de ingreso y salida.", confirmButtonColor: "#2563eb" }); return; }
    const next = { ...cell, ...patch };
    try { await updateAttendance(cell.id, next); await refresh(); }
    catch (err) { console.error("Error updating attendance row:", err); Swal.fire({ icon: "error", title: "No se pudo guardar", text: "Intenta nuevamente.", confirmButtonColor: "#2563eb" }); }
  };

  const uploadEvidence = async ({ attendanceId, file }) => {
    const { default: apiClient } = await import("@/core/api/apiClient");
    const form = new FormData();
    form.append("file", file);
    const res = await apiClient.post(`/api/attendance/${attendanceId}/upload-justification`, form, { headers: { "Content-Type": "multipart/form-data" } });
    return res?.data?.url || "";
  };

  const ensureTodayExists = async () => {
    if (dateColumns.includes(todayYmd)) return true;
    await Swal.fire({ icon: "warning", title: "Día no iniciado", text: 'Primero presiona "Nuevo Día" para crear la columna de hoy.', confirmButtonColor: "#2563eb" });
    return false;
  };

  const handleStartDay = async () => {
    if (!user?.institutionId) { await Swal.fire({ icon: "warning", title: "Sin institución", text: "Tu usuario no tiene institución asignada.", confirmButtonColor: "#2563eb" }); return; }
    const confirm = await Swal.fire({ icon: "question", title: "Empezar un nuevo día", text: `Se creará una nueva columna para hoy (${todayYmd}) y se registrará AUSENTE a todos los estudiantes.`, showCancelButton: true, confirmButtonText: "Empezar", cancelButtonText: "Cancelar", confirmButtonColor: "#2563eb", cancelButtonColor: "#6b7280" });
    if (!confirm.isConfirmed) return;
    setStartingDay(true);
    try {
      const now = getPeruNow();
      const payload = (students || []).map(s => ({ studentId: s.id, classroomId, institutionId: user.institutionId, attendanceDate: todayYmd, academicYear: now.getFullYear(), status: "ABSENT", registeredBy: user?.userId || user?.id }));
      if (!payload.length) { await Swal.fire({ icon: "warning", title: "Sin estudiantes", text: "No hay estudiantes registrados en este aula.", confirmButtonColor: "#2563eb" }); return; }
      try { await attendanceService.bulkCreate(payload); }
      catch (bulkErr) {
        if (bulkErr?.response?.status === 500) {
          const results = await Promise.allSettled(payload.map(row => attendanceService.create(row)));
          const failed = results.filter(r => r.status === "rejected");
          if (failed.length === results.length) { const allConflicts = failed.every(f => f?.reason?.response?.status === 409); if (allConflicts) throw { response: { status: 409 } }; throw bulkErr; }
        } else throw bulkErr;
      }
      await refresh();
    } catch (err) {
      if (err?.response?.status === 409) await Swal.fire({ icon: "info", title: "Fecha ya agregada", text: `La fecha ${todayYmd} ya está registrada.`, confirmButtonColor: "#2563eb" });
      else { console.error(err); await Swal.fire({ icon: "error", title: "No se pudo empezar", text: "Ocurrió un error. Intenta nuevamente.", confirmButtonColor: "#2563eb" }); }
    } finally { setStartingDay(false); }
  };

  const handleExport = async () => {
    const dateOptions = (dateColumns || []).map(d => String(d).slice(0, 10)).filter(Boolean);
    const fmtShort = d => `${d.slice(8,10)}/${d.slice(5,7)}/${d.slice(0,4)}`;
    const defaultDay = dateOptions.includes(todayYmd) ? todayYmd : (dateOptions[dateOptions.length - 1] || "");
    const optionsHtml = dateOptions.length > 0
      ? dateOptions.map(d => `<option value="${d}" ${d === defaultDay ? "selected" : ""}>${fmtShort(d)}</option>`).join("")
      : `<option value="" selected>No hay fechas registradas</option>`;

    const res = await Swal.fire({
      title: "Exportar reporte",
      html: `<style>.swal2-popup.exp-modal{border-radius:16px!important;padding:18px 18px 14px!important;box-shadow:0 24px 60px rgba(15,23,42,.22)!important;border:1px solid #e2e8f0!important}.swal2-title.exp-title{margin:0 0 10px 0!important;padding:0!important;font-size:16px!important;font-weight:800!important;color:#0f172a!important;text-align:left!important}.swal2-html-container.exp-html{margin:0!important;padding:0!important;text-align:left!important}.swal2-actions.exp-actions{margin:14px 0 0!important;padding-top:14px!important;border-top:1px solid #e2e8f0!important;gap:10px!important;justify-content:flex-end!important}.swal2-confirm.exp-confirm{border-radius:10px!important;padding:10px 16px!important;font-weight:800!important}.swal2-cancel.exp-cancel{border-radius:10px!important;padding:10px 16px!important;font-weight:700!important}.exp-wrap{color:#0f172a}.exp-grid{display:grid;grid-template-columns:1fr;gap:12px}.exp-full{grid-column:1/-1}.exp-label{display:block;font-weight:700;font-size:12px;margin-bottom:6px;color:#0f172a}.exp-field{width:100%;height:44px;padding:0 12px;border-radius:12px;border:1px solid #dbe3ef;background:#fff;outline:none;transition:box-shadow .15s ease,border-color .15s ease;box-sizing:border-box}.exp-field:focus{border-color:#2563eb;box-shadow:0 0 0 4px rgba(37,99,235,.16)}select.exp-field{-webkit-appearance:none;appearance:none;padding-right:44px;background-repeat:no-repeat;background-position:right 14px center;background-size:16px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 20 20' fill='none'%3E%3Cpath d='M6 8l4 4 4-4' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}.exp-muted{color:#64748b;font-size:12px;line-height:1.35}.exp-note{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px}.exp-note b{color:#0f172a}</style><div class="exp-wrap"><div class="exp-grid"><div><label class="exp-label" for="fmt">Formato</label><select id="fmt" class="exp-field"><option value="pdf">PDF</option><option value="csv">Excel (CSV)</option></select></div><div><label class="exp-label" for="scope">Alcance</label><select id="scope" class="exp-field"><option value="day">Un día</option><option value="all">Todos los días</option></select></div><div id="dateWrap" class="exp-full"><label class="exp-label" for="day">Fecha</label><select id="day" class="exp-field" ${dateOptions.length === 0 ? "disabled" : ""}>${optionsHtml}</select><div class="exp-muted" style="margin-top:6px">Solo se muestran fechas registradas en el aula.</div></div><div class="exp-note exp-full"><div class="exp-muted"><b>Todos los días</b> exporta todas las fechas del aula. En <b>PDF</b> se genera <b>una página por día</b>.</div></div></div></div>`,
      didOpen: () => {
        const scope = document.getElementById("scope");
        const dateWrap = document.getElementById("dateWrap");
        const toggle = () => { dateWrap.style.display = scope.value === "day" ? "block" : "none"; };
        scope.addEventListener("change", toggle);
        toggle();
      },
      preConfirm: () => ({ fmt: document.getElementById("fmt").value, scope: document.getElementById("scope").value, day: document.getElementById("day")?.value }),
      width: 640, background: "#ffffff",
      customClass: { popup: "exp-modal", title: "exp-title", htmlContainer: "exp-html", actions: "exp-actions", confirmButton: "exp-confirm", cancelButton: "exp-cancel" },
      showCancelButton: true, confirmButtonText: "Exportar", cancelButtonText: "Cancelar", confirmButtonColor: "#2563eb", cancelButtonColor: "#64748b",
    });
    if (!res.isConfirmed) return;

    const { fmt, scope, day } = res.value || {};
    if (scope === "day" && !day) { await Swal.fire({ icon: "info", title: "Sin fechas registradas", text: "Aún no hay fechas registradas.", confirmButtonColor: "#2563eb" }); return; }
    const institutionRes = user?.institutionId ? await attendanceService.getInstitutionById(user.institutionId) : null;

    if (fmt === "pdf") {
      if (scope === "all") { await exportAttendancePdfAllDays({ institutionResponse: institutionRes?.data ?? institutionRes, classroomName: currentClassroom?.classroomName || "", dateColumns, students, getCell }); return; }
      const dateYmd = day || todayYmd;
      const dayAttendances = (classroomAttendances || []).filter(a => String(a.attendanceDate || "").slice(0, 10) === String(dateYmd).slice(0, 10));
      await exportAttendancePdf({ institutionResponse: institutionRes?.data ?? institutionRes, classroomName: currentClassroom?.classroomName || "", dateYmd, students, attendances: dayAttendances });
      return;
    }
    exportAttendanceCsv({ classroomName: currentClassroom?.classroomName || "", dateColumns: scope === "day" ? [day || todayYmd] : dateColumns, students, getCell });
  };

  /* ── Render ── */
  return (
    <div className="min-h-screen bg-slate-50">

      {/* Topbar */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 shadow-md rounded-b-2xl">
        <div className="max-w-full mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button onClick={() => navigate("/auxiliar/asistencia")}
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all shrink-0">
              <ChevronLeft size={20} />
            </button>
            <div className="min-w-0">
              <p className="font-bold text-white text-base truncate leading-tight">{classroomName}</p>
              <p className="text-xs text-white/60 leading-tight">{classroomSub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-sm text-white/70 hidden md:block">{todayLabel}</span>

            <button onClick={refresh} disabled={sheetLoading} title="Actualizar"
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all disabled:opacity-50">
              <RefreshCw size={16} className={sheetLoading ? "animate-spin" : ""} />
            </button>

            <span className="hidden sm:flex items-center gap-2 text-sm text-white/60 border border-white/15 rounded-full px-3 py-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              {lastSync.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}
            </span>

            <button onClick={handleExport} disabled={sheetLoading || startingDay}
              className="hidden sm:flex items-center gap-2 text-sm px-4 py-2 border border-white/20 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all font-semibold disabled:opacity-40">
              <Download size={14} /> Exportar
            </button>

            <button onClick={handleStartDay} disabled={isTeacher || sheetLoading || startingDay || !!blockedReason}
              className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl transition-colors font-semibold backdrop-blur-sm ${
                isTeacher
                  ? "bg-white/10 text-white/30 cursor-not-allowed"
                  : "bg-white/15 hover:bg-white/25 active:bg-white/35 text-white disabled:opacity-40 disabled:cursor-not-allowed"
              }`}
              title={isTeacher ? "Solo el auxiliar puede iniciar un nuevo día" : ""}>
              {startingDay ? <RefreshCw size={14} className="animate-spin" /> : <Plus size={14} />}
              Nuevo Día
            </button>
          </div>
        </div>
      </div>

      <div className="w-full px-10 py-10 space-y-8">

        {/* Alerts */}
        <AnimatePresence>
          {blockedReason && <AlertBanner type="holiday" message={blockedReason} />}
          {!blockedReason && celebrations.length > 0 && (
            <AlertBanner type="event" message={celebrations.map(e => e.title).join(" · ")} />
          )}
        </AnimatePresence>

        {/* Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          <MetricCard icon={Users}       label="Total"        value={sheetLoading ? "–" : stats.total}      color="slate"   />
          <MetricCard icon={UserCheck}   label="Presentes"    value={sheetLoading ? "–" : stats.present}    color="emerald" />
          <MetricCard icon={MinusCircle} label="Justificados" value={sheetLoading ? "–" : stats.justified}  color="amber"   />
          <MetricCard icon={UserX}       label="Ausentes"     value={sheetLoading ? "–" : stats.absent}     color="red"     />
        </div>

        {/* Table */}
        <div className="bg-white/90 border border-slate-100/80 rounded-2xl shadow-sm overflow-hidden backdrop-blur-sm">

          {/* Controls */}
          <div className="px-6 py-5 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center gap-5">
            <h2 className="text-base font-bold text-slate-700 flex items-center gap-2.5 shrink-0">
              <Activity size={16} className="text-slate-400" />
              Hoja de asistencia
              <span className="text-sm font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">{rows.length}</span>
            </h2>

            <div className="sm:ml-auto flex items-center gap-2.5">
              <button onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl px-3 py-2 font-semibold transition-all hover:bg-slate-50">
                <ArrowUpDown size={13} />
                {sortDir === "asc" ? "A–Z" : "Z–A"}
              </button>

              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" placeholder="Buscar por nombre o DNI…" value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50 transition-all" />
              </div>
            </div>
          </div>

          {/* Column headers */}
          {!sheetLoading && rows.length > 0 && (
            <div className="flex items-center gap-5 px-6 py-4 bg-slate-50/80 border-b border-slate-100 text-xs text-slate-400 font-semibold uppercase tracking-wide">
              <span className="w-8 text-center">N°</span>
              <span className="w-24">DNI</span>
              <span className="flex-1">Estudiante</span>
              <div className="hidden sm:flex items-center gap-3">
                {dateColumns.map(d => (
                  <button key={d} onClick={() => handleDateDelete(d)}
                    className={`w-9 text-center cursor-pointer transition-colors relative group ${d === todayYmd ? "text-blue-500" : "text-slate-400 hover:text-red-500"}`}
                    title={d === todayYmd ? (isTeacher ? "Solo auxiliar puede eliminar" : "Haz clic para restablecer este día") : "Solo se puede restablecer el día de hoy"}>
                    {formatDate(d)}
                    {d === todayYmd && !isTeacher && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-[8px] font-bold">×</span>
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <span className="w-28 text-right hidden sm:block">Estado hoy</span>
              <span className="w-16 hidden sm:block" />
            </div>
          )}

          {/* Rows */}
          {sheetLoading ? (
            <div>{Array.from({ length: 7 }).map((_, i) => <SkeletonRow key={i} />)}</div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4 text-slate-400">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center">
                <Users size={28} strokeWidth={1.5} />
              </div>
              <p className="text-base font-medium">
                {search ? "Sin resultados para esta búsqueda" : "Sin estudiantes registrados"}
              </p>
              {search && (
                <button onClick={() => setSearch("")} className="text-sm text-blue-600 hover:underline font-semibold">
                  Limpiar búsqueda
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              <AnimatePresence>
                {rows.map((r, i) => {
                  const todayAtt = r.todayAttendance;
                  const status = todayAtt?.status || "-";
                  const name = `${r.student.lastName} ${r.student.firstName}`;
                  const dni = r.student.documentNumber || "-";
                  const cfg = getCellConfig(status, todayAtt?.justificationReason);

                  return (
                    <motion.div
                      key={r.student.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(i * 0.02, 0.25) }}
                      onClick={e => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setCellEditor({ open: true, studentId: r.student.id, ymd: todayYmd, x: rect.left + rect.width / 2, y: rect.bottom + 8 });
                      }}
                      className="flex items-center gap-5 px-6 py-3.5 hover:bg-slate-50/80 cursor-pointer group transition-colors"
                    >
                      {/* N° */}
                      <span className="w-8 text-center text-xs text-slate-300 font-semibold shrink-0">{r.idx}</span>

                      {/* DNI */}
                      <span className="w-24 text-xs font-mono text-slate-400 shrink-0 truncate">{dni}</span>

                      {/* Name */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">{name}</p>
                      </div>

                      {/* History days */}
                      <div className="hidden sm:flex items-center gap-2.5 shrink-0">
                        {dateColumns.map(d => (
                          <DayCell key={d} cell={getCell(r.student.id, d)} isToday={d === todayYmd} />
                        ))}
                      </div>

                      {/* Today status */}
                      <div className="hidden sm:block shrink-0 w-28 text-right">
                        <StatusBadge cell={todayAtt} />
                      </div>

                      {/* Mobile dot */}
                      <span className={`sm:hidden w-3 h-3 rounded-full shrink-0 ${cfg.dot}`} />

                      <div className="hidden sm:flex items-center gap-1 w-16 shrink-0 justify-end">
                        <button onClick={e => { e.stopPropagation(); setIncidenceModal({ open: true, studentId: r.student.id }); }}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-300 hover:text-slate-600 transition-all"
                          title="Ver incidencias">
                          <ClipboardList size={13} />
                        </button>
                        <MoreHorizontal size={16} className="text-slate-200 group-hover:text-slate-400 transition-colors shrink-0" />
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {cellEditor.open && (
          <CellEditorPopover
            x={cellEditor.x} y={cellEditor.y}
            student={(students || []).find(s => String(s.id) === String(cellEditor.studentId)) || null}
            ymd={cellEditor.ymd}
            cell={getCell(cellEditor.studentId, cellEditor.ymd)}
            onClose={() => setCellEditor({ open: false, studentId: null, ymd: null, x: 0, y: 0 })}
            onSave={async (patch, evidenceFile) => {
              const ensured = await ensureCellExists({ studentId: cellEditor.studentId, ymd: cellEditor.ymd });
              if (!ensured?.id) return;
              let evidenceUrl = ensured.justificationDocumentUrl || "";
              if (evidenceFile) {
                try { evidenceUrl = await uploadEvidence({ attendanceId: ensured.id, file: evidenceFile }); }
                catch (err) { console.error("Error uploading evidence:", err); await Swal.fire({ icon: "error", title: "No se pudo subir la evidencia", text: "Intenta nuevamente.", confirmButtonColor: "#2563eb" }); return; }
              }
              await saveCell({ studentId: cellEditor.studentId, ymd: cellEditor.ymd, patch: evidenceUrl ? { ...patch, justificationDocumentUrl: evidenceUrl } : patch });
            }}
            onOpenDetail={() => setDetailModal({ open: true, studentId: cellEditor.studentId, ymd: cellEditor.ymd })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailModal.open && (
          <DayDetailModal
            student={(students || []).find(s => String(s.id) === String(detailModal.studentId)) || null}
            ymd={detailModal.ymd}
            cell={getCell(detailModal.studentId, detailModal.ymd)}
            onClose={() => setDetailModal({ open: false, studentId: null, ymd: null })}
            onViewDocument={url => setDocModal({ open: true, url, title: "Documento de Justificación" })}
          />
        )}
      </AnimatePresence>

      <ViewDocumentModal
        open={docModal.open}
        onClose={() => setDocModal({ open: false, url: "", title: "" })}
        documentUrl={docModal.url}
        title={docModal.title || "Documento"}
      />

      <AnimatePresence>
        {incidenceModal.open && (
          <StudentIncidenceModal
            student={(students || []).find(s => String(s.id) === String(incidenceModal.studentId)) || null}
            attendances={(classroomAttendances || []).filter(a => String(a.studentId) === String(incidenceModal.studentId))}
            onClose={() => setIncidenceModal({ open: false, studentId: null })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}