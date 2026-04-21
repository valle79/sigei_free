import { useState, useEffect } from "react";
import { X } from "lucide-react";

function Modal({ isOpen, onClose, title, children }) {
     if (!isOpen) return null;
     return (
          <div className="fixed inset-0 z-50 overflow-y-auto">
               <div className="flex items-center justify-center min-h-screen px-4">
                    <div className="fixed inset-0 bg-black opacity-30" onClick={onClose}></div>
                    <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
                         <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                              <h2 className="text-lg font-semibold">{title}</h2>
                              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                                   <X className="w-5 h-5" />
                              </button>
                         </div>
                         <div className="p-6">{children}</div>
                    </div>
               </div>
          </div>
     );
}

export default function JustifyModal({ open, onClose, onSubmit, attendance }) {
     const [formData, setFormData] = useState({
          justificationReason: "",
          justificationDocumentUrl: "",
     });

     useEffect(() => {
          if (attendance) {
               setFormData({
                    justificationReason: attendance.justificationReason || "",
                    justificationDocumentUrl: attendance.justificationDocumentUrl || "",
               });
          }
     }, [attendance, open]);

     const handleChange = (e) => {
          const { name, value } = e.target;
          setFormData((prev) => ({
               ...prev,
               [name]: value,
          }));
     };

     const handleSubmit = (e) => {
          e.preventDefault();
          onSubmit(formData);
     };

     return (
          <Modal isOpen={open} onClose={onClose} title="Justificar Asistencia">
               <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Motivo de Justificación <span className="text-red-500">*</span>
                         </label>
                         <textarea
                              name="justificationReason"
                              value={formData.justificationReason}
                              onChange={handleChange}
                              required
                              rows={4}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                              placeholder="Describa el motivo de la justificación..."
                         />
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">URL del Documento</label>
                         <input
                              type="url"
                              name="justificationDocumentUrl"
                              value={formData.justificationDocumentUrl}
                              onChange={handleChange}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                              placeholder="https://..."
                         />
                         <p className="mt-1 text-xs text-gray-500">URL del documento de justificación (opcional)</p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                         <button
                              type="button"
                              onClick={onClose}
                              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                         >
                              Cancelar
                         </button>
                         <button
                              type="submit"
                              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
                         >
                              Justificar
                         </button>
                    </div>
               </form>
          </Modal>
     );
}
