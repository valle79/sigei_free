export const ENDPOINTS = {
     AUTH: {
          LOGIN: "/api/auth/login",
          REFRESH: "/api/auth/refresh",
          LOGOUT: "/api/auth/logout",
     },
     USERS: {
          BASE: "/api/users",
          BY_ID: (id) => `/api/users/${id}`,
          ME: "/api/users/me",
          BY_STATUS: (status) => `/api/users/status/${status}`,
          BY_ROLE_STATUS: (role, status) => `/api/users/role/${role}/status/${status}`,
          BY_INSTITUTION: (institutionId) => `/api/users/institution/${institutionId}`,
          RESTORE: (id) => `/api/users/${id}/restore`,
     },
     INSTITUTIONS: {
          BASE: "/api/institutions",
          BY_ID: (id) => `/api/institutions/${id}`,
     },
     STUDENTS: {
          BASE: "/api/students",
          BY_ID: (id) => `/api/students/${id}`,
          BY_INSTITUTION: (institutionId) => `/api/students/institution/${institutionId}`,
     },
     ENROLLMENTS: {
          BASE: "/api/enrollments",
          BY_ID: (id) => `/api/enrollments/${id}`,
     },
     ACADEMIC: {
          COURSES: "/api/courses",
          COMPETENCIES: "/api/competencies",
     },
     GRADES: {
          BASE: "/api/grades",
          BY_STUDENT: (studentId) => `/api/grades/student/${studentId}`,
     },
     ATTENDANCE: {
          BASE: "/api/attendance",
          BY_DATE: (date) => `/api/attendance/date/${date}`,
     },
     DISCIPLINE: {
          INCIDENTS: "/api/incidents",
          BY_ID: (id) => `/api/incidents/${id}`,
     },
     PSYCHOLOGY: {
          EVALUATIONS: "/api/evaluations",
          SESSIONS: "/api/sessions",
     },
     EVENTS: {
          BASE: "/api/events",
          BY_ID: (id) => `/api/events/${id}`,
     },
};
