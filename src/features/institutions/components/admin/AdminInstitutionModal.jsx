import { useState, useEffect, useRef } from "react";
import { Modal, Button } from "@/shared/components/ui";
import InstitutionForm from "../shared/InstitutionForm";
import { ROLES } from "@/core/utils/constants";
import { createEmptyInstitution, formatInstitutionForApi } from "../../models/institutionModel";
import { alertApiError } from "@/shared/components/feedback";

/**
 * AdminInstitutionModal - modal for creating/editing institutions as admin.
 * When editing, only the "director" field is editable.
 */
export default function AdminInstitutionModal({
     isOpen,
     onClose,
     institution = null,
     onSave,
}) {
     const isEditing = !!institution?.id;
     const [formData, setFormData] = useState(createEmptyInstitution());
     const [errors, setErrors] = useState({});
     const [saving, setSaving] = useState(false);
     const formDataRef = useRef(formData);

     useEffect(() => {
          if (isOpen) {
               const data = institution
                    ? { ...createEmptyInstitution(), ...institution }
                    : createEmptyInstitution();
               setFormData(data);
               formDataRef.current = data;
               setErrors({});
          }
     }, [isOpen, institution]);

     function handleFieldChange(field, value) {
          setFormData((prev) => {
               let updated;
               if (field.startsWith("address.")) {
                    const addressField = field.split(".")[1];
                    updated = {
                         ...prev,
                         address: { ...prev.address, [addressField]: value },
                    };
               } else if (field === "schedules") {
                    updated = { ...prev, schedules: value };
               } else {
                    updated = { ...prev, [field]: value };
               }
               formDataRef.current = updated;
               return updated;
          });

          if (errors[field]) {
               setErrors((prev) => ({ ...prev, [field]: undefined }));
          }
     }

     function validate() {
          const current = formDataRef.current;
          const newErrors = {};

          if (!isEditing) {
               if (!current.codeInstitution?.trim()) newErrors.codeInstitution = "Código de institución requerido";
               if (!current.name?.trim()) newErrors.name = "Nombre requerido";
               if (!current.institutionType) newErrors.institutionType = "Tipo de institución requerido";
               if (!current.level) newErrors.level = "Nivel requerido";
          }

          setErrors(newErrors);
          return Object.keys(newErrors).length === 0;
     }

     async function handleSubmit() {
          if (!validate()) return;

          setSaving(true);
          try {
               const current = formDataRef.current;
               if (isEditing) {
                    await onSave(institution.id, { director: current.director });
               } else {
                    await onSave(null, formatInstitutionForApi(current));
               }
               onClose();
          } catch (err) {
               alertApiError(err);
          } finally {
               setSaving(false);
          }
     }

     return (
          <Modal
               isOpen={isOpen}
               onClose={onClose}
               title={isEditing ? "Editar Institución" : "Nueva Institución"}
               size="xl"
          >
               <div className="space-y-6">
                    <InstitutionForm
                         institution={formData}
                         role={ROLES.ADMINISTRADOR}
                         onChange={handleFieldChange}
                         errors={errors}
                    />

                    {isEditing && (
                         <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                              <p className="text-xs text-amber-700">
                                   <strong>Nota:</strong> Como administrador, solo puede modificar el campo
                                   "Director" de la institución.
                              </p>
                         </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                         <Button variant="ghost" onClick={onClose} disabled={saving}>
                              Cancelar
                         </Button>
                         <Button
                              variant="primary"
                              onClick={handleSubmit}
                              loading={saving}
                         >
                              {isEditing ? "Guardar Cambios" : "Crear Institución"}
                         </Button>
                    </div>
               </div>
          </Modal>
     );
}
