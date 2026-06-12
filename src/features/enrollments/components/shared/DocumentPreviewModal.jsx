import { useEffect } from "react";
import PropTypes from "prop-types";
import { X, Download, FileText, ExternalLink } from "lucide-react";

function getExtension(url) {
  return url.split(".").pop()?.split("?")[0]?.toLowerCase();
}

function isImageUrl(url) {
  if (!url) return false;
  if (url.includes("/image/upload/")) return true;
  return ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"].includes(getExtension(url));
}

function isRawUrl(url) {
  if (!url) return false;
  return url.includes("/raw/upload/") && !url.includes("/image/upload/");
}

export function DocumentPreviewModal({ isOpen, onClose, url, title }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !url) return null;

  const isImage = isImageUrl(url);
  const isRaw = isRawUrl(url);
  const isPdf = isRaw && getExtension(url) === "pdf";
  const fileName = title || url.split("/").pop()?.split("?")[0] || "Documento";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        style={{ animation: "fadeIn 0.2s ease-out" }}
        onClick={onClose}
      />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
        style={{ animation: "zoomIn 0.2s ease-out" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {fileName}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Abrir en nueva pestaña"
            >
              <ExternalLink className="h-5 w-5" />
            </a>
            <a
              href={url}
              download
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Descargar"
            >
              <Download className="h-5 w-5" />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors ml-2"
              title="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-gray-50 p-4 flex items-center justify-center min-h-[300px]">
          {isImage ? (
            <div className="flex flex-col items-center gap-4">
              <img
                src={url}
                alt={fileName}
                className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-lg"
              />
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm text-sm font-medium"
              >
                <ExternalLink className="h-4 w-4" />
                Abrir documento completo
              </a>
            </div>
          ) : isPdf ? (
            <div className="flex flex-col items-center gap-4 w-full h-full">
              <object
                data={url}
                type="application/pdf"
                className="w-full min-h-[75vh] rounded-lg border-0"
              >
                <div className="flex flex-col items-center justify-center text-gray-500 py-12">
                  <FileText className="h-16 w-16 mb-4 text-gray-300" />
                  <p className="text-lg font-medium text-gray-700 mb-1">El navegador no pudo renderizar el PDF</p>
                  <p className="text-sm text-gray-400 mb-6">Haz clic abajo para abrirlo</p>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Abrir documento
                  </a>
                </div>
              </object>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm text-sm font-medium flex-shrink-0"
              >
                <ExternalLink className="h-4 w-4" />
                Abrir documento completo
              </a>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 py-12">
              <FileText className="h-20 w-20 mb-4 text-gray-300" />
              <p className="text-lg font-medium text-gray-700 mb-1">Vista previa no disponible</p>
              <p className="text-sm text-gray-400 mb-6">Este tipo de archivo no se puede previsualizar</p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
              >
                <ExternalLink className="h-4 w-4" />
                Abrir documento
              </a>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes zoomIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

DocumentPreviewModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  url: PropTypes.string,
  title: PropTypes.string,
};
