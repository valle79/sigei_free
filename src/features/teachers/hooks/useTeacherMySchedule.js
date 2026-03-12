import { useCallback, useState } from "react";
import { teacherAssignmentService } from "../services/teacherAssignmentService";
import { parseAssignmentFromApi, parseScheduleFromApi } from "../models/teacherModel";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";
import { alertApiError } from "@/shared/components/feedback";

function toArray(response) {
     const data = isSuccessResponse(response) ? extractData(response) : response;
     return Array.isArray(data) ? data : [];
}

export function useTeacherMySchedule() {
     const [assignments, setAssignments] = useState([]);
     const [schedulesByAssignment, setSchedulesByAssignment] = useState({});
     const [loading, setLoading] = useState(false);

     const fetchMyAssignments = useCallback(async (teacherUserId) => {
          if (!teacherUserId) return;
          setLoading(true);

          try {
               const response = await teacherAssignmentService.getAssignmentsByTeacher(teacherUserId);
               const assignmentList = toArray(response).map(parseAssignmentFromApi);
               setAssignments(assignmentList);

               const scheduleEntries = await Promise.all(
                    assignmentList.map(async (assignment) => {
                         const schedulesRes = await teacherAssignmentService.getAssignmentSchedules(assignment.id);
                         return [assignment.id, toArray(schedulesRes).map(parseScheduleFromApi)];
                    })
               );

               setSchedulesByAssignment(Object.fromEntries(scheduleEntries));
          } catch (error) {
               alertApiError(error);
          } finally {
               setLoading(false);
          }
     }, []);

     return {
          assignments,
          schedulesByAssignment,
          loading,
          fetchMyAssignments,
     };
}
