import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Heart } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useSpecialNeedsSupport } from "../hooks/useSpecialNeedsSupport";
import { formatSupportForApi } from "../models/specialNeedsSupportModel";
import SpecialNeedsSupportForm from "../components/SpecialNeedsSupportForm";
import Swal from "sweetalert2";

export default function EditSpecialNeedsSupportPage() {
     const { user } = useAuth();
     const { id } = useParams();
     const navigate = useNavigate();
     const { 
          students, 
          classrooms, 
          institutions, 
          fetchById,
          updateSupport, 
          fetchAll 
     } = useSpecialNeedsSupport(user);

     const [formData, setFormData] = useState(null);
     const [loadingData, setLoadingData] = useState(true);
     const [submitting, setSubmitting] = useState(false);

     useEffect(() => {
          async function load() {
               await fetchAll();
               const record = await fetchById(id);
               if (record) {
                    setFormData(record);
               } else {
                    Swal.fire({ icon: "error", title: "Error", text: "No se pudo cargar el registro de soporte" });
                    navigate("/psicologo/atenciones");
               }
               setLoadingData(false);
          }
          load();
     }, [id, fetchById, fetchAll, navigate]);

     async function handleSubmit(e) {
          e.preventDefault();
          if (!formData.studentId) {
               Swal.fire({ icon: "warning", title: "Campos incompletos", text: "Por favor, seleccione un estudiante." });
               return;
          }
          if (!formData.supportType) {
               Swal.fire({ icon: "warning", title: "Campos incompletos", text: "Por favor, seleccione el tipo de soporte." });
               return;
          }

          setSubmitting(true);
          try {
               const payload = formatSupportForApi(formData);
               await updateSupport(id, payload);
               navigate("/psicologo/atenciones");
          } catch (error) {
               console.error("Error updating support:", error);
               Swal.fire({
                    icon: "error",
                    title: "Error al guardar",
                    text: error.response?.data?.message || "No se pudo actualizar el soporte de necesidades especiales"
               });
          } finally {
               setSubmitting(false);
          }
     }

     if (loadingData) {
          return (
               <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
               </div>
          );
     }

     return (
          <div className="min-h-screen bg-gray-50/50 p-6">
               <div className="max-w-4xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                              <button
                                   onClick={() => navigate("/psicologo/atenciones")}
                                   className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700 transition-colors"
                              >
                                   <ArrowLeft className="w-5 h-5" />
                              </button>
                              <div>
                                   <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        <Heart className="w-5 h-5 text-amber-500" />
                                        Editar Soporte Especial
                                   </h1>
                                   <p className="text-xs text-gray-500">Modifica los detalles del soporte especial de {formData?.studentName}</p>
                              </div>
                         </div>
                         <button
                              type="button"
                              onClick={handleSubmit}
                              disabled={submitting}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
                         >
                              <Save className="w-4 h-4" />
                              {submitting ? "Guardando..." : "Guardar Cambios"}
                         </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                         <SpecialNeedsSupportForm
                              support={formData}
                              onChange={setFormData}
                              students={students}
                              classrooms={classrooms}
                              institutions={institutions}
                              readOnly={false}
                         />
                         
                         {/* Action Buttons */}
                         <div className="flex items-center justify-end gap-3 pt-4 border-t">
                              <button
                                   type="button"
                                   onClick={() => navigate("/psicologo/atenciones")}
                                   className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold transition-all"
                              >
                                   Cancelar
                              </button>
                              <button
                                   type="submit"
                                   disabled={submitting}
                                   className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 transition-all shadow-sm"
                              >
                                   <Save className="w-4 h-4" />
                                   {submitting ? "Guardando..." : "Guardar"}
                              </button>
                         </div>
                    </form>
               </div>
          </div>
     );
}
