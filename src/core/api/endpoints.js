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
          RESTORE: (id) => `/api/institutions/${id}/restore`,
     },
     CLASSROOMS: {
          BASE: "/api/classrooms",
          BY_ID: (id) => `/api/classrooms/${id}`,
          BY_INSTITUTION: (institutionId) => `/api/classrooms/institution/${institutionId}`,
          RESTORE: (id) => `/api/classrooms/${id}/restore`,
     },
     STUDENTS: {
          BASE: "/api/students",
          BY_ID: (id) => `/api/students/${id}`,
          BY_STATUS: (status) => `/api/students/status/${status}`,
          BY_CUI: (cui) => `/api/students/cui/${cui}`,
          BY_CLASSROOM: (classroomId) => `/api/students/classroom/${classroomId}`,
          BY_INSTITUTION: (institutionId) => `/api/students/institution/${institutionId}`,
          MY_CHILDREN: (documentNumber) => `/api/students/my-children/${documentNumber}`,
          RESTORE: (id) => `/api/students/${id}/restore`,
          EXISTS_CUI: (cui) => `/api/students/exists/cui/${cui}`,
          EXISTS_DOCUMENT: (doc) => `/api/students/exists/document/${doc}`,
     },
     GUARDIANS: {
          BASE: "/api/guardians",
          BY_ID: (id) => `/api/guardians/${id}`,
          BY_STUDENT: (studentId) => `/api/guardians/student/${studentId}`,
          EXISTS_DOCUMENT: (doc) => `/api/guardians/exists/document/${doc}`,
          EXISTS_PHONE: (phone) => `/api/guardians/exists/phone/${phone}`,
          EXISTS_EMAIL: (email) => `/api/guardians/exists/email/${email}`,
          EXISTS_WHATSAPP: (whatsapp) => `/api/guardians/exists/whatsapp/${whatsapp}`,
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
          INCIDENTS: {
               BASE: "/api/v1/incidents",
               BY_ID: (id) => `/api/v1/incidents/${id}`,
               BY_STUDENT: (studentId) => `/api/v1/incidents/student/${studentId}`,
               BY_STATUS: (status) => `/api/v1/incidents/status/${status}`,
               RESOLVE: (id) => `/api/v1/incidents/${id}/resolve`,
               CHANGE_STATUS: (id) => `/api/v1/incidents/${id}/status`,
          },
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
