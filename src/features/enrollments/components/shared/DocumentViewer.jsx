import { useState } from "react";
import PropTypes from "prop-types";
import { FileText, Eye, CheckCircle, XCircle } from "lucide-react";
import { REQUIRED_DOCUMENTS, getDocumentUrlKey } from "../../models/enrollmentModel";
import { DocumentPreviewModal } from "./DocumentPreviewModal";

/**
 * Componente para visualizar documentos de una matrícula (modo solo lectura)
 */
export function DocumentViewer({ enrollment }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");

  if (!enrollment) return null;

  const requiredDocs = REQUIRED_DOCUMENTS.filter(doc => doc.required);
  const optionalDocs = REQUIRED_DOCUMENTS.filter(doc => !doc.required);

  const getDocumentIcon = (key) => {
    const icons = {
      birthCertificate: "📄",
      studentDni: "🆔",
      guardianDni: "👤",
      vaccinationCard: "💉",
      disabilityCertificate: "♿",
      utilityBill: "🧾",
      psychologicalReport: "🧠",
      studentPhoto: "📸",
      healthRecord: "🏥",
      signedEnrollmentForm: "📝",
      dniVerification: "✅"
    };
    return icons[key] || "📄";
  };

  const DocumentItem = ({ doc }) => {
    const isChecked = enrollment[doc.key];
    const urlKey = getDocumentUrlKey(doc.key);
    const documentUrl = enrollment[urlKey];

    return (
      <div
        className={`p-4 rounded-lg border-2 transition-all ${
          isChecked
            ? "border-green-300 bg-green-50"
            : "border-gray-200 bg-gray-50"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="text-2xl flex-shrink-0">{getDocumentIcon(doc.key)}</div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-gray-900">{doc.label}</span>
              {doc.required && <span className="text-red-500 text-xs">*</span>}
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              {isChecked ? (
                <div className="flex items-center gap-1 text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Presentado</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-gray-500">
                  <XCircle className="h-4 w-4" />
                  <span className="text-sm">No presentado</span>
                </div>
              )}
            </div>

            {documentUrl && (
              <button
                type="button"
                onClick={() => {
                  setPreviewUrl(documentUrl);
                  setPreviewTitle(doc.label);
                }}
                className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline"
              >
                <Eye className="h-4 w-4" />
                Ver documento
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Calcular estadísticas
  const totalDocs = REQUIRED_DOCUMENTS.length;
  const completedDocs = REQUIRED_DOCUMENTS.filter(doc => enrollment[doc.key]).length;
  const progress = Math.round((completedDocs / totalDocs) * 100);
  
  const completedRequiredDocs = requiredDocs.filter(doc => enrollment[doc.key]).length;
  const requiredProgress = Math.round((completedRequiredDocs / requiredDocs.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header con estadísticas */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-5 border border-blue-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Estado de Documentos
            </h3>
          </div>
          {requiredProgress === 100 && (
            <div className="flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Completo</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Progreso Total</span>
              <span className="text-lg font-bold text-blue-600">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  progress === 100 ? "bg-green-500" : "bg-blue-500"
                }`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {completedDocs} de {totalDocs} documentos
            </p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Documentos Obligatorios</span>
              <span className="text-lg font-bold text-green-600">{requiredProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-green-500 transition-all"
                style={{ width: `${requiredProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {completedRequiredDocs} de {requiredDocs.length} obligatorios
            </p>
          </div>
        </div>
      </div>

      {/* Documentos Obligatorios */}
      <div className="space-y-3">
        <h4 className="font-semibold text-gray-900 flex items-center gap-2">
          <span className="text-red-500">●</span>
          Documentos Obligatorios
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {requiredDocs.map((doc) => (
            <DocumentItem key={doc.key} doc={doc} />
          ))}
        </div>
      </div>

      {/* Documentos Opcionales */}
      {optionalDocs.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
            <span className="text-blue-500">●</span>
            Documentos Opcionales
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {optionalDocs.map((doc) => (
              <DocumentItem key={doc.key} doc={doc} />
            ))}
          </div>
        </div>
      )}

      <DocumentPreviewModal
        isOpen={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        url={previewUrl}
        title={previewTitle}
      />
    </div>
  );
}

DocumentViewer.propTypes = {
  enrollment: PropTypes.object.isRequired,
};
