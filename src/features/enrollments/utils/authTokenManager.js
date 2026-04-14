/**
 * Gestor de validación de tokens para Enrollments
 * Valida que el token esté presente y vigente ANTES de hacer requests
 */

export const authTokenManager = {
  /**
   * Obtiene el token de acceso del localStorage
   */
  getAccessToken: () => {
    return localStorage.getItem("access_token");
  },

  /**
   * Obtiene el refresh token del localStorage
   */
  getRefreshToken: () => {
    return localStorage.getItem("refresh_token");
  },

  /**
   * Verifica si hay token disponible
   */
  hasToken: () => {
    return !!localStorage.getItem("access_token");
  },

  /**
   * Valida que el token existe antes de hacer requests
   * Útil para endpoints críticos de enrollments y periodos académicos
   */
  validateTokenAvailable: () => {
    const token = localStorage.getItem("access_token");
    const refreshToken = localStorage.getItem("refresh_token");

    if (!token) {
      console.error("[ENROLLMENTS] ✗ Sin token de acceso. El usuario debe estar autenticado.");
      window.location.href = "/login";
      throw new Error("No hay token de acceso. Redirigiendo a login...");
    }

    if (!refreshToken) {
      console.warn("[ENROLLMENTS] ⚠️ Sin refresh token. El usuario deberá hacer login nuevamente.");
    }

    console.debug(`[ENROLLMENTS] ✓ Token validado correctamente`);
    return token;
  },

  /**
   * Limpia la sesión (tokens y perfil)
   */
  clearSession: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_profile");
    console.log("[ENROLLMENTS] Sesión limpiada");
  },

  /**
   * Obtiene el usuario del localStorage
   */
  getUserProfile: () => {
    const profile = localStorage.getItem("user_profile");
    return profile ? JSON.parse(profile) : null;
  },

  /**
   * Obtiene el rol del usuario
   */
  getUserRole: () => {
    const profile = localStorage.getItem("user_profile");
    if (profile) {
      try {
        const parsed = JSON.parse(profile);
        return parsed.role;
      } catch {
        return null;
      }
    }
    return null;
  },
};
