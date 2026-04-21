import { useState } from "react";
import PropTypes from "prop-types";
import { FileText, Loader2 } from "lucide-react";

/**
 * Botón para exportar matrículas a PDF
 * NOTA: Funcionalidad de exportación PDF pendiente de implementación
 * @param {Object} props - Props del componente
 * @param {Object} props.enrollment - Enrollment individual a exportar
 * @param {Array} props.enrollments - Array de enrollments a exportar
 * @param {Array} props.period - Período académico a reportar
 * @param {Object} props.institution - Datos de la institución
 * @param {string} props.variant - Tipo de exportación: 'single', 'multiple' o 'period'
 * @param {string} props.label - Texto del botón
 * @param {string} props.className - Clases CSS adicionales
 */
export function PdfExportButton({
  enrollment,
  enrollments = [],
  period,
  institution = {},
  variant = "single",
  label,
  className = "",
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(null);

  const handleExport = () => {
    // TODO: Implementar servicio de exportación PDF
    // Este servicio debe ser independiente y no depender de otros microservicios
    setExportError("Funcionalidad de exportación PDF pendiente de implementación");
    console.warn("PDF export functionality not yet implemented");
  };

  const isDisabled =
    isExporting ||
    (variant === "single" && !enrollment) ||
    (variant === "period" && (!period || enrollments.length === 0)) ||
    (variant !== "single" && variant !== "period" && enrollments.length === 0);

  return (
    <div className="pdf-export-container">
      <button
        onClick={handleExport}
        disabled={isDisabled}
        className={`
          text-purple-600 hover:text-purple-900 disabled:text-gray-400
          p-2 rounded transition-colors inline-flex items-center gap-2
          disabled:cursor-not-allowed disabled:opacity-50
          ${className}
        `}
        title="Exportar PDF (Pendiente de implementación)"
      >
        {isExporting ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
        {label && <span>{label}</span>}
      </button>

      {/* Mostrar error si existe */}
      {exportError && (
        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Funcionalidad pendiente</h3>
              <p className="text-sm text-yellow-700 mt-1">{exportError}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

PdfExportButton.propTypes = {
  enrollment: PropTypes.object,
  enrollments: PropTypes.array,
  period: PropTypes.object,
  institution: PropTypes.object,
  variant: PropTypes.oneOf(["single", "multiple", "period"]),
  label: PropTypes.string,
  className: PropTypes.string,
};
