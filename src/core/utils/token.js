export function decodeToken(token) {
     try {
          const payload = token.split(".")[1];
          const decoded = JSON.parse(atob(payload));
          return decoded;
     } catch {
          return null;
     }
}

export function getTokenRole(token) {
     const decoded = decodeToken(token);
     if (!decoded) return null;

     const roles = decoded.resource_access?.["sigei-gateway"]?.roles || [];

     const roleHierarchy = [
          "ADMINISTRADOR",
          "DIRECTOR",
          "SUBDIRECTOR",
          "DOCENTE",
          "AUXILIAR",
          "PSICOLOGO",
          "SECRETARIA",
          "APODERADO",
          "PADRE",
          "MADRE",
     ];

     for (const r of roleHierarchy) {
          if (roles.includes(r)) return r;
     }

     return roles[0] || null;
}

export function isTokenExpired(token) {
     const decoded = decodeToken(token);
     if (!decoded || !decoded.exp) return true;
     return Date.now() >= decoded.exp * 1000;
}

export function getTokenClaims(token) {
     const decoded = decodeToken(token);
     if (!decoded) return {};

     return {
          userId: decoded.userId || decoded.sub,
          username: decoded.preferred_username,
          institutionId: decoded.institutionId,
          role: getTokenRole(token),
     };
}
