import { useState } from "react";
import { Plus, Trash2, Layers, Target, Award } from "lucide-react";

export default function CompetencyCompleteForm({ course, institutionId, onSave, onCancel, saving }) {
     const [competency, setCompetency] = useState({
          code: "",
          name: "",
          description: "",
          orderIndex: 1,
     });

     const [capacities, setCapacities] = useState([
          {
               tempId: Date.now(),
               code: "",
               name: "",
               description: "",
               orderIndex: 1,
               performances: [
                    {
                         tempId: Date.now() + 1,
                         code: "",
                         description: "",
                         orderIndex: 1,
                    }
               ]
          }
     ]);

     const handleCompetencyChange = (field, value) => {
          setCompetency(prev => ({
               ...prev,
               [field]: field === "orderIndex" ? parseInt(value) || 1 : value
          }));
     };

     const handleCapacityChange = (capIndex, field, value) => {
          const newCapacities = [...capacities];
          newCapacities[capIndex][field] = field === "orderIndex" ? parseInt(value) || 1 : value;
          setCapacities(newCapacities);
     };

     const handlePerformanceChange = (capIndex, perfIndex, field, value) => {
          const newCapacities = [...capacities];
          newCapacities[capIndex].performances[perfIndex][field] = 
               field === "orderIndex" ? parseInt(value) || 1 : value;
          setCapacities(newCapacities);
     };

     const addCapacity = () => {
          setCapacities([...capacities, {
               tempId: Date.now(),
               code: "",
               name: "",
               description: "",
               orderIndex: capacities.length + 1,
               performances: [
                    {
                         tempId: Date.now() + 1,
                         code: "",
                         description: "",
                         orderIndex: 1,
                    }
               ]
          }]);
     };

     const removeCapacity = (index) => {
          if (capacities.length > 1) {
               setCapacities(capacities.filter((_, i) => i !== index));
          }
     };

     const addPerformance = (capIndex) => {
          const newCapacities = [...capacities];
          newCapacities[capIndex].performances.push({
               tempId: Date.now(),
               code: "",
               description: "",
               orderIndex: newCapacities[capIndex].performances.length + 1,
          });
          setCapacities(newCapacities);
     };

     const removePerformance = (capIndex, perfIndex) => {
          const newCapacities = [...capacities];
          if (newCapacities[capIndex].performances.length > 1) {
               newCapacities[capIndex].performances = newCapacities[capIndex].performances.filter((_, i) => i !== perfIndex);
               setCapacities(newCapacities);
          }
     };

     const handleSubmit = (e) => {
          e.preventDefault();
          
          const timestamp = Date.now();
          const compId = `COMP-${timestamp}`;
          
          const data = {
               competency: {
                    id: compId,
                    ...competency,
                    courseId: course.id,
                    institutionId,
                    status: "ACTIVE",
               },
               capacities: capacities.map((cap, capIndex) => ({
                    id: `CAP-${timestamp}-${capIndex}`,
                    code: cap.code,
                    name: cap.name,
                    description: cap.description,
                    orderIndex: cap.orderIndex,
                    institutionId,
                    status: "ACTIVE",
                    performances: cap.performances.map((perf, perfIndex) => ({
                         id: `PERF-${timestamp}-${capIndex}-${perfIndex}`,
                         code: perf.code,
                         description: perf.description,
                         ageLevel: course.ageLevel,
                         orderIndex: perf.orderIndex,
                         institutionId,
                         status: "ACTIVE",
                    }))
               }))
          };

          onSave(data);
     };

     return (
          <form onSubmit={handleSubmit} className="space-y-6">
               <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Nueva Competencia Completa</h3>
                    <span className="text-sm text-gray-500">Curso: {course.name}</span>
               </div>
               {/* BLOQUE 1: COMPETENCIA */}
               <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                         <Layers className="w-6 h-6 text-blue-600" />
                         <h4 className="text-lg font-bold text-blue-900">Competencia</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                   Código *
                              </label>
                              <input
                                   type="text"
                                   value={competency.code}
                                   onChange={(e) => handleCompetencyChange("code", e.target.value)}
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
                                   value={competency.orderIndex}
                                   onChange={(e) => handleCompetencyChange("orderIndex", e.target.value)}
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
                                   value={competency.name}
                                   onChange={(e) => handleCompetencyChange("name", e.target.value)}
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
                                   value={competency.description}
                                   onChange={(e) => handleCompetencyChange("description", e.target.value)}
                                   required
                                   rows="3"
                                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                   placeholder="Descripción de la competencia"
                              />
                         </div>
                    </div>
               </div>

               {/* BLOQUE 2: CAPACIDADES Y DESEMPEÑOS */}
               <div className="space-y-4">
                    {capacities.map((capacity, capIndex) => (
                         <div key={capacity.tempId} className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-xl p-6 shadow-sm">
                              <div className="flex items-center justify-between mb-4">
                                   <div className="flex items-center gap-2">
                                        <Target className="w-6 h-6 text-green-600" />
                                        <h4 className="text-lg font-bold text-green-900">
                                             Capacidad {capIndex + 1}
                                        </h4>
                                   </div>
                                   {capacities.length > 1 && (
                                        <button
                                             type="button"
                                             onClick={() => removeCapacity(capIndex)}
                                             className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                             <Trash2 className="w-5 h-5" />
                                        </button>
                                   )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Código *
                                        </label>
                                        <input
                                             type="text"
                                             value={capacity.code}
                                             onChange={(e) => handleCapacityChange(capIndex, "code", e.target.value)}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                             placeholder="Ej: CAP-001"
                                        />
                                   </div>

                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Orden
                                        </label>
                                        <input
                                             type="number"
                                             value={capacity.orderIndex}
                                             onChange={(e) => handleCapacityChange(capIndex, "orderIndex", e.target.value)}
                                             min="1"
                                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        />
                                   </div>

                                   <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Nombre *
                                        </label>
                                        <input
                                             type="text"
                                             value={capacity.name}
                                             onChange={(e) => handleCapacityChange(capIndex, "name", e.target.value)}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                             placeholder="Nombre de la capacidad"
                                        />
                                   </div>

                                   <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Descripción *
                                        </label>
                                        <textarea
                                             value={capacity.description}
                                             onChange={(e) => handleCapacityChange(capIndex, "description", e.target.value)}
                                             required
                                             rows="2"
                                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                             placeholder="Descripción de la capacidad"
                                        />
                                   </div>
                              </div>

                              {/* DESEMPEÑOS */}
                              <div className="space-y-3 mt-4 pl-4 border-l-4 border-purple-300">
                                   <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                             <Award className="w-5 h-5 text-purple-600" />
                                             <span className="text-sm font-bold text-purple-900">Desempeños</span>
                                        </div>
                                        <button
                                             type="button"
                                             onClick={() => addPerformance(capIndex)}
                                             className="text-purple-600 hover:text-purple-800 text-sm flex items-center gap-1 px-3 py-1 hover:bg-purple-50 rounded-lg transition-colors"
                                        >
                                             <Plus className="w-4 h-4" />
                                             Agregar desempeño
                                        </button>
                                   </div>

                                   {capacity.performances.map((performance, perfIndex) => (
                                        <div key={performance.tempId} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                             <div className="flex items-center justify-between mb-3">
                                                  <span className="text-sm font-semibold text-purple-900">
                                                       Desempeño {perfIndex + 1}
                                                  </span>
                                                  {capacity.performances.length > 1 && (
                                                       <button
                                                            type="button"
                                                            onClick={() => removePerformance(capIndex, perfIndex)}
                                                            className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition-colors"
                                                       >
                                                            <Trash2 className="w-4 h-4" />
                                                       </button>
                                                  )}
                                             </div>

                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                  <div>
                                                       <label className="block text-xs font-medium text-gray-700 mb-1">
                                                            Código *
                                                       </label>
                                                       <input
                                                            type="text"
                                                            value={performance.code}
                                                            onChange={(e) => handlePerformanceChange(capIndex, perfIndex, "code", e.target.value)}
                                                            required
                                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                            placeholder="Ej: DES-001"
                                                       />
                                                  </div>

                                                  <div>
                                                       <label className="block text-xs font-medium text-gray-700 mb-1">
                                                            Orden
                                                       </label>
                                                       <input
                                                            type="number"
                                                            value={performance.orderIndex}
                                                            onChange={(e) => handlePerformanceChange(capIndex, perfIndex, "orderIndex", e.target.value)}
                                                            min="1"
                                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                       />
                                                  </div>

                                                  <div className="md:col-span-2">
                                                       <label className="block text-xs font-medium text-gray-700 mb-1">
                                                            Descripción *
                                                       </label>
                                                       <textarea
                                                            value={performance.description}
                                                            onChange={(e) => handlePerformanceChange(capIndex, perfIndex, "description", e.target.value)}
                                                            required
                                                            rows="2"
                                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                                            placeholder="Descripción del desempeño"
                                                       />
                                                  </div>
                                             </div>
                                        </div>
                                   ))}
                              </div>
                         </div>
                    ))}

                    <button
                         type="button"
                         onClick={addCapacity}
                         className="w-full py-3 border-2 border-dashed border-green-300 rounded-xl text-green-600 hover:bg-green-50 hover:border-green-400 transition-colors flex items-center justify-center gap-2 font-medium"
                    >
                         <Plus className="w-5 h-5" />
                         Agregar otra capacidad
                    </button>
               </div>

               {/* Botones de acción */}
               <div className="flex gap-3 pt-4 border-t">
                    <button
                         type="submit"
                         disabled={saving}
                         className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg"
                    >
                         {saving ? "Guardando..." : "Guardar Todo"}
                    </button>
                    <button
                         type="button"
                         onClick={onCancel}
                         disabled={saving}
                         className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50 font-medium"
                    >
                         Cancelar
                    </button>
               </div>
          </form>
     );
}
