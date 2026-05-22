import { useState, useEffect, useRef } from "react";
import {
  Settings, Database, Trash2, Download, RefreshCw, AlertTriangle, Shield, Plus,
  CheckCircle2, Clock, HardDrive, Loader2, XCircle,
} from "lucide-react";
import { Button, Card } from "@/shared/components/ui";
import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";
import toast from "react-hot-toast";

export default function ConfiguracionPage() {
  const [backups, setBackups] = useState([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [resetModal, setResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [resetting, setResetting] = useState(false);
  const pollingRef = useRef(null);

  useEffect(() => {
    fetchBackups();
    return () => clearInterval(pollingRef.current);
  }, []);

  // Auto-poll every 5s while any backup is still PROCESSING
  useEffect(() => {
    const anyProcessing = backups.some((b) => b.status === "PROCESSING");
    if (anyProcessing) {
      if (!pollingRef.current) {
        pollingRef.current = setInterval(fetchBackups, 5000);
      }
    } else {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, [backups]);

  async function fetchBackups() {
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
  }

  async function handleCreateBackup() {
    setCreatingBackup(true);
    try {
      await apiClient.post(ENDPOINTS.ADMIN.BACKUP_CREATE);
      toast.success("Respaldo en proceso. Se completará en unos minutos.");
      fetchBackups();
    } catch {
      toast.error("No se pudo iniciar el respaldo. Verifique la conexión con el servidor.");
    } finally {
      setCreatingBackup(false);
    }
  }

  async function handleDownloadBackup(backup) {
    try {
      const response = await apiClient.get(ENDPOINTS.ADMIN.BACKUP_DOWNLOAD(backup.id), { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = backup.fileName || `backup_${backup.id}.zip`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("No se pudo descargar el respaldo.");
    }
  }

  async function handleResetSystem() {
    if (resetConfirmText !== "ELIMINAR TODO") return;
    setResetting(true);
    try {
      await apiClient.post(ENDPOINTS.ADMIN.RESET_SYSTEM);
      toast.success("Sistema reiniciado correctamente. Solo se conservó la cuenta administrador.");
      setResetModal(false);
      setResetConfirmText("");
    } catch {
      toast.error("No se pudo reiniciar el sistema. Verifique los permisos del servidor.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gray-100 rounded-xl">
          <Settings className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Configuración</h1>
          <p className="text-sm text-gray-500">Administración general del sistema SIGEI</p>
        </div>
      </div>

      {/* ─── Respaldos ─── */}
      <Card padding="p-0">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary-500" />
            <div>
              <h2 className="text-base font-semibold text-gray-800">Respaldos de Base de Datos</h2>
              <p className="text-xs text-gray-400 mt-0.5">Crea y gestiona respaldos completos del sistema</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchBackups} loading={loadingBackups}>
              Actualizar
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={handleCreateBackup} loading={creatingBackup}>
              Crear Respaldo
            </Button>
          </div>
        </div>

        {loadingBackups ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-7 h-7 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          </div>
        ) : backups.length === 0 ? (
          <div className="text-center py-14">
            <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <HardDrive className="w-7 h-7 text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">No hay respaldos registrados</p>
            <p className="text-xs text-gray-400 mt-1">Crea el primer respaldo del sistema</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {backups.map((b, idx) => {
              const isProcessing = b.status === "PROCESSING";
              const isError = b.status === "ERROR";
              const isDone = b.status === "DONE";

              return (
                <div key={b.id || idx} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                  {/* Status icon */}
                  <div className={`p-2 rounded-lg shrink-0 ${isProcessing ? "bg-yellow-100" : isError ? "bg-red-100" : "bg-green-100"}`}>
                    {isProcessing && <Loader2 className="w-4 h-4 text-yellow-600 animate-spin" />}
                    {isError && <XCircle className="w-4 h-4 text-red-600" />}
                    {isDone && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {b.fileName || b.name || `Respaldo ${idx + 1}`}
                      </p>
                      {isProcessing && (
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium shrink-0">
                          En proceso...
                        </span>
                      )}
                      {isError && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium shrink-0">
                          Error
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <p className="text-xs text-gray-400">
                        {b.createdAt
                          ? new Date(b.createdAt).toLocaleString("es-PE", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
                          : "Fecha no disponible"}
                      </p>
                    </div>
                    {isError && b.error && (
                      <p className="text-xs text-red-500 mt-0.5 truncate">{b.error}</p>
                    )}
                  </div>

                  {isDone && b.sizeKb > 0 && (
                    <p className="text-xs text-gray-400 shrink-0">
                      {b.sizeKb >= 1024 ? `${(b.sizeKb / 1024).toFixed(1)} MB` : `${b.sizeKb} KB`}
                    </p>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={isProcessing ? Loader2 : Download}
                    onClick={() => !isProcessing && handleDownloadBackup(b)}
                    disabled={!isDone}
                  >
                    {isProcessing ? "Procesando" : "Descargar"}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* ─── Zona Peligrosa ─── */}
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
                Elimina todos los registros de todas las tablas y de Keycloak.
                Solo se conserva la cuenta administrador del sistema.
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary-500 shrink-0" />
                <span className="text-xs text-primary-600 font-medium">
                  Se conserva: administrador.sigei@sigei.edu.pe
                </span>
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

      {/* ─── Modal de confirmación de reset ─── */}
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
                <p className="text-xs text-primary-700 font-semibold">
                  Solo se conservará: administrador.sigei@sigei.edu.pe (contraseña: 12345678)
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Para confirmar, escribe{" "}
                <span className="font-bold text-red-600">ELIMINAR TODO</span>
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
