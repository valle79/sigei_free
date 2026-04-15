import { useState } from "react";
import PropTypes from "prop-types";
import { FileText, Loader2 } from "lucide-react";
import { pdfExportService } from "../../services/pdfExportService";

/**
 * Botón para exportar matrículas a PDF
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

  const handleExportSingle = async () => {
    if (!enrollment) return;

    setIsExporting(true);
    setExportError(null);

    try {
      await pdfExportService.exportEnrollment(enrollment, institution);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error al exportar PDF";
      setExportError(errorMessage);
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportMultiple = async () => {
    if (enrollments.length === 0) return;

    setIsExporting(true);
    setExportError(null);

    try {
      await pdfExportService.exportEnrollmentList(enrollments, institution);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error al exportar PDFs";
      setExportError(errorMessage);
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPeriodReport = async () => {
    if (!period || enrollments.length === 0) return;

    setIsExporting(true);
    setExportError(null);

    try {
      await pdfExportService.exportAcademicPeriodReport(period, enrollments, institution);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error al exportar reporte";
      setExportError(errorMessage);
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = () => {
    if (variant === "single") {
      handleExportSingle();
    } else if (variant === "period") {
      handleExportPeriodReport();
    } else {
      handleExportMultiple();
    }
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
        title="Exportar PDF"
      >
        {isExporting ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
        {label && <span>{label}</span>}
      </button>

      {/* Mostrar error si existe */}
      {exportError && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-medium text-red-800">Error al exportar PDF</h3>
              <p className="text-sm text-red-700 mt-1">{exportError}</p>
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
