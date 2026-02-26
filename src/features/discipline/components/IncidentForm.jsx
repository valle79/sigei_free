import { FormField } from "@/shared/components/form";
import {
     INCIDENT_TYPE,
     INCIDENT_TYPE_LABELS,
     SEVERITY_LEVEL,
     SEVERITY_LEVEL_LABELS,
} from "../models/disciplineModel";

export default function IncidentForm({
     formData,
     onChange,
     errors = {},
     readOnly = false,
}) {
     function handleChange(field, value) {
          onChange(field, value);
     }

     const inputClass = readOnly
          ? "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-600"
          : "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white";

     const selectClass = readOnly
          ? "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-600 appearance-none"
          : "w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white";

     return (
          <div className="space-y-4">
               {/* Row 1: Fecha, Hora, Año académico */}
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField label="Fecha del incidente" required error={errors.incidentDate}>
                         <input
                              type="date"
                              value={formData.incidentDate || ""}
                              onChange={(e) => handleChange("incidentDate", e.target.value)}
                              disabled={readOnly}
                              className={inputClass}
                         />
                    </FormField>
                    <FormField label="Hora" error={errors.incidentTime}>
                         <input
                              type="time"
                              value={formData.incidentTime || ""}
                              onChange={(e) => handleChange("incidentTime", e.target.value)}
                              disabled={readOnly}
                              className={inputClass}
                         />
                    </FormField>
                    <FormField label="Año académico" error={errors.academicYear}>
                         <input
                              type="number"
                              value={formData.academicYear || ""}
                              onChange={(e) => handleChange("academicYear", e.target.value)}
                              disabled={readOnly}
                              className={inputClass}
                              min="2020"
                              max="2030"
                         />
                    </FormField>
               </div>

               {/* Row 2: Tipo, Severidad */}
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Tipo de incidente" required error={errors.incidentType}>
                         <select
                              value={formData.incidentType || ""}
                              onChange={(e) => handleChange("incidentType", e.target.value)}
                              disabled={readOnly}
                              className={selectClass}
                         >
                              {Object.entries(INCIDENT_TYPE).map(([key, value]) => (
                                   <option key={key} value={value}>
                                        {INCIDENT_TYPE_LABELS[value]}
                                   </option>
                              ))}
                         </select>
                    </FormField>
                    <FormField label="Nivel de severidad" required error={errors.severityLevel}>
                         <select
                              value={formData.severityLevel || ""}
                              onChange={(e) => handleChange("severityLevel", e.target.value)}
                              disabled={readOnly}
                              className={selectClass}
                         >
                              {Object.entries(SEVERITY_LEVEL).map(([key, value]) => (
                                   <option key={key} value={value}>
                                        {SEVERITY_LEVEL_LABELS[value]}
                                   </option>
                              ))}
                         </select>
                    </FormField>
               </div>

               {/* Row 3: Student ID */}
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="ID del Estudiante" required error={errors.studentId}>
                         <input
                              type="text"
                              value={formData.studentId || ""}
                              onChange={(e) => handleChange("studentId", e.target.value)}
                              disabled={readOnly}
                              placeholder="Ingrese el ID del estudiante"
                              className={inputClass}
                         />
                    </FormField>
                    <FormField label="Reportado por" required error={errors.reportedBy}>
                         <input
                              type="text"
                              value={formData.reportedBy || ""}
                              onChange={(e) => handleChange("reportedBy", e.target.value)}
                              disabled={readOnly}
                              placeholder="Nombre de quien reporta"
                              className={inputClass}
                         />
                    </FormField>
               </div>

               {/* Row 4: Descripción */}
               <FormField label="Descripción" required error={errors.description}>
                    <textarea
                         value={formData.description || ""}
                         onChange={(e) => handleChange("description", e.target.value)}
                         disabled={readOnly}
                         placeholder="Describa el incidente en detalle..."
                         rows={3}
                         className={`${inputClass} resize-none`}
                    />
               </FormField>

               {/* Row 5: Ubicación, Testigos */}
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Ubicación" error={errors.location}>
                         <input
                              type="text"
                              value={formData.location || ""}
                              onChange={(e) => handleChange("location", e.target.value)}
                              disabled={readOnly}
                              placeholder="Ej: Patio principal, Aula 3B..."
                              className={inputClass}
                         />
                    </FormField>
                    <FormField label="Testigos" error={errors.witnesses}>
                         <input
                              type="text"
                              value={formData.witnesses || ""}
                              onChange={(e) => handleChange("witnesses", e.target.value)}
                              disabled={readOnly}
                              placeholder="Nombres de testigos..."
                              className={inputClass}
                         />
                    </FormField>
               </div>

               {/* Row 6: Acción inmediata */}
               <FormField label="Acción inmediata tomada" error={errors.immediateAction}>
                    <textarea
                         value={formData.immediateAction || ""}
                         onChange={(e) => handleChange("immediateAction", e.target.value)}
                         disabled={readOnly}
                         placeholder="Describa la acción tomada..."
                         rows={2}
                         className={`${inputClass} resize-none`}
                    />
               </FormField>

               {/* Row 7: Checkboxes */}
               <div className="flex flex-wrap gap-6">
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                         <input
                              type="checkbox"
                              checked={formData.parentsNotified || false}
                              onChange={(e) => handleChange("parentsNotified", e.target.checked)}
                              disabled={readOnly}
                              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                         />
                         Padres notificados
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700">
                         <input
                              type="checkbox"
                              checked={formData.followUpRequired || false}
                              onChange={(e) => handleChange("followUpRequired", e.target.checked)}
                              disabled={readOnly}
                              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                         />
                         Requiere seguimiento
                    </label>
               </div>
          </div>
     );
}
