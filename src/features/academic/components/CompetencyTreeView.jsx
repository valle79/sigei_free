import { useState, useEffect } from "react";
import { useAuth } from "@/core/auth/AuthContext";
import { competencyService, capacityService, performanceService } from "../services/academicService";
import { Eye, EyeOff, ChevronDown, ChevronRight, Plus, Edit2, Trash2, CheckCircle, XCircle } from "lucide-react";
import CompetencyForm from "./CompetencyForm";
import CapacityForm from "./CapacityForm";
import PerformanceForm from "./PerformanceForm";

export default function CompetencyTreeView({ course }) {
     const { user } = useAuth();
     const [competencies, setCompetencies] = useState([]);
     const [expandedCompetencies, setExpandedCompetencies] = useState(new Set());
     const [expandedCapacities, setExpandedCapacities] = useState(new Set());
     const [showInactive, setShowInactive] = useState(false);
     const [loading, setLoading] = useState(false);
     
     // Estados para formularios
     const [showCompetencyForm, setShowCompetencyForm] = useState(false);
     const [editingCompetency, setEditingCompetency] = useState(null);
     const [showCapacityForm, setShowCapacityForm] = useState(false);
     const [editingCapacity, setEditingCapacity] = useState(null);
     const [selectedCompetencyForCapacity, setSelectedCompetencyForCapacity] = useState(null);
     const [showPerformanceForm, setShowPerformanceForm] = useState(false);
     const [editingPerformance, setEditingPerformance] = useState(null);
     const [selectedCapacityForPerformance, setSelectedCapacityForPerformance] = useState(null);

     useEffect(() => {
          loadData();
     }, [course.id, showInactive]);

     const loadData = async () => {
          try {
               setLoading(true);
               const comps = showInactive 
                    ? await competencyService.getByCourse(course.id)
                    : await competencyService.getActiveByCourse(course.id);
               
               // Cargar capacidades y desempeños para cada competencia
               const compsWithData = await Promise.all(
                    comps.map(async (comp) => {
                         const capacities = showInactive
                              ? await capacityService.getByCompetency(comp.id)
                              : await capacityService.getActiveByCompetency(comp.id);
                         
                         const capsWithPerformances = await Promise.all(
                              capacities.map(async (cap) => {
                                   const performances = showInactive
                                        ? await performanceService.getByCapacity(cap.id)
                                        : await performanceService.getActiveByCapacity(cap.id);
                                   return { ...cap, performances };
                              })
                         );
                         
                         return { ...comp, capacities: capsWithPerformances };
                    })
               );
               
               setCompetencies(compsWithData);
          } catch (error) {
               console.error("Error al cargar datos:", error);
          } finally {
               setLoading(false);
          }
     };

     const toggleCompetency = (compId) => {
          const newExpanded = new Set(expandedCompetencies);
          if (newExpanded.has(compId)) {
               newExpanded.delete(compId);
          } else {
               newExpanded.add(compId);
          }
          setExpandedCompetencies(newExpanded);
     };

     const toggleCapacity = (capId) => {
          const newExpanded = new Set(expandedCapacities);
          if (newExpanded.has(capId)) {
               newExpanded.delete(capId);
          } else {
               newExpanded.add(capId);
          }
          setExpandedCapacities(newExpanded);
     };

     const handleAddCompetency = () => {
          setEditingCompetency({
               id: "",
               courseId: course.id,
               institutionId: user.institutionId,
               code: "",
               name: "",
               description: "",
               orderIndex: 1,
               status: "ACTIVE",
          });
          setShowCompetencyForm(true);
     };

     const handleAddCapacity = (competency) => {
          setSelectedCompetencyForCapacity(competency);
          setEditingCapacity({
               id: "",
               competencyId: competency.id,
               institutionId: user.institutionId,
               code: "",
               name: "",
               description: "",
               orderIndex: 1,
               status: "ACTIVE",
          });
          setShowCapacityForm(true);
     };

     const handleAddPerformance = (capacity) => {
          setSelectedCapacityForPerformance(capacity);
          setEditingPerformance({
               id: "",
               capacityId: capacity.id,
               institutionId: user.institutionId,
               code: "",
               description: "",
               ageLevel: course.ageLevel,
               orderIndex: 1,
               status: "ACTIVE",
          });
          setShowPerformanceForm(true);
     };

     const handleSaveCompetency = async (formData) => {
          try {
               if (formData.id && formData.id.trim() !== "") {
                    await competencyService.update(formData.id, formData);
               } else {
                    await competencyService.create(formData);
               }
               setShowCompetencyForm(false);
               setEditingCompetency(null);
               loadData();
          } catch (error) {
               console.error("Error:", error);
               alert("Error al guardar la competencia");
          }
     };

     const handleSaveCapacity = async (formData) => {
          try {
               if (formData.id && formData.id.trim() !== "") {
                    await capacityService.update(formData.id, formData);
               } else {
                    await capacityService.create(formData);
               }
               setShowCapacityForm(false);
               setEditingCapacity(null);
               setSelectedCompetencyForCapacity(null);
               loadData();
          } catch (error) {
               console.error("Error:", error);
               alert("Error al guardar la capacidad");
          }
     };

     const handleSavePerformance = async (formData) => {
          try {
               if (formData.id && formData.id.trim() !== "") {
                    await performanceService.update(formData.id, formData);
               } else {
                    await performanceService.create(formData);
               }
               setShowPerformanceForm(false);
               setEditingPerformance(null);
               setSelectedCapacityForPerformance(null);
               loadData();
          } catch (error) {
               console.error("Error:", error);
               alert("Error al guardar el desempeño");
          }
     };

     const handleDeleteCompetency = async (id) => {
          if (!confirm("¿Eliminar esta competencia?")) return;
          try {
               await competencyService.delete(id);
               loadData();
          } catch (error) {
               console.error("Error:", error);
          }
     };

     const handleDeleteCapacity = async (id) => {
          if (!confirm("¿Eliminar esta capacidad?")) return;
          try {
               await capacityService.delete(id);
               loadData();
          } catch (error) {
               console.error("Error:", error);
          }
     };

     const handleDeletePerformance = async (id) => {
          if (!confirm("¿Eliminar este desempeño?")) return;
          try {
               await performanceService.delete(id);
               loadData();
          } catch (error) {
               console.error("Error:", error);
          }
     };

     if (loading) {
          return <div className="text-center py-8">Cargando...</div>;
     }

     return (
          <div className="space-y-4">
               {/* Header con filtros */}
               <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-4">
                         <h3 className="text-lg font-semibold text-gray-800">
                              Competencias, Capacidades y Desempeños
                         </h3>
                         <label className="flex items-center gap-2 text-sm">
                              <input
                                   type="checkbox"
                                   checked={showInactive}
                                   onChange={(e) => setShowInactive(e.target.checked)}
                                   className="rounded"
                              />
                              <span className="text-gray-600">Mostrar inactivos</span>
                         </label>
                    </div>
                    <button
                         onClick={handleAddCompetency}
                         className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                         <Plus className="w-4 h-4" />
                         Nueva Competencia
                    </button>
               </div>

               {/* Formularios modales */}
               {showCompetencyForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                         <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                              <CompetencyForm
                                   competency={editingCompetency}
                                   onSave={handleSaveCompetency}
                                   onCancel={() => {
                                        setShowCompetencyForm(false);
                                        setEditingCompetency(null);
                                   }}
                                   saving={false}
                              />
                         </div>
                    </div>
               )}

               {showCapacityForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                         <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                              <CapacityForm
                                   capacity={editingCapacity}
                                   onSave={handleSaveCapacity}
                                   onCancel={() => {
                                        setShowCapacityForm(false);
                                        setEditingCapacity(null);
                                        setSelectedCompetencyForCapacity(null);
                                   }}
                                   saving={false}
                              />
                         </div>
                    </div>
               )}

               {showPerformanceForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                         <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                              <PerformanceForm
                                   performance={editingPerformance}
                                   ageLevel={course.ageLevel}
                                   onSave={handleSavePerformance}
                                   onCancel={() => {
                                        setShowPerformanceForm(false);
                                        setEditingPerformance(null);
                                        setSelectedCapacityForPerformance(null);
                                   }}
                                   saving={false}
                              />
                         </div>
                    </div>
               )}

               {/* Lista de competencias */}
               {competencies.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                         <p className="text-gray-500">No hay competencias registradas</p>
                    </div>
               ) : (
                    <div className="space-y-3">
                         {competencies.map((comp) => (
                              <div key={comp.id} className="border border-gray-200 rounded-lg bg-white">
                                   {/* Competencia */}
                                   <div className="p-4 bg-blue-50">
                                        <div className="flex items-start gap-3">
                                             <button
                                                  onClick={() => toggleCompetency(comp.id)}
                                                  className="mt-1 text-blue-600 hover:text-blue-700"
                                             >
                                                  {expandedCompetencies.has(comp.id) ? (
                                                       <ChevronDown className="w-5 h-5" />
                                                  ) : (
                                                       <ChevronRight className="w-5 h-5" />
                                                  )}
                                             </button>
                                             <div className="flex-1">
                                                  <div className="flex items-center gap-2 mb-1">
                                                       <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded font-semibold">
                                                            {comp.code}
                                                       </span>
                                                       {comp.status === "ACTIVE" ? (
                                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                                       ) : (
                                                            <XCircle className="w-4 h-4 text-red-600" />
                                                       )}
                                                       <span className="text-xs text-gray-500">
                                                            {comp.capacities?.length || 0} capacidades
                                                       </span>
                                                  </div>
                                                  <h4 className="font-semibold text-gray-800">{comp.name}</h4>
                                                  <p className="text-sm text-gray-600 mt-1">{comp.description}</p>
                                             </div>
                                             <div className="flex gap-2">
                                                  <button
                                                       onClick={() => handleAddCapacity(comp)}
                                                       className="text-green-600 hover:text-green-700 p-1"
                                                       title="Agregar capacidad"
                                                  >
                                                       <Plus className="w-4 h-4" />
                                                  </button>
                                                  <button
                                                       onClick={() => {
                                                            setEditingCompetency(comp);
                                                            setShowCompetencyForm(true);
                                                       }}
                                                       className="text-blue-600 hover:text-blue-700 p-1"
                                                  >
                                                       <Edit2 className="w-4 h-4" />
                                                  </button>
                                                  <button
                                                       onClick={() => handleDeleteCompetency(comp.id)}
                                                       className="text-red-600 hover:text-red-700 p-1"
                                                  >
                                                       <Trash2 className="w-4 h-4" />
                                                  </button>
                                             </div>
                                        </div>
                                   </div>

                                   {/* Capacidades (expandible) */}
                                   {expandedCompetencies.has(comp.id) && (
                                        <div className="p-4 pl-12 space-y-2 bg-gray-50">
                                             {comp.capacities?.length === 0 ? (
                                                  <p className="text-sm text-gray-500">No hay capacidades</p>
                                             ) : (
                                                  comp.capacities?.map((cap) => (
                                                       <div key={cap.id} className="border border-gray-200 rounded-lg bg-white">
                                                            {/* Capacidad */}
                                                            <div className="p-3 bg-green-50">
                                                                 <div className="flex items-start gap-3">
                                                                      <button
                                                                           onClick={() => toggleCapacity(cap.id)}
                                                                           className="mt-1 text-green-600 hover:text-green-700"
                                                                      >
                                                                           {expandedCapacities.has(cap.id) ? (
                                                                                <ChevronDown className="w-4 h-4" />
                                                                           ) : (
                                                                                <ChevronRight className="w-4 h-4" />
                                                                           )}
                                                                      </button>
                                                                      <div className="flex-1">
                                                                           <div className="flex items-center gap-2 mb-1">
                                                                                <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded font-semibold">
                                                                                     {cap.code}
                                                                                </span>
                                                                                {cap.status === "ACTIVE" ? (
                                                                                     <CheckCircle className="w-3 h-3 text-green-600" />
                                                                                ) : (
                                                                                     <XCircle className="w-3 h-3 text-red-600" />
                                                                                )}
                                                                                <span className="text-xs text-gray-500">
                                                                                     {cap.performances?.length || 0} desempeños
                                                                                </span>
                                                                           </div>
                                                                           <h5 className="font-semibold text-gray-800 text-sm">{cap.name}</h5>
                                                                           <p className="text-xs text-gray-600 mt-1">{cap.description}</p>
                                                                      </div>
                                                                      <div className="flex gap-2">
                                                                           <button
                                                                                onClick={() => handleAddPerformance(cap)}
                                                                                className="text-purple-600 hover:text-purple-700 p-1"
                                                                                title="Agregar desempeño"
                                                                           >
                                                                                <Plus className="w-3 h-3" />
                                                                           </button>
                                                                           <button
                                                                                onClick={() => {
                                                                                     setEditingCapacity(cap);
                                                                                     setSelectedCompetencyForCapacity(comp);
                                                                                     setShowCapacityForm(true);
                                                                                }}
                                                                                className="text-blue-600 hover:text-blue-700 p-1"
                                                                           >
                                                                                <Edit2 className="w-3 h-3" />
                                                                           </button>
                                                                           <button
                                                                                onClick={() => handleDeleteCapacity(cap.id)}
                                                                                className="text-red-600 hover:text-red-700 p-1"
                                                                           >
                                                                                <Trash2 className="w-3 h-3" />
                                                                           </button>
                                                                      </div>
                                                                 </div>
                                                            </div>

                                                            {/* Desempeños (expandible) */}
                                                            {expandedCapacities.has(cap.id) && (
                                                                 <div className="p-3 pl-10 space-y-2 bg-gray-50">
                                                                      {cap.performances?.length === 0 ? (
                                                                           <p className="text-xs text-gray-500">No hay desempeños</p>
                                                                      ) : (
                                                                           cap.performances?.map((perf) => (
                                                                                <div key={perf.id} className="p-2 bg-purple-50 border border-purple-200 rounded">
                                                                                     <div className="flex items-start gap-2">
                                                                                          <div className="flex-1">
                                                                                               <div className="flex items-center gap-2 mb-1">
                                                                                                    <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded font-semibold">
                                                                                                         {perf.code}
                                                                                                    </span>
                                                                                                    {perf.status === "ACTIVE" ? (
                                                                                                         <CheckCircle className="w-3 h-3 text-green-600" />
                                                                                                    ) : (
                                                                                                         <XCircle className="w-3 h-3 text-red-600" />
                                                                                                    )}
                                                                                               </div>
                                                                                               <p className="text-xs text-gray-700">{perf.description}</p>
                                                                                          </div>
                                                                                          <div className="flex gap-1">
                                                                                               <button
                                                                                                    onClick={() => {
                                                                                                         setEditingPerformance(perf);
                                                                                                         setSelectedCapacityForPerformance(cap);
                                                                                                         setShowPerformanceForm(true);
                                                                                                    }}
                                                                                                    className="text-blue-600 hover:text-blue-700 p-1"
                                                                                               >
                                                                                                    <Edit2 className="w-3 h-3" />
                                                                                               </button>
                                                                                               <button
                                                                                                    onClick={() => handleDeletePerformance(perf.id)}
                                                                                                    className="text-red-600 hover:text-red-700 p-1"
                                                                                               >
                                                                                                    <Trash2 className="w-3 h-3" />
                                                                                               </button>
                                                                                          </div>
                                                                                     </div>
                                                                                </div>
                                                                           ))
                                                                      )}
                                                                 </div>
                                                            )}
                                                       </div>
                                                  ))
                                             )}
                                        </div>
                                   )}
                              </div>
                         ))}
                    </div>
               )}
          </div>
     );
}
