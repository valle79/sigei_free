import { useState, useEffect, useRef, useCallback } from "react";
import {
  Settings, Database, Trash2, Download, RefreshCw, AlertTriangle, Shield, Plus,
  CheckCircle2, Clock, Loader2, XCircle, ChevronDown, ChevronUp,
} from "lucide-react";
import { Button, Card } from "@/shared/components/ui";
import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";
import toast from "react-hot-toast";

const ALL_DATABASES = [
  { key: "sigei_users", label: "Usuarios", description: "Gestión de usuarios y roles" },
  { key: "sigei_students", label: "Estudiantes", description: "Estudiantes y apoderados" },
  { key: "sigei_teachers", label: "Docentes", description: "Registro de docentes" },
  { key: "sigei_institution", label: "Instituciones", description: "Instituciones y aulas" },
  { key: "sigei_enrollments", label: "Matrículas", description: "Matrículas y períodos" },
  { key: "sigei_academic", label: "Académico", description: "Cursos y competencias" },
  { key: "sigei_assistance", label: "Asistencia", description: "Registro de asistencias" },
  { key: "sigei_psychology", label: "Psicología", description: "Evaluaciones psicológicas" },
  { key: "sigei_disciplinary", label: "Disciplinario", description: "Incidencias disciplinarias" },
  { key: "sigei_notifications", label: "Notificaciones", description: "Sistema de notificaciones" },
  { key: "sigei_event", label: "Eventos", description: "Eventos cívicos" },
];

