import { useState, useCallback } from "react";
import { enrollmentService } from "../services/enrollmentService";
import { studentService } from "../../students/services/studentService";
import {
  alertApiError,
  alertCreated,
  alertUpdated,
  alertConfirmDelete,
  alertConfirmUpdate,
  alertDeleted,
} from "@/shared/components/feedback";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";

export function useEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ==============================
  // 🔹 HELPERS REUTILIZABLES
  // ==============================

  const execute = async (fn) => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(err);
      alertApiError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const sortEnrollments = (data) => {
    return [...data].sort((a, b) => {
      const dateA = new Date(a.enrollmentDate || a.createdAt || 0);
      const dateB = new Date(b.enrollmentDate || b.createdAt || 0);
      return dateB - dateA;
    });
  };

  const enrichEnrollmentsWithStudents = async (data) => {
    let enrichedData = Array.isArray(data) ? data : [];

    const needsEnrichment = enrichedData.some(
      (e) => e.studentId && !e.studentFullName
    );

    if (!needsEnrichment) return enrichedData;

    console.log("🔄 Enriqueciendo matrículas...");

    const studentIds = [
      ...new Set(
        enrichedData.filter((e) => e.studentId).map((e) => e.studentId)
      ),
    ];

    const studentDataPromises = studentIds.map(async (studentId) => {
      try {
        const res = await studentService.getById(studentId);
        const student = isSuccessResponse(res) ? extractData(res) : res;
        return { id: studentId, data: student };
      } catch {
        return { id: studentId, data: null };
      }
    });

    const studentsDataArray = await Promise.all(studentDataPromises);
    const studentsMap = new Map(
      studentsDataArray.map((s) => [s.id, s.data])
    );

    return enrichedData.map((enrollment) => {
      const student = studentsMap.get(enrollment.studentId);
      if (!student) return enrollment;

      return {
        ...enrollment,
        studentFullName:
          student.fullName ||
          `${student.firstName || ""} ${student.paternalLastName || ""} ${student.maternalLastName || ""}`.trim() ||
          null,
        studentDocumentNumber: student.documentNumber || null,
        student,
      };
    });
  };

  const mapEnrollmentError = (error, fallback) => {
    let msg = fallback;

    if (error.response?.data?.message) msg = error.response.data.message;
    else if (error.response?.data?.error) msg = error.response.data.error;
    else if (error.message) msg = error.message;

    if (msg.includes("Student") || msg.includes("estudiante"))
      return "El estudiante no existe o no está activo";
    if (msg.includes("Institution") || msg.includes("institución"))
      return "La institución no es válida";
    if (msg.includes("Duplicate") || msg.includes("duplicado"))
      return "El estudiante ya está matriculado";
    if (msg.includes("Classroom") || msg.includes("aula"))
      return "El aula no pertenece a la institución";

    return msg;
  };

  // ==============================
  // 🔹 FETCHES
  // ==============================

  const fetchAll = useCallback(() =>
    execute(async () => {
      const response = await enrollmentService.getAll();
      let data = isSuccessResponse(response)
        ? extractData(response)
        : response;

      data = await enrichEnrollmentsWithStudents(data);
      data = sortEnrollments(data);

      setEnrollments(data);
      return data;
    }), []);

  const fetchByStudent = useCallback((studentId) =>
    execute(async () => {
      const response = await enrollmentService.getByStudent(studentId);
      const data = isSuccessResponse(response)
        ? extractData(response)
        : response;

      setEnrollments(Array.isArray(data) ? data : []);
    }), []);

  const fetchByAcademicPeriod = useCallback((periodId) =>
    execute(async () => {
      const response = await enrollmentService.getAll();
      const data = isSuccessResponse(response)
        ? extractData(response)
        : response;

      const filtered = Array.isArray(data)
        ? data.filter((e) => e.academicPeriodId === periodId)
        : [];

      setEnrollments(filtered);
    }), []);

  const fetchByInstitution = useCallback((institutionId) =>
    execute(async () => {
      const response = await enrollmentService.getByInstitution(institutionId);
      let data = isSuccessResponse(response)
        ? extractData(response)
        : response;

      data = await enrichEnrollmentsWithStudents(data);
      data = sortEnrollments(data);

      setEnrollments(data);
    }), []);

  const fetchById = useCallback(async (id) => {
    try {
      const response = await enrollmentService.getById(id);
      return isSuccessResponse(response)
        ? extractData(response)
        : response;
    } catch (err) {
      alertApiError(err);
      throw err;
    }
  }, []);

  // ==============================
  // 🔹 CREATE / UPDATE
  // ==============================

  const syncStudentClassroom = async (payload) => {
    if (payload.studentId && payload.classroomId) {
      try {
        await studentService.update(payload.studentId, {
          classroomId: payload.classroomId,
          institutionId: payload.institutionId,
        });
      } catch (err) {
        console.error("❌ Error sincronizando estudiante:", err);
      }
    }
  };

  const createEnrollment = useCallback(async (payload) => {
    try {
      const response = await enrollmentService.create(payload);

      await syncStudentClassroom(payload);

      alertCreated("Matrícula");
      return response;
    } catch (error) {
      const msg = mapEnrollmentError(error, "Error al crear matrícula");
      alertApiError(new Error(msg));
      throw error;
    }
  }, []);

  const updateEnrollment = useCallback(async (id, payload) => {
    try {
      const confirm = await alertConfirmUpdate("matrícula");
      if (!confirm.isConfirmed) return null;

      const response = await enrollmentService.update(id, payload);

      await syncStudentClassroom(payload);

      alertUpdated("Matrícula");
      return response;
    } catch (error) {
      const msg = mapEnrollmentError(error, "Error al actualizar matrícula");
      alertApiError(new Error(msg));
      throw error;
    }
  }, []);

  // ==============================
  // 🔹 DELETE / STATUS
  // ==============================

  const deleteEnrollment = useCallback(async (id) => {
    try {
      const confirm = await alertConfirmDelete("matrícula");
      if (!confirm.isConfirmed) return null;

      await enrollmentService.delete(id);
      alertDeleted("Matrícula");

      return true;
    } catch (err) {
      let msg = "Error al eliminar la matrícula";

      if (err.response?.status === 500)
        msg = "Error interno del servidor";
      else if (err.response?.status === 404)
        msg = "No encontrada";
      else if (err.response?.status === 403)
        msg = "Sin permisos";
      else if (err.response?.status === 409)
        msg = "Está en uso";

      alertApiError(new Error(msg));
      return false;
    }
  }, []);

  const restoreEnrollment = useCallback(async () => {
    alertApiError(new Error("No implementado en backend"));
    return false;
  }, []);

  const activateEnrollment = useCallback(async (id) => {
    try {
      await enrollmentService.activate(id);
      alertUpdated("Matrícula activada");
      return true;
    } catch (err) {
      alertApiError(err);
      return false;
    }
  }, []);

  const setPendingEnrollment = useCallback(async (id) => {
    try {
      await enrollmentService.setPending(id);
      alertUpdated("Matrícula pendiente");
      return true;
    } catch (err) {
      alertApiError(err);
      return false;
    }
  }, []);

  // ==============================
  return {
    enrollments,
    loading,
    error,
    fetchAll,
    fetchByStudent,
    fetchByAcademicPeriod,
    fetchByInstitution,
    fetchById,
    createEnrollment,
    updateEnrollment,
    deleteEnrollment,
    restoreEnrollment,
    activateEnrollment,
    setPendingEnrollment,
  };
}