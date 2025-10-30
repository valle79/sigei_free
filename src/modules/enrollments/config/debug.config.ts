/**
 * Configuración de Debug para Matrículas
 * Configuraciones temporales para facilitar el debugging y desarrollo
 */

export const DEBUG_CONFIG = {
  // Permitir seleccionar estudiantes no activos (solo para debugging)
  ALLOW_INACTIVE_STUDENTS: import.meta.env.VITE_DEBUG_ALLOW_INACTIVE === 'true',
  
  // Mostrar información detallada en consola
  VERBOSE_LOGGING: import.meta.env.VITE_DEBUG_VERBOSE === 'true' || import.meta.env.DEV,
  
  // Mostrar todos los datos de respuesta de APIs
  LOG_API_RESPONSES: import.meta.env.VITE_DEBUG_API_LOGS === 'true',
  
  // Saltarse validaciones de estado (solo para testing)
  SKIP_STATUS_VALIDATION: import.meta.env.VITE_DEBUG_SKIP_VALIDATION === 'true',
} as const;

// Función para mostrar configuración de debug
export const logDebugConfig = () => {
  if (DEBUG_CONFIG.VERBOSE_LOGGING) {
    console.group('🐛 Configuración de Debug - Matrículas');
    console.log('Permitir estudiantes inactivos:', DEBUG_CONFIG.ALLOW_INACTIVE_STUDENTS);
    console.log('Logging verbose:', DEBUG_CONFIG.VERBOSE_LOGGING);
    console.log('Log de respuestas API:', DEBUG_CONFIG.LOG_API_RESPONSES);
    console.log('Saltarse validaciones:', DEBUG_CONFIG.SKIP_STATUS_VALIDATION);
    console.groupEnd();
  }
};

// Función helper para logging condicional
export const debugLog = (message: string, data?: any) => {
  if (DEBUG_CONFIG.VERBOSE_LOGGING) {
    if (data) {
      console.log(`🐛 ${message}`, data);
    } else {
      console.log(`🐛 ${message}`);
    }
  }
};

// Función para logging de respuestas API
export const logApiResponse = (endpoint: string, response: any) => {
  if (DEBUG_CONFIG.LOG_API_RESPONSES) {
    console.group(`📡 API Response: ${endpoint}`);
    console.log('Response:', response);
    console.groupEnd();
  }
};