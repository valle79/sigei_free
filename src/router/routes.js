export const ROUTES = {
     LOGIN: "/login",
     ROOT: "/",

     ADMIN: {
          ROOT: "/admin",
          INSTITUCIONES: "/admin/instituciones",
          USUARIOS: "/admin/usuarios",
          ROLES: "/admin/roles",
          CONFIGURACION: "/admin/configuracion",
     },

     DIRECCION: {
          ROOT: "/direccion",
          INSTITUCION: "/direccion/institucion",
          PERSONAL: "/direccion/personal",
          ESTUDIANTES: "/direccion/estudiantes",
          REPORTES: "/direccion/reportes",
          COMUNICADOS: "/direccion/comunicados",
          ACADEMIC: "/direccion/academic",
     },

     SECRETARIA: {
          ROOT: "/secretaria",
          MATRICULAS: "/secretaria/matriculas",
          MATRICULAS_CREATE: "/secretaria/matriculas/create",
          MATRICULAS_EDIT: "/secretaria/matriculas/:id/edit",
          MATRICULAS_DETAIL: "/secretaria/matriculas/:id",
          PERIODOS_ACADEMICOS: "/secretaria/periodos-academicos",
          ESTUDIANTES: "/secretaria/estudiantes",
          DOCUMENTOS: "/secretaria/documentos",
          HORARIOS: "/secretaria/horarios",
          EVENTOS: "/secretaria/eventos",
     },

     DOCENTE: {
          ROOT: "/docente",
          CURSOS: "/docente/cursos",
          CURSO_DETAIL: "/docente/cursos/:courseId",
          ASISTENCIA: "/docente/asistencia",
          CALIFICACIONES: "/docente/calificaciones",
          HORARIO: "/docente/horario",
     },

     AUXILIAR: {
          ROOT: "/auxiliar",
          ASISTENCIA: "/auxiliar/asistencia",
          INCIDENCIAS: "/auxiliar/incidencias",
          ESTUDIANTES: "/auxiliar/estudiantes",
     },

     PSICOLOGO: {
          ROOT: "/psicologo",
          ATENCIONES: "/psicologo/atenciones",
          EVALUACIONES: "/psicologo/evaluaciones",
          INFORMES: "/psicologo/informes",
     },

     FAMILIA: {
          ROOT: "/familia",
          HIJOS: "/familia/hijos",
          CALIFICACIONES: "/familia/calificaciones",
          COMUNICADOS: "/familia/comunicados",
          ASISTENCIA: "/familia/asistencia",
     },
};
