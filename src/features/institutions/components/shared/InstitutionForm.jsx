import { useState, useEffect } from "react";
import { Input, Select } from "@/shared/components/ui";
import { FormSection } from "@/shared/components/form";
import { INSTITUTION_LEVELS, createEmptyInstitution } from "../../models/institutionModel";
import { ROLES } from "@/core/utils/constants";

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
               return ["modularCode", "name"].includes(fieldName);
          }

          return true;
     }

     function handleChange(field, value) {
          setForm((prev) => {
               if (field.startsWith("address.")) {
                    const addressField = field.split(".")[1];
                    const updated = {
                         ...prev,
                         address: { ...prev.address, [addressField]: value },
                    };
                    onChange?.(field, value);
                    return updated;
               }
               const updated = { ...prev, [field]: value };
               onChange?.(field, value);
               return updated;
          });
     }

     return (
          <div className="space-y-6">
               <FormSection title="Datos de la Institución" description="Información principal del centro educativo">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                              label="Nivel"
                              value={form.level}
                              onChange={(e) => handleChange("level", e.target.value)}
                              disabled={getFieldDisabled("level")}
                              options={levelOptions}
                              placeholder="Seleccione nivel"
                              error={errors.level}
                         />
                         <Input
                              label="Director"
                              value={form.director}
                              onChange={(e) => handleChange("director", e.target.value)}
                              disabled={getFieldDisabled("director")}
                              error={errors.director}
                              placeholder="Nombre del director"
                         />
                    </div>
               </FormSection>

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
                    <Input
                         label="Dirección Detallada"
                         value={form.address?.detail || ""}
                         onChange={(e) => handleChange("address.detail", e.target.value)}
                         disabled={getFieldDisabled("address")}
                         error={errors["address.detail"]}
                         placeholder="Av. / Jr. / Calle, N°..."
                    />
               </FormSection>
          </div>
     );
}
