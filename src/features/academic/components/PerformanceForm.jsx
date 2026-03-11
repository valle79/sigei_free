import { useState } from "react";
import { AGE_LEVEL_LABELS } from "../models/academicModel";

export default function PerformanceForm({ performance, ageLevel, onSave, onCancel, saving }) {
     const [formData, setFormData] = useState(performance);

     const handleChange = (e) => {
          const { name, value } = e.target;
          setFormData(prev => ({
               ...prev,
               [name]: name === "orderIndex" ? parseInt(value) || 1 : value
          }));
     };

     const handleSubmit = (e) => {
          e.preventDefault();
          onSave(formData);
     };

     return (
          <form onSubmit={handleSubmit} className="bg-purple-50 p-4 rounded-lg mb-4 border border-purple-200">
               <h4 className="font-semibold text-gray-800 mb-3">
                    {formData.id ? "Editar Desempeño" : "Nuevo Desempeño"}
               </h4>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Código *
                         </label>
                         <input
                              type="text"
                              name="code"
                              value={formData.code}
                              onChange={handleChange}
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              placeholder="Ej: DES-001"
                         />
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Orden
                         </label>
                         <input
                              type="number"
                              name="orderIndex"
                              value={formData.orderIndex}
                              onChange={handleChange}
                              min="1"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                         />
                    </div>

                    <div className="md:col-span-2">
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Nivel de Edad
                         </label>
                         <input
                              type="text"
                              value={AGE_LEVEL_LABELS[ageLevel]}
                              disabled
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                         />
                    </div>

                    <div className="md:col-span-2">
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Descripción del Desempeño *
                         </label>
                         <textarea
                              name="description"
                              value={formData.description}
                              onChange={handleChange}
                              required
                              rows="4"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                              placeholder="Descripción detallada del desempeño esperado"
                         />
                    </div>
               </div>

               <div className="flex gap-2 mt-4">
                    <button
                         type="submit"
                         disabled={saving}
                         className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                         {saving ? "Guardando..." : "Guardar"}
                    </button>
                    <button
                         type="button"
                         onClick={onCancel}
                         disabled={saving}
                         className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50"
                    >
                         Cancelar
                    </button>
               </div>
          </form>
     );
}