function formatSize(kb) {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

function formatDate(raw) {
  if (!raw) return "—";
  return new Date(raw).toLocaleString("es-PE", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function DatabaseBackupCard({ db, allBackups, onRefresh }) {
  const [creating, setCreating] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const pollingRef = useRef(null);

  const dbBackups = allBackups.filter((b) => b.dbName === db.key);
  const visibleBackups = expanded ? dbBackups.slice(0, 20) : dbBackups.slice(0, 3);
  const hasMore = dbBackups.length > 3;
  const anyProcessing = dbBackups.some((b) => b.status === "PROCESSING");
  const lastBackup = dbBackups.find((b) => b.status === "DONE");

  useEffect(() => {
    if (anyProcessing) {
      if (!pollingRef.current) pollingRef.current = setInterval(onRefresh, 5000);
    } else {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    return () => clearInterval(pollingRef.current);
  }, [anyProcessing, onRefresh]);

  async function handleCreate() {
    setCreating(true);
    try {
      await apiClient.post(ENDPOINTS.ADMIN.BACKUP_CREATE_DB(db.key));
      toast.success(`Respaldo de ${db.label} iniciado.`);
      onRefresh();
    } catch {
      toast.error(`No se pudo iniciar el respaldo de ${db.label}.`);
    } finally {
      setCreating(false);
    }
  }

  async function handleDownload(backup) {
    try {
      const token = localStorage.getItem("access_token");
      const base = import.meta.env.VITE_API_URL || "https://sigei.ddns.net/sigei/gateway";
      const res = await fetch(`${base}${ENDPOINTS.ADMIN.BACKUP_DOWNLOAD(backup.id)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = backup.fileName || `${db.key}_backup.sql`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error("No se pudo descargar el respaldo.");
    }
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center gap-3 p-4 bg-white">
        <div className="p-2 bg-primary-50 rounded-lg shrink-0">
          <Database className="w-4 h-4 text-primary-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800">{db.label}</p>
          <p className="text-xs text-gray-400">{db.description}</p>
          {lastBackup && (
            <p className="text-[11px] text-gray-400 mt-0.5">
              Último: {formatDate(lastBackup.createdAt)} · {formatSize(lastBackup.sizeKb)}
            </p>
          )}
        </div>
        {anyProcessing && (
          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium shrink-0">
            Procesando...
          </span>
        )}
        <button
          onClick={handleCreate}
          disabled={creating || anyProcessing}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-100 disabled:text-gray-400 text-white rounded-lg font-medium transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Respaldar
        </button>
      </div>

      {visibleBackups.length > 0 && (
        <div className="border-t border-gray-100 divide-y divide-gray-50">
          {visibleBackups.map((b, idx) => {
            const isProcessing = b.status === "PROCESSING";
            const isError = b.status === "ERROR";
            const isDone = b.status === "DONE";
            return (
              <div key={b.id || idx} className="flex items-center gap-3 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${isProcessing ? "bg-yellow-100" : isError ? "bg-red-100" : "bg-green-100"}`}>
                  {isProcessing && <Loader2 className="w-3 h-3 text-yellow-600 animate-spin" />}
                  {isError && <XCircle className="w-3 h-3 text-red-600" />}
                  {isDone && <CheckCircle2 className="w-3 h-3 text-green-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-700 truncate font-mono">{b.fileName}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="w-2.5 h-2.5 text-gray-400" />
                    <p className="text-[11px] text-gray-400">{formatDate(b.createdAt)}</p>
                    {isDone && b.sizeKb > 0 && (
                      <span className="text-[11px] text-gray-400 ml-1">· {formatSize(b.sizeKb)}</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => isDone && handleDownload(b)}
                  disabled={!isDone}
                  className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-colors ${isDone ? "text-primary-600 hover:bg-primary-50 cursor-pointer" : "text-gray-300 cursor-not-allowed"}`}
                >
                  {isProcessing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                  {isProcessing ? "Procesando" : "Descargar"}
                </button>
              </div>
            );
          })}
          {hasMore && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full flex items-center justify-center gap-1 py-2 text-xs text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? "Ver menos" : `Ver todos (${dbBackups.length})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function ConfiguracionPage() {
  const [backups, setBackups] = useState([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const [resetModal, setResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);

  const fetchBackups = useCallback(async () => {
    setLoadingBackups(true);
    try {
      const { data } = await apiClient.get(ENDPOINTS.ADMIN.BACKUPS);
      const list = data?.data || data || [];
      setBackups(Array.isArray(list) ? list : []);
    } catch {
      setBackups([]);
    } finally {
      setLoadingBackups(false);
    }
  }, []);

  useEffect(() => {
    fetchBackups();
  }, [fetchBackups]);

  async function handleResetSystem() {
    if (resetConfirmText !== "ELIMINAR TODO") return;
    setResetting(true);
    try {
      await apiClient.post(ENDPOINTS.ADMIN.RESET_SYSTEM);
      toast.success("Sistema reiniciado. Solo se conservó la cuenta administrador.");
      setResetModal(false);
      setResetConfirmText("");
    } catch {
      toast.error("No se pudo reiniciar el sistema.");
    } finally {
      setResetting(false);
    }
  }

  const doneBackups = backups.filter((b) => b.status === "DONE").length;
  const totalSizeKb = backups.filter((b) => b.status === "DONE").reduce((s, b) => s + (b.sizeKb || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gray-100 rounded-xl">
          <Settings className="w-6 h-6 text-gray-600" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">Configuración</h1>
          <p className="text-sm text-gray-500">Administración general del sistema SIGEI</p>
        </div>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchBackups} loading={loadingBackups}>
          Actualizar
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card padding="p-4">
          <p className="text-xs text-gray-400 mb-1">Total respaldos</p>
          <p className="text-2xl font-bold text-gray-900">{backups.length}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-gray-400 mb-1">Completados</p>
          <p className="text-2xl font-bold text-green-600">{doneBackups}</p>
        </Card>
        <Card padding="p-4">
          <p className="text-xs text-gray-400 mb-1">Tamaño total</p>
          <p className="text-2xl font-bold text-primary-600">{formatSize(totalSizeKb)}</p>
        </Card>
      </div>

      <Card padding="p-0">
        <div className="p-5 border-b border-gray-100 flex items-center gap-2">
          <Database className="w-5 h-5 text-primary-500" />
          <div>
            <h2 className="text-base font-semibold text-gray-800">Respaldos por Base de Datos</h2>
            <p className="text-xs text-gray-400 mt-0.5">Crea respaldos individuales por módulo del sistema</p>
          </div>
        </div>
        {loadingBackups && backups.length === 0 ? (
          <div className="flex items-center justify-center py-14">
            <div className="w-7 h-7 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 gap-3">
            {ALL_DATABASES.map((db) => (
              <DatabaseBackupCard
                key={db.key}
                db={db}
                allBackups={backups}
                onRefresh={fetchBackups}
              />
            ))}
          </div>
        )}
      </Card>

      <Card padding="p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-2 bg-red-50 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-red-600">Zona Peligrosa</h2>
            <p className="text-xs text-gray-400 mt-0.5">Acciones irreversibles que afectan al sistema completo</p>
          </div>
        </div>
        <div className="border border-red-200 rounded-xl p-4 bg-red-50/40">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Purgar todos los datos del sistema</p>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Elimina todos los registros de todas las tablas y de Keycloak. Solo se conserva la cuenta administrador del sistema.
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span className="text-xs text-primary-600 font-medium">Se conserva: administrador.sigei@sigei.edu.pe</span>
              </div>
            </div>
            <button
              onClick={() => { setResetModal(true); setResetConfirmText(""); }}
              className="flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Purgar Sistema
            </button>
          </div>
        </div>
      </Card>

      {resetModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-red-100 rounded-xl shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Confirmación requerida</h3>
                <p className="text-sm text-red-500">Esta acción es completamente irreversible</p>
              </div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2">
              <p className="text-sm font-semibold text-red-700">Se eliminarán TODOS los datos del sistema:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-red-600">
                <li>Usuarios, docentes, estudiantes y apoderados</li>
                <li>Instituciones educativas y aulas</li>
                <li>Matrículas, notas y asistencias</li>
                <li>Todas las cuentas de Keycloak</li>
                <li>Reportes y evaluaciones psicológicas</li>
              </ul>
              <div className="pt-1 flex items-center gap-1.5 border-t border-red-200 mt-2">
                <Shield className="w-3.5 h-3.5 text-primary-600 shrink-0" />
                <p className="text-xs text-primary-700 font-semibold">Solo se conservará: administrador.sigei@sigei.edu.pe</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Para confirmar, escribe <span className="font-bold text-red-600">ELIMINAR TODO</span>
              </label>
              <input
                type="text"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                placeholder="ELIMINAR TODO"
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-300"
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={() => { setResetModal(false); setResetConfirmText(""); }}
                disabled={resetting}
              >
                Cancelar
              </Button>
              <button
                onClick={handleResetSystem}
                disabled={resetConfirmText !== "ELIMINAR TODO" || resetting}
                className={[
                  "flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-semibold transition-colors",
                  resetConfirmText === "ELIMINAR TODO" && !resetting
                    ? "bg-red-500 hover:bg-red-600 text-white cursor-pointer"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed",
                ].join(" ")}
              >
                <Trash2 className="w-4 h-4" />
                {resetting ? "Procesando..." : "Purgar Sistema"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
