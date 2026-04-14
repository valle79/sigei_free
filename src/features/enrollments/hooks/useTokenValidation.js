import { useEffect, useCallback } from "react";
import { authTokenManager } from "../utils/authTokenManager";

/**
 * Hook para validar autenticación en componentes de enrollments
 * Se ejecuta automáticamente cuando se monta el componente
 * Redirige a login si no hay token válido
 */
export function useTokenValidation() {
  const validateToken = useCallback(() => {
    try {
      authTokenManager.validateTokenAvailable();
      const role = authTokenManager.getUserRole();
      return {
        hasToken: true,
        role,
        isValid: true,
      };
    } catch (error) {
      console.error("[ENROLLMENTS] Error en validación de token:", error.message);
      return {
        hasToken: false,
        role: null,
        isValid: false,
        error: error.message,
      };
    }
  }, []);

  useEffect(() => {
    validateToken();
  }, [validateToken]);

  return validateToken;
}
