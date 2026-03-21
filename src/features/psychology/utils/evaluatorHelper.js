/**
 * Extrae el nombre completo del evaluador desde el objeto user del AuthContext.
 * Soporta campos de Keycloak (given_name/family_name) y del perfil normalizado (firstName/lastName).
 */
export function getEvaluatorName(user) {
     if (!user) return "";
     const first = user.firstName || user.given_name || user.first_name || "";
     const last = user.lastName || user.family_name || user.last_name || "";
     return `${first} ${last}`.trim();
}

/**
 * Extrae el userId del evaluador desde el objeto user del AuthContext.
 * Fallback: lee el sub directamente del JWT almacenado en localStorage.
 */
export function getEvaluatorId(user) {
     if (!user) return "";
     const fromUser = user.userId || user.user_id || user.sub || "";
     if (fromUser) return fromUser;

     // Último recurso: decodificar el token JWT directamente
     try {
          const token = localStorage.getItem("access_token");
          if (token) {
               const payload = token.split(".")[1];
               const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
               return decoded.userId || decoded.sub || "";
          }
     } catch {
          /* silent */
     }
     return "";
}
