import { useState, useEffect } from "react";
import { Plus, Brain, RefreshCw, Filter, FileText, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { useAuth } from "../../../core/auth/AuthContext";
import { usePsychology } from "../hooks/usePsychology";
import StatsCards from "../components/StatsCards";
import EvaluationTable from "../components/EvaluationTable";
import EvaluationModal from "../components/EvaluationModal";
import EvaluationForm from "../components/EvaluationForm";
import { createEmptyEvaluation } from "../models/psychologyModel";

function Button({ variant = "primary", size = "md", icon: Icon, onClick, loading, children, className = "" }) {
     const variants = {
          primary: "bg-primary-600 hover:bg-primary-700 text-white",
          ghost: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-300",
          icon: "bg-white hover:bg-gray-50 text-gray-600 border border-gray-300 p-2",
     };
     const sizes = {
          sm: "px-3 py-1.5 text-sm",
          md: "px-4 py-2 text-sm",
     };

     return (
          <button
               onClick={onClick}
               disabled={loading}
               className={`rounded-lg font-medium transition-colors flex items-center gap-2 ${variants[variant]} ${sizes[size]} ${loading ? "opacity-50 cursor-not-allowed" : ""} ${className}`}
          >
               {Icon && <Icon className="w-4 h-4" />}
               {loading ? "Cargando..." : children}
          </button>
     );
}

function Card({ children, padding = "p-4" }) {
     return <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${padding}`}>{children}</div>;
}

function SearchInput({ value, onChange, placeholder }) {
     return (
          <div className="relative flex-1">
               <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
               />
               <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
               </svg>
          </div>
     );
}

function Modal({ isOpen, onClose, title, children, size = "2xl" }) {
     if (!isOpen) return null;

     const sizeClasses = {
          "2xl": "max-w-2xl",
     };

     return (
          <div className="fixed inset-0 z-50 overflow-y-auto">
               <div className="flex items-center justify-center min-h-screen px-4">
                    <div className="fixed inset-0 bg-black opacity-30" onClick={onClose}></div>
                    <div className={`relative bg-white rounded-lg shadow-xl ${sizeClasses[size]} w-full max-h-[90vh] overflow-y-auto`}>
                         <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
                              <h2 className="text-lg font-semibold">{title}</h2>
                              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
                         </div>
                         <div className="p-6">{children}</div>
                    </div>
               </div>
          </div>
     );
}

export default function PsychologyPage() {
     const { user } = useAuth();
     const {
          evaluations,
          loading,
          fetchAll,
          createEvaluation,
          updateEvaluation,
          deleteEvaluation,
     } = usePsychology(user);

     const [search, setSearch] = useState("");
     const [showActive, setShowActive] = useState(true);
     const [modalOpen, setModalOpen] = useState(false);
     const [detailModalOpen, setDetailModalOpen] = useState(false);
     const [selectedEvaluation, setSelectedEvaluation] = useState(null);

     useEffect(() => {
          fetchAll();
     }, [fetchAll]);

     const filteredEvaluations = evaluations.filter((evaluation) => {
          if (!search) return true;
          const term = search.toLowerCase();
          const studentName = evaluation.studentName || "";
          const evaluationType = evaluation.evaluationType || "";
          const classroomName = evaluation.classroomName || "";
          const institutionName = evaluation.institutionName || "";
          
          return (
               studentName.toLowerCase().includes(term) ||
               evaluationType.toLowerCase().includes(term) ||
               classroomName.toLowerCase().includes(term) ||
               institutionName.toLowerCase().includes(term)
          );
     });

     function handleCreate() {
          window.location.href = "/psicologo/evaluaciones/new";
     }

     function handleEdit(evaluation) {
          window.location.href = `/psicologo/evaluaciones/edit/${evaluation.id}`;
     }

     function handleView(evaluation) {
          window.location.href = `/psicologo/evaluaciones/view/${evaluation.id}`;
     }

     async function handleSave(id, data) {
          if (id) {
               const confirm = await Swal.fire({
                    icon: "warning",
                    title: "¿Actualizar evaluación?",
                    text: "Esta acción modificará la evaluación",
                    showCancelButton: true,
                    confirmButtonColor: "#3b82f6",
                    cancelButtonColor: "#6b7280",
                    confirmButtonText: "Sí, actualizar",
                    cancelButtonText: "Cancelar",
               });
               if (!confirm.isConfirmed) return;
               await updateEvaluation(id, data);
          } else {
               await createEvaluation(data);
          }
          setModalOpen(false);
          fetchAll();
     }

     async function handleDelete(id) {
          await deleteEvaluation(id);
          fetchAll();
     }

     if (loading && evaluations.length === 0) {
          return (
               <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
               </div>
          );
     }

     return (
          <div className="space-y-6 p-6">
               <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                         <div className="p-3 bg-primary-100 rounded-xl">
                              <Brain className="w-6 h-6 text-primary-600" />
                         </div>
                         <div>
                              <h1 className="text-xl font-bold text-gray-900">Evaluaciones Psicológicas</h1>
                              <p className="text-sm text-gray-500">Sistema integral de gestión psicológica estudiantil</p>
                         </div>
                    </div>
                    <Button variant="primary" icon={Plus} onClick={handleCreate}>
                         Nueva Evaluación
                    </Button>
               </div>

               <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                         <button className="border-b-2 border-primary-500 py-3 px-1 text-sm font-medium text-primary-600">
                              Evaluaciones Psicológicas
                         </button>
                         <button className="border-b-2 border-transparent py-3 px-1 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300">
                              Área de Soporte Especial
                         </button>
                    </nav>
               </div>

               <StatsCards evaluations={evaluations} />

               <Card padding="p-4">
                    <div className="flex items-center gap-3 mb-4">
                         <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                   type="checkbox"
                                   checked={showActive}
                                   onChange={(e) => setShowActive(e.target.checked)}
                                   className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                              <span className="ml-3 text-sm font-medium text-gray-700">Activas</span>
                         </label>
                         <Button variant="ghost" size="sm">
                              <Filter className="w-4 h-4 mr-1" />
                              Todos
                         </Button>
                         <SearchInput value={search} onChange={setSearch} placeholder="Buscar por tipo o ID" />
                         <Button variant="primary" size="sm">Buscar</Button>
                         <Button variant="icon"><Trash2 className="w-4 h-4" /></Button>
                         <Button variant="icon" onClick={fetchAll}><RefreshCw className="w-4 h-4" /></Button>
                         <Button variant="ghost" size="sm">
                              <Filter className="w-4 h-4 mr-1" />
                              Filtros avanzados
                         </Button>
                    </div>
               </Card>

               <div>
                    <h2 className="text-sm font-semibold text-gray-700 mb-3">
                         Resultados ({filteredEvaluations.length})
                    </h2>
                    {filteredEvaluations.length === 0 ? (
                         <Card padding="p-12">
                              <div className="text-center">
                                   <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                                        <FileText className="w-8 h-8 text-gray-400" />
                                   </div>
                                   <h3 className="text-lg font-medium text-gray-900 mb-2">No hay evaluaciones</h3>
                                   <p className="text-sm text-gray-500 mb-6">Comienza creando tu primera evaluación psicológica.</p>
                                   <Button variant="primary" onClick={handleCreate}>Crear primera evaluación</Button>
                              </div>
                         </Card>
                    ) : (
                         <EvaluationTable
                              evaluations={filteredEvaluations}
                              onView={handleView}
                              onEdit={handleEdit}
                              onDelete={handleDelete}
                         />
                    )}
               </div>

               <EvaluationModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    evaluation={selectedEvaluation}
                    onSave={handleSave}
               />

               <Modal
                    isOpen={detailModalOpen}
                    onClose={() => setDetailModalOpen(false)}
                    title="Detalles de la Evaluación"
                    size="2xl"
               >
                    <EvaluationForm
                         evaluation={selectedEvaluation}
                         onChange={() => {}}
                         readOnly
                    />
               </Modal>
          </div>
     );
}