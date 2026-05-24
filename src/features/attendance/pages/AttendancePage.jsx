import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Users, CheckCircle2, Clock, AlertCircle,
  ChevronRight, Search, Activity, AlertTriangle, CalendarDays,
  TrendingUp, RefreshCw,
} from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useAttendance } from "../hooks/useAttendance";
import { attendanceService } from "../services/attendanceService";
import { calendarService } from "@/features/events/services/calendarService";

/* ── Helpers ── */
const TODAY = () => new Date().toISOString().split("T")[0];
const LIMA_NOW = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Lima" }));

const STATUS = {
  completed:   { label: "Completado", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500", bar: "bg-emerald-500" },
  "in-progress":{ label: "En proceso", cls: "bg-blue-50 text-blue-700 ring-blue-200",     dot: "bg-blue-500",    bar: "bg-blue-500"    },
  pending:     { label: "Pendiente",   cls: "bg-slate-100 text-slate-500 ring-slate-200",  dot: "bg-slate-400",   bar: "bg-slate-300"   },
};

/* ── Sub-components ── */
function MetricCard({ icon: Icon, label, value, sub, color = "slate" }) {
  const colors = {
    slate:   "bg-slate-50 text-slate-400",
    emerald: "bg-emerald-50 text-emerald-500",
    blue:    "bg-blue-50 text-blue-500",
    amber:   "bg-amber-50 text-amber-500",
  };
  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 flex items-start gap-3 shadow-sm">
      <div className={`p-2 rounded-lg ${colors[color]}`}>
        <Icon size={16} strokeWidth={1.8} />
      </div>
      <div>
        <p className="text-xs text-slate-400 mb-0.5">{label}</p>
        <p className="text-2xl font-semibold text-slate-800 leading-none">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const { label, cls, dot } = STATUS[status] || STATUS.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ring-1 ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

function ProgressBar({ pct, status }) {
  const { bar } = STATUS[status] || STATUS.pending;
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${bar}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      <span className="text-xs text-slate-400 w-7 text-right">{pct}%</span>
    </div>
  );
}

function AlertBanner({ type, message }) {
  const styles = {
    holiday: "bg-red-50 border-red-200 text-red-700",
    event:   "bg-amber-50 border-amber-200 text-amber-700",
  };
  const Icon = type === "holiday" ? AlertTriangle : CalendarDays;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-2.5 px-4 py-3 rounded-lg border text-sm mb-3 ${styles[type]}`}
    >
      <Icon size={15} className="mt-0.5 shrink-0" strokeWidth={2} />
      <p>{message}</p>
    </motion.div>
  );
}

/* ── Main ── */
export default function AttendancePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { classrooms, loading, fetchAll, fetchClassroomsByInstitution } = useAttendance(user);

  const [celebrations, setCelebrations]   = useState([]);
  const [blockedReason, setBlockedReason] = useState("");
  const [search, setSearch]               = useState("");
  const [filter, setFilter]               = useState("todos");
  const [statuses, setStatuses]           = useState({});
  const [progress, setProgress]           = useState({ completed: 0, total: 0, pct: 0, students: 0 });
  const [schedules, setSchedules]         = useState([]);
  const [lastSync, setLastSync]           = useState(new Date());

  /* ── Helpers ── */
  const getStudents = useCallback(async () => {
    if (!user?.institutionId) return [];
    const res = await attendanceService.getStudentsByInstitution(user.institutionId);
    return res?.data || [];
  }, [user?.institutionId]);

  const getAttendances = useCallback(async () => {
    const res = await attendanceService.getByDate(TODAY());
    return Array.isArray(res) ? res : (res?.data || []);
  }, []);

  const calcStatus = (cs, ca) => {
    if (!cs.length || !ca.length) return "pending";
    const exits = ca.filter(a => (a.status === "PRESENT" || a.status === "LATE") && a.departureTime).length;
    const pct = Math.round(((exits / cs.length) * 50) + ((ca.length / cs.length) * 50));
    if (pct >= 100) return "completed";
    if (pct > 0)    return "in-progress";
    return "pending";
  };

  const calcPct = (cs, ca) => {
    if (!cs.length) return 0;
    const exits = ca.filter(a => (a.status === "PRESENT" || a.status === "LATE") && a.departureTime).length;
    return Math.min(100, Math.round(((exits / cs.length) * 50) + ((ca.length / cs.length) * 50)));
  };

  /* ── Load statuses + progress ── */
  const loadData = useCallback(async () => {
    if (!classrooms.length) return;
    try {
      const [students, attendances] = await Promise.all([getStudents(), getAttendances()]);
      const newStatuses = {};
      const newPcts = {};
      let completed = 0;

      classrooms.forEach(c => {
        const cs = students.filter(s => s.classroomId === c.id);
        const ca = attendances.filter(a => a.classroomId === c.id);
        const st = calcStatus(cs, ca);
        newStatuses[c.id] = st;
        newPcts[c.id] = calcPct(cs, ca);
        if (st === "completed") completed++;
      });

      setStatuses({ ...newStatuses, _pcts: newPcts });
      setProgress({
        completed,
        total: classrooms.length,
        pct: classrooms.length ? Math.round((completed / classrooms.length) * 100) : 0,
        students: students.length,
      });
      setLastSync(new Date());
    } catch (e) {
      console.error(e);
    }
  }, [classrooms, getStudents, getAttendances]);

  /* ── Calendar context ── */
  useEffect(() => {
    if (!user?.institutionId) return;
    (async () => {
      try {
        const todayStr = LIMA_NOW().toISOString().split("T")[0];
        const calendars = await calendarService.getByInstitution(user.institutionId);
        const active = (calendars || []).find(c =>
          c.status === "ACTIVE" &&
          todayStr >= String(c.startDate).slice(0, 10) &&
          todayStr <= String(c.endDate).slice(0, 10)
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
  }, [user?.institutionId]);

  /* ── Init & polling ── */
  useEffect(() => {
    fetchAll();
    if (user?.institutionId) {
      fetchClassroomsByInstitution(user.institutionId);
      attendanceService.getInstitutionDetail?.(user.institutionId)
        .then(d => setSchedules(d?.schedules || []))
        .catch(() => {});
    }
    const id = setInterval(() => { fetchAll(); }, 30000);
    return () => clearInterval(id);
  }, [fetchAll, fetchClassroomsByInstitution, user?.institutionId]);

  useEffect(() => { loadData(); }, [loadData]);

  /* ── Derived ── */
  const pcts     = statuses._pcts || {};
  const FILTERS  = ["todos", "completed", "in-progress", "pending"];
  const filtered = classrooms.filter(c => {
    const name  = (c.classroomName || c.name || "").toLowerCase();
    const matchQ = name.includes(search.toLowerCase());
    const matchF = filter === "todos" || (statuses[c.id] || "pending") === filter;
    return matchQ && matchF;
  });

  const todayLabel = LIMA_NOW().toLocaleDateString("es-PE", {
    weekday: "long", day: "numeric", month: "long",
  }).replace(/^\w/, l => l.toUpperCase());

  /* ── Loading ── */
  if (loading && !classrooms.length) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-600 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Cargando panel…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Topbar ── */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-20">
        <div className="max-w-full mx-auto px-5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-slate-800 rounded-md flex items-center justify-center">
              <BookOpen size={13} color="white" strokeWidth={2} />
            </div>
            <span className="font-semibold text-slate-800 text-[15px]">Control de Asistencia</span>
            {schedules.map((s, i) => (
              <span key={i} className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400 border border-slate-100 rounded-full px-2.5 py-0.5 ml-1">
                <Clock size={10} /> {s.startTime}–{s.endTime} {s.shift === "MAÑANA" ? "M" : "T"}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:block">{todayLabel}</span>
            <button
              onClick={loadData}
              className="text-slate-400 hover:text-slate-600 transition-colors"
              title="Actualizar"
            >
              <RefreshCw size={14} />
            </button>
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              {lastSync.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>
      </div>

      <div className="w-full px-6 py-6 space-y-5">

        {/* ── Alerts ── */}
        <AnimatePresence>
          {blockedReason && <AlertBanner type="holiday" message={blockedReason} />}
          {!blockedReason && celebrations.length > 0 && (
            <AlertBanner type="event" message={celebrations.map(e => e.title).join(" · ")} />
          )}
        </AnimatePresence>

        {/* ── Metrics ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <MetricCard icon={BookOpen}     label="Aulas"        value={progress.total}     color="slate"   />
          <MetricCard icon={Users}        label="Estudiantes"  value={progress.students}  color="blue"    />
          <MetricCard icon={CheckCircle2} label="Completadas"  value={progress.completed} color="emerald" sub={`${progress.pct}% del día`} />
          <MetricCard icon={AlertCircle}  label="Pendientes"   value={progress.total - progress.completed} color="amber" />
        </div>

        {/* ── Progress overview ── */}
        <div className="px-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <TrendingUp size={14} className="text-slate-400" /> Progreso global
            </h2>
            <span className="text-xs text-slate-400">{progress.completed}/{progress.total} aulas</span>
          </div>
          <div className="space-y-3">
            {classrooms.map(c => {
              const st  = statuses[c.id] || "pending";
              const pct = pcts[c.id] ?? 0;
              return (
                <div key={c.id}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-700 truncate max-w-[60%]">
                      {c.classroomName || c.name}
                    </span>
                    <StatusBadge status={st} />
                  </div>
                  <ProgressBar pct={pct} status={st} />
                </div>
              );
            })}
            {!classrooms.length && (
              <p className="text-sm text-slate-400 text-center py-4">Sin aulas registradas</p>
            )}
          </div>
        </div>

        {/* ── Classrooms table ── */}
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center gap-3">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2 shrink-0">
              <Activity size={14} className="text-slate-400" /> Aulas ({filtered.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-xs px-3 py-1 rounded-full border transition-all ${
                    filter === f
                      ? "bg-slate-800 text-white border-slate-800"
                      : "border-slate-200 text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {f === "todos" ? "Todos" : STATUS[f]?.label}
                </button>
              ))}
            </div>
            <div className="relative sm:ml-auto w-full sm:w-48">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar aula…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-slate-400 transition-colors"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
              <BookOpen size={28} strokeWidth={1.2} />
              <p className="text-sm">No se encontraron aulas</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              <AnimatePresence>
                {filtered.map((c, i) => {
                  const st  = statuses[c.id] || "pending";
                  const pct = pcts[c.id] ?? 0;
                  return (
                    <motion.div
                      key={c.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      onClick={() => navigate(`/auxiliar/asistencia/aula/${c.id}`)}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 cursor-pointer group transition-colors"
                    >
                      <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                        <BookOpen size={15} className="text-slate-500" strokeWidth={1.8} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {c.classroomName || c.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-slate-400">
                            {[c.level, c.section].filter(Boolean).join(" · ") || "Sin nivel"}
                          </p>
                          <div className="flex-1 h-1 bg-slate-100 rounded-full max-w-[80px] overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${STATUS[st]?.bar}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.5, ease: "easeOut" }}
                            />
                          </div>
                          <span className="text-xs text-slate-400">{pct}%</span>
                        </div>
                      </div>
                      <StatusBadge status={st} />
                      <ChevronRight
                        size={14}
                        className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all"
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}