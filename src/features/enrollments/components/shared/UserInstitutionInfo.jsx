import PropTypes from "prop-types";
import { Building2, CheckCircle } from "lucide-react";

/**
 * Componente para mostrar información de la institución del usuario autenticado
 */
export function UserInstitutionInfo({ institutionId, className = "" }) {
  return (
    <div className={`bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
          <Building2 className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-blue-900">
              Institución Asignada
            </p>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
          <p className="text-xs text-blue-700 mt-1">
            La matrícula se creará automáticamente en su institución asignada
          </p>
          <p className="text-xs text-blue-600 font-mono mt-1 bg-blue-100 px-2 py-1 rounded">
            ID: {institutionId}
          </p>
        </div>
      </div>
    </div>
  );
}

UserInstitutionInfo.propTypes = {
  institutionId: PropTypes.string.isRequired,
  className: PropTypes.string,
};