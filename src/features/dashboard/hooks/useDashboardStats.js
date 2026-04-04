import { useState, useEffect } from "react";
import { institutionService } from "@/features/institutions/services/institutionService";
import { userService } from "@/features/users/services/userService";
import { studentService } from "@/features/students/services/studentService";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";

function safeExtract(response) {
     const raw = isSuccessResponse(response) ? extractData(response) : response;
     return Array.isArray(raw) ? raw : [];
}

export function useAdminStats() {
     const [stats, setStats] = useState({ institutions: 0, users: 0, loading: true });

     useEffect(() => {
          let mounted = true;
          async function load() {
               try {
                    const [instRes, usersRes] = await Promise.all([
                         institutionService.getAll(),
                         userService.getAll(),
                    ]);
                    if (!mounted) return;
                    const institutions = safeExtract(instRes);
                    const users = safeExtract(usersRes);
                    setStats({
                         institutions: institutions.length,
                         users: users.length,
                         activeUsers: users.filter((u) => u.status === "ACTIVE" || u.status === "ACTIVO").length,
                         loading: false,
                    });
               } catch {
                    if (mounted) setStats((s) => ({ ...s, loading: false }));
               }
          }
          load();
          return () => { mounted = false; };
     }, []);

     return stats;
}

export function useDireccionStats(institutionId) {
     const [stats, setStats] = useState({ students: 0, staff: 0, loading: true });

     useEffect(() => {
          if (!institutionId) {
               setStats((s) => ({ ...s, loading: false }));
               return;
          }
          let mounted = true;
          async function load() {
               try {
                    const [studentsRes, usersRes] = await Promise.all([
                         studentService.getByInstitution(institutionId),
                         userService.getByInstitution(institutionId),
                    ]);
                    if (!mounted) return;
                    const students = safeExtract(studentsRes);
                    const users = safeExtract(usersRes);
                    const activeStudents = students.filter((s) => s.status === "ACTIVE" || s.status === "ACTIVO");
                    const activeStaff = users.filter((u) => u.status === "ACTIVE" || u.status === "ACTIVO");
                    setStats({
                         students: activeStudents.length,
                         totalStudents: students.length,
                         staff: activeStaff.length,
                         totalStaff: users.length,
                         loading: false,
                    });
               } catch {
                    if (mounted) setStats((s) => ({ ...s, loading: false }));
               }
          }
          load();
          return () => { mounted = false; };
     }, [institutionId]);

     return stats;
}
