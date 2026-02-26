import { useState, useEffect } from "react";
import { Input, Select } from "@/shared/components/ui";
import { FormSection } from "@/shared/components/form";
import {
     INSTITUTION_LEVELS,
     INSTITUTION_TYPES,
     INSTITUTION_GENDERS,
     GRADING_TYPES,
     CLASSROOM_TYPES,
     SCHEDULE_SHIFTS,
     createEmptyInstitution,
     createEmptySchedule,
} from "../../models/institutionModel";
import { ROLES } from "@/core/utils/constants";
import { Plus, Trash2 } from "lucide-react";

const levelOptions = INSTITUTION_LEVELS.map((l) => ({ value: l, label: l }));

/**
 * InstitutionForm - role-aware form for editing/creating institutions.
 *
 * @param {Object}   props
 * @param {Object}   props.institution - institution data (null for create)
 * @param {string}   props.role        - current user role
 * @param {Function} props.onChange     - (field, value) callback
 * @param {Object}   props.errors      - field-level validation errors
 * @param {boolean}  props.readOnly    - if true, all fields disabled
 */
export default function InstitutionForm({
     institution,
     role,
     onChange,
     errors = {},
     readOnly = false,
}) {
     const [form, setForm] = useState(createEmptyInstitution());

     useEffect(() => {
          if (institution) {
               setForm({ ...createEmptyInstitution(), ...institution });
          } else {
               setForm(createEmptyInstitution());
          }
     }, [institution]);

     const isAdmin = role === ROLES.ADMINISTRADOR;
     const isDirector = role === ROLES.DIRECTOR || role === ROLES.SUBDIRECTOR;
     const isCreating = !institution?.id;

     function getFieldDisabled(fieldName) {
          if (readOnly) return true;

          if (isAdmin) {
               if (isCreating) return false;
               return fieldName !== "director";
          }

          if (isDirector) {
               return ["modularCode", "name", "codeInstitution"].includes(fieldName);
          }

          return true;
     }

     function handleChange(field, value) {
          setForm((prev) => {
               if (field.startsWith("address.")) {
                    const addressField = field.split(".")[1];
                    return {
                         ...prev,
                         address: { ...prev.address, [addressField]: value },
                    };
               }
               return { ...prev, [field]: value };
          });
          onChange?.(field, value);
     }

     function handleScheduleChange(index, field, value) {
          setForm((prev) => {
               const schedules = [...(prev.schedules || [])];
               schedules[index] = { ...schedules[index], [field]: value };
               return { ...prev, schedules };
          });
          setForm((current) => {
               onChange?.("schedules", current.schedules);
               return current;
          });
     }

     function handleAddSchedule() {
          setForm((prev) => {
               const schedules = [...(prev.schedules || []), createEmptySchedule()];
               return { ...prev, schedules };
          });
          setForm((current) => {
               onChange?.("schedules", current.schedules);
               return current;
          });
     }

     function handleRemoveSchedule(index) {
          setForm((prev) => {
               const schedules = (prev.schedules || []).filter((_, i) => i !== index);
               return { ...prev, schedules };
          });
          setForm((current) => {
               onChange?.("schedules", current.schedules);
               return current;
          });
     }

     return (
          <div className="space-y-6">
               {/* Datos principales */}
               <FormSection title="Datos de la Institución" description="Información principal del centro educativo">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Input
                              label="Código de Institución"
                              value={form.codeInstitution}
                              onChange={(e) => handleChange("codeInstitution", e.target.value)}
                              disabled={getFieldDisabled("codeInstitution")}
                              error={errors.codeInstitution}
                              placeholder="Ej: IE-001"
                         />
                         <Input
                              label="Código Modular"
                              value={form.modularCode}
                              onChange={(e) => handleChange("modularCode", e.target.value)}
                              disabled={getFieldDisabled("modularCode")}
                              error={errors.modularCode}
                              placeholder="Ej: 0123456"
                         />
                         <Input
                              label="Nombre de la Institución"
                              value={form.name}
                              onChange={(e) => handleChange("name", e.target.value)}
                              disabled={getFieldDisabled("name")}
                              error={errors.name}
                              placeholder="Ej: I.E.I. Los Angelitos"
                         />
                         <Select
                              label="Tipo de Institución"
                              value={form.institutionType}
                              onChange={(e) => handleChange("institutionType", e.target.value)}
                              disabled={getFieldDisabled("institutionType")}
                              options={INSTITUTION_TYPES}
                              placeholder="Seleccione tipo"
                              error={errors.institutionType}
                         />
                         <Select
                              label="Nivel"
                              value={form.level}
                              onChange={(e) => handleChange("level", e.target.value)}
                              disabled={getFieldDisabled("level")}
                              options={levelOptions}
                              placeholder="Seleccione nivel"
                              error={errors.level}
                         />
                         <Select
                              label="Género"
                              value={form.gender}
                              onChange={(e) => handleChange("gender", e.target.value)}
                              disabled={getFieldDisabled("gender")}
                              options={INSTITUTION_GENDERS}
                              placeholder="Seleccione género"
                              error={errors.gender}
                         />
                         <Input
                              label="Lema / Slogan"
                              value={form.slogan}
                              onChange={(e) => handleChange("slogan", e.target.value)}
                              disabled={getFieldDisabled("slogan")}
                              error={errors.slogan}
                              placeholder="Ej: Educando con valores"
                         />
                         <Input
                              label="URL del Logo"
                              value={form.logoUrl}
                              onChange={(e) => handleChange("logoUrl", e.target.value)}
                              disabled={getFieldDisabled("logoUrl")}
                              error={errors.logoUrl}
                              placeholder="https://ejemplo.com/logo.png"
                         />
                    </div>
               </FormSection>

               {/* Configuración académica */}
               <FormSection title="Configuración Académica" description="Tipo de calificación y organización de aulas">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Select
                              label="Tipo de Calificación"
                              value={form.gradingType}
                              onChange={(e) => handleChange("gradingType", e.target.value)}
                              disabled={getFieldDisabled("gradingType")}
                              options={GRADING_TYPES}
                              placeholder="Seleccione tipo"
                              error={errors.gradingType}
                         />
                         <Select
                              label="Tipo de Aula"
                              value={form.classroomType}
                              onChange={(e) => handleChange("classroomType", e.target.value)}
                              disabled={getFieldDisabled("classroomType")}
                              options={CLASSROOM_TYPES}
                              placeholder="Seleccione tipo"
                              error={errors.classroomType}
                         />
                    </div>
               </FormSection>

               {/* Gestión */}
               <FormSection title="Gestión" description="UGEL, DRE y Director">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Input
                              label="UGEL"
                              value={form.ugel}
                              onChange={(e) => handleChange("ugel", e.target.value)}
                              disabled={getFieldDisabled("ugel")}
                              error={errors.ugel}
                              placeholder="Ej: UGEL 05"
                         />
                         <Input
                              label="DRE"
                              value={form.dre}
                              onChange={(e) => handleChange("dre", e.target.value)}
                              disabled={getFieldDisabled("dre")}
                              error={errors.dre}
                              placeholder="Ej: DRE LIMA METROPOLITANA"
                         />
                         <Input
                              label="Director (ID)"
                              value={form.director}
                              onChange={(e) => handleChange("director", e.target.value)}
                              disabled={getFieldDisabled("director")}
                              error={errors.director}
                              placeholder="UUID del director"
                         />
                    </div>
               </FormSection>

               {/* Contacto */}
               <FormSection title="Contacto" description="Datos de comunicación">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <Input
                              label="Teléfono"
                              value={form.phone}
                              onChange={(e) => handleChange("phone", e.target.value)}
                              disabled={getFieldDisabled("phone")}
                              error={errors.phone}
                              placeholder="Ej: 01-2345678"
                         />
                         <Input
                              label="Correo Electrónico"
                              value={form.email}
                              onChange={(e) => handleChange("email", e.target.value)}
                              disabled={getFieldDisabled("email")}
                              error={errors.email}
                              placeholder="correo@institucion.edu.pe"
                         />
                    </div>
               </FormSection>

               {/* Horarios */}
               <FormSection title="Horarios" description="Turnos y horarios de atención">
                    {(form.schedules || []).map((schedule, index) => (
                         <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-3">
                              <Select
                                   label={index === 0 ? "Turno" : ""}
                                   value={schedule.shift}
                                   onChange={(e) => handleScheduleChange(index, "shift", e.target.value)}
                                   disabled={readOnly}
                                   options={SCHEDULE_SHIFTS}
                                   placeholder="Turno"
                              />
                              <Input
                                   label={index === 0 ? "Hora Inicio" : ""}
                                   type="time"
                                   value={schedule.startTime}
                                   onChange={(e) => handleScheduleChange(index, "startTime", e.target.value)}
                                   disabled={readOnly}
                              />
                              <Input
                                   label={index === 0 ? "Hora Fin" : ""}
                                   type="time"
                                   value={schedule.endTime}
                                   onChange={(e) => handleScheduleChange(index, "endTime", e.target.value)}
                                   disabled={readOnly}
                              />
                              {!readOnly && (
                                   <button
                                        type="button"
                                        onClick={() => handleRemoveSchedule(index)}
                                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors self-end mb-1"
                                        title="Eliminar horario"
                                   >
                                        <Trash2 className="w-4 h-4" />
                                   </button>
                              )}
                         </div>
                    ))}
                    {!readOnly && (
                         <button
                              type="button"
                              onClick={handleAddSchedule}
                              className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium mt-1"
                         >
                              <Plus className="w-4 h-4" />
                              Agregar Horario
                         </button>
                    )}
               </FormSection>

               {/* Ubicación */}
               <FormSection title="Ubicación" description="Dirección del centro educativo">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <Input
                              label="Departamento"
                              value={form.address?.department || ""}
                              onChange={(e) => handleChange("address.department", e.target.value)}
                              disabled={getFieldDisabled("address")}
                              error={errors["address.department"]}
                              placeholder="Departamento"
                         />
                         <Input
                              label="Provincia"
                              value={form.address?.province || ""}
                              onChange={(e) => handleChange("address.province", e.target.value)}
                              disabled={getFieldDisabled("address")}
                              error={errors["address.province"]}
                              placeholder="Provincia"
                         />
                         <Input
                              label="Distrito"
                              value={form.address?.district || ""}
                              onChange={(e) => handleChange("address.district", e.target.value)}
                              disabled={getFieldDisabled("address")}
                              error={errors["address.district"]}
                              placeholder="Distrito"
                         />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                         <Input
                              label="Urbanización"
                              value={form.address?.urbanization || ""}
                              onChange={(e) => handleChange("address.urbanization", e.target.value)}
                              disabled={getFieldDisabled("address")}
                              error={errors["address.urbanization"]}
                              placeholder="Av. / Jr. / Calle, N°..."
                         />
                         <Input
                              label="Referencia"
                              value={form.address?.reference || ""}
                              onChange={(e) => handleChange("address.reference", e.target.value)}
                              disabled={getFieldDisabled("address")}
                              error={errors["address.reference"]}
                              placeholder="Frente al parque, cerca de..."
                         />
                    </div>
               </FormSection>
          </div>
     );
}
