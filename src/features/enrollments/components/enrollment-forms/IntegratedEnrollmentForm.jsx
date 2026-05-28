import { useState } from "react";
import PropTypes from "prop-types";
import { User, FileText, CheckCircle, AlertCircle, CreditCard, Shield, Image, Heart, FileCheck, Brain, FileQuestion } from "lucide-react";
import { EnrollmentForm } from "./EnrollmentForm";
import { REQUIRED_DOCUMENTS, createEmptyEnrollment, getDocumentUrlKey } from "../../models/enrollmentModel";
import { useAuth } from "@/core/auth/AuthContext";
import { DocumentUploader } from "../shared/DocumentUploader";
import Badge from "@/shared/components/ui/Badge";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";

/**
 * Formulario de matrícula con componentes compartidos
 */
export function IntegratedEnrollmentForm({
  enrollment,
  onSubmit,
  onCancel,
  isLoading = false,
  integrationOptions = {},
}) {
  const { user } = useAuth();
  const [formData, setFormData] = useState(enrollment || createEmptyEnrollment(user?.institutionId));
  const [activeTab, setActiveTab] = useState("basic");
  const [documents, setDocuments] = useState(
    enrollment
      ? REQUIRED_DOCUMENTS.reduce((acc, doc) => {
        acc[doc.key] = enrollment[doc.key] || false;
        return acc;
      }, {})
      : REQUIRED_DOCUMENTS.reduce((acc, doc) => {
        acc[doc.key] = false;
        return acc;
      }, {})
  );
  const [documentUrls, setDocumentUrls] = useState(
    enrollment
      ? REQUIRED_DOCUMENTS.reduce((acc, doc) => {
        const urlKey = getDocumentUrlKey(doc.key);
        acc[doc.key] = enrollment[urlKey] || null;
        return acc;
      }, {})
      : REQUIRED_DOCUMENTS.reduce((acc, doc) => {
        acc[doc.key] = null;
        return acc;
      }, {})
  );

  // Función para actualizar los datos del formulario desde el EnrollmentForm
  const handleFormDataChange = (updatedData) => {
    setFormData(updatedData);
  };

  const handleFormSubmit = (enrollmentData) => {
    const completeData = {
      ...enrollmentData,
      ...documents,
    };

    // Agregar URLs de documentos
    REQUIRED_DOCUMENTS.forEach((doc) => {
      const urlKey = getDocumentUrlKey(doc.key);
      completeData[urlKey] = documentUrls[doc.key];
    });

    onSubmit(completeData);
  };

  const handleDocumentChange = (docKey, checked) => {
    setDocuments((prev) => ({
      ...prev,
      [docKey]: checked,
    }));
  };

  const handleDocumentUrlChange = (docKey, url) => {
    setDocumentUrls((prev) => ({
      ...prev,
      [docKey]: url,
    }));
    
    if (url) {
      setDocuments((prev) => ({
        ...prev,
        [docKey]: true,
      }));
    }
  };

  const toggleAllDocuments = (checked) => {
    const newDocuments = REQUIRED_DOCUMENTS.reduce((acc, doc) => {
      acc[doc.key] = checked;
      return acc;
    }, {});
    setDocuments(newDocuments);
  };

  // Calcular progreso de documentos
  const totalDocs = REQUIRED_DOCUMENTS.length;
  const completedDocs = Object.values(documents).filter(Boolean).length;
  const progress = Math.round((completedDocs / totalDocs) * 100);

  const requiredDocs = REQUIRED_DOCUMENTS.filter(doc => doc.required);
  const optionalDocs = REQUIRED_DOCUMENTS.filter(doc => !doc.required);
  const completedRequiredDocs = requiredDocs.filter(doc => documents[doc.key]).length;
  const requiredProgress = Math.round((completedRequiredDocs / requiredDocs.length) * 100);

  return (
    <div className="space-y-4">
      {/* Navegación por pestañas */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              type="button"
              onClick={() => setActiveTab("basic")}
              className={`py-3.5 px-6 border-b-2 font-medium text-sm flex items-center transition-colors ${activeTab === "basic"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
            >
              Información Básica
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("documents")}
              className={`py-3.5 px-6 border-b-2 font-medium text-sm flex items-center transition-colors ${activeTab === "documents"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
            >
              Documentos
              <div className="ml-2 flex items-center gap-1">
                <Badge variant={progress === 100 ? "success" : progress >= 70 ? "warning" : "danger"} size="sm">
                  {completedDocs}/{totalDocs}
                </Badge>
              </div>
            </button>
          </nav>
        </div>

        {/* Contenido de las pestañas */}
        <div className="p-5">
          {activeTab === "basic" && (
            <EnrollmentForm
              enrollment={formData}
              onSubmit={handleFormSubmit}
              onCancel={onCancel}
              isLoading={isLoading}
              hideButtons={true} // Ocultamos los botones del formulario básico
              onFormDataChange={handleFormDataChange} // Pasar callback para sincronizar datos
            />
          )}

          {activeTab === "documents" && (
            <div className="space-y-6">
              {/* Header de documentos */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-blue-600" />
                    Documentos Requeridos
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Marque los documentos que el estudiante ha presentado
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleAllDocuments(completedDocs < totalDocs)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                  disabled={isLoading}
                >
                  {completedDocs < totalDocs ? "Marcar todos" : "Desmarcar todos"}
                </button>
              </div>

              {/* Barra de progreso minimalista */}
              <div className="bg-gray-50 rounded-lg p-3.5 border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                  <div className="flex items-center gap-1.5">
                    <span>Progreso Total:</span>
                    <span className="text-gray-900 font-semibold">{completedDocs}/{totalDocs} ({progress}%)</span>
                  </div>
                  <div className="h-3 w-px bg-gray-200 hidden md:block"></div>
                  <div className="flex items-center gap-1.5">
                    <span>Obligatorios:</span>
                    <span className="text-green-600 font-semibold">{completedRequiredDocs}/{requiredDocs.length} ({requiredProgress}%)</span>
                  </div>
                </div>
                <div className="flex-1 max-w-xs bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Documentos Obligatorios */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <h4 className="font-semibold text-gray-900">Documentos Obligatorios</h4>
                  <Badge variant="danger" size="sm">
                    {requiredDocs.length} requeridos
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {requiredDocs.map((doc) => (
                    <DocumentCard
                      key={doc.key}
                      doc={doc}
                      checked={documents[doc.key]}
                      onChange={(checked) => handleDocumentChange(doc.key, checked)}
                      documentUrl={documentUrls[doc.key]}
                      onDocumentUrlChange={(url) => handleDocumentUrlChange(doc.key, url)}
                      disabled={isLoading}
                      required={true}
                    />
                  ))}
                </div>
              </div>

              {/* Documentos Opcionales */}
              {optionalDocs.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    <h4 className="font-semibold text-gray-900">Documentos Opcionales</h4>
                    <Badge variant="primary" size="sm">
                      {optionalDocs.length} opcionales
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {optionalDocs.map((doc) => (
                      <DocumentCard
                        key={doc.key}
                        doc={doc}
                        checked={documents[doc.key]}
                        onChange={(checked) => handleDocumentChange(doc.key, checked)}
                        documentUrl={documentUrls[doc.key]}
                        onDocumentUrlChange={(url) => handleDocumentUrlChange(doc.key, url)}
                        disabled={isLoading}
                        required={false}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Nota informativa */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Información importante:</p>
                    <ul className="space-y-1 text-blue-700">
                      <li>• Los documentos marcados con <span className="text-red-600 font-medium">*</span> son obligatorios para completar la matrícula</li>
                      <li>• Puede marcar documentos opcionales si el estudiante los ha presentado</li>
                      <li>• El progreso se guarda automáticamente al crear la matrícula</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer de acciones dentro de la tarjeta */}
        <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/40 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-b-lg">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <Badge variant={requiredProgress === 100 ? "success" : "danger"} size="sm" dot>
                {requiredProgress === 100 ? 'Obligatorios completos' : 'Faltan obligatorios'}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                variant={progress === 100 ? "success" : progress >= 50 ? "warning" : "danger"} 
                size="sm"
              >
                {progress}% completado
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                const basicData = formData || {};
                handleFormSubmit(basicData);
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {isLoading ? "Guardando..." : enrollment?.id ? "Actualizar Matrícula" : "Crear Matrícula"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Componente para cada tarjeta de documento
 */
function DocumentCard({ doc, checked, onChange, documentUrl, onDocumentUrlChange, disabled, required }) {
  const getDocumentIcon = (key) => {
    const icons = {
      birthCertificate: FileText,
      studentDni: CreditCard,
      guardianDni: User,
      vaccinationCard: Heart,
      disabilityCertificate: Shield,
      utilityBill: FileText,
      psychologicalReport: Brain,
      studentPhoto: Image,
      healthRecord: Heart,
      signedEnrollmentForm: FileCheck,
      dniVerification: CheckCircle
    };
    return icons[key] || FileQuestion;
  };

  const IconComponent = getDocumentIcon(doc.key);

  return (
    <div
      className={`relative p-4 border rounded-lg transition-all duration-200 ${
        checked
          ? required
            ? "border-green-200 bg-green-50/20"
            : "border-blue-200 bg-blue-50/20"
          : "border-gray-200 bg-white hover:border-gray-300 shadow-sm"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <div className="flex items-start gap-3">
        {/* Icono y checkbox */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className={`p-2 rounded-lg border transition-colors ${
            checked 
              ? required
                ? "bg-green-50 text-green-600 border-green-100"
                : "bg-blue-50 text-blue-600 border-blue-100"
              : "bg-gray-50 text-gray-400 border-gray-100"
          }`}>
            <IconComponent className="h-5 w-5" />
          </div>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => onChange(e.target.checked)}
              disabled={disabled}
              className="w-4 h-4 text-blue-600 border-gray-200 rounded focus:ring-blue-500 cursor-pointer"
            />
          </label>
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-medium text-gray-900 text-sm">{doc.label}</span>
            {required && <span className="text-red-500 text-xs font-bold">*</span>}
          </div>
          
          <div className="mb-2">
            <Badge variant={required ? "danger" : "primary"} size="sm">
              {required ? "Obligatorio" : "Opcional"}
            </Badge>
          </div>

          {/* Uploader de documentos */}
          <DocumentUploader
            documentKey={doc.key}
            value={documentUrl}
            onChange={onDocumentUrlChange}
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}

IntegratedEnrollmentForm.propTypes = {
  enrollment: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  integrationOptions: PropTypes.object,
};

DocumentCard.propTypes = {
  doc: PropTypes.object.isRequired,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  documentUrl: PropTypes.string,
  onDocumentUrlChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  required: PropTypes.bool.isRequired,
};
