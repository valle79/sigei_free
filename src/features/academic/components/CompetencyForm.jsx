import { useState } from "react";

export default function CompetencyForm({ competency, onSave, onCancel, saving }) {
     const [formData, setFormData] = useState(competency);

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
          <form onSubmit={handleSubmit} className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
               <h4 className="font-semibold text-gray-800 mb-3">
                    {formData.id ? "Editar Competencia" : "Nueva Competencia"}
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
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Ej: COMP-001"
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
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                         />
                    </div>

                    <div className="md:col-span-2">
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Nombre *
                         </label>
                         <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Nombre de la competencia"
                         />
                    </div>

                    <div className="md:col-span-2">
                         <label className="block text-sm font-medium text-gray-700 mb-1">
                              Descripción *
                         </label>
                         <textarea
                              name="description"
                              value={formData.description}
                              onChange={handleChange}
                              required
                              rows="3"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Descripción de la competencia"
                         />
                    </div>
               </div>

               <div className="flex gap-2 mt-4">
                    <button
                         type="submit"
                         disabled={saving}
                         className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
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
