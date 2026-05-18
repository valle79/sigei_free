import { useState, useEffect, useRef } from "react";
import { Plus, Calendar, Users, CheckCircle } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useAcademicPeriods } from "../hooks/useAcademicPeriods";
import { AcademicPeriodList } from "../components/academic-periods/AcademicPeriodList";
import { AcademicPeriodForm } from "../components/academic-periods/AcademicPeriodForm";
import { Modal } from "../components/shared/Modal";
import { formatAcademicPeriodForApi, formatAcademicPeriodUpdateForApi } from "../models/academicPeriodModel";

/**
 * Página de gestión de períodos académicos
 */
export default function AcademicPeriodsPage() {
  useAuth();
  const {
    periods,
    loading,
    fetchAll,
    createPeriod,
    updatePeriod,
    deletePeriod,
    activatePeriod,
    closePeriod,
  } = useAcademicPeriods();

  const [showModal, setShowModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasFetched = useRef(false);

  useEffect(() => {
    // Evitar llamadas duplicadas
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchAll();
    }
  }, [fetchAll]);

  const handleCreate = () => {
    setEditingPeriod(null);
    setShowModal(true);
  };

  const handleEdit = (period) => {
    setEditingPeriod(period);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPeriod(null);
  };

  const handleSubmit = async (periodData) => {
    console.log("Enviando datos del período:", periodData);
    setIsSubmitting(true);
    try {
      if (editingPeriod) {
        // Actualizar período existente
        const payload = formatAcademicPeriodUpdateForApi(periodData);
        console.log("Payload para actualización:", payload);
        await updatePeriod(editingPeriod.id, payload);
      } else {
        // Crear nuevo período
        const payload = formatAcademicPeriodForApi(periodData);
        console.log("Payload para creación:", payload);
        const result = await createPeriod(payload);
        console.log("Resultado de creación:", result);
      }
      handleCloseModal();
      fetchAll(); // Recargar lista
    } catch (error) {
      console.error("Error al guardar período:", error);
      // El error ya se maneja en el hook con alertApiError
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await deletePeriod(id);
    if (result) {
      fetchAll(); // Recargar lista
    }
  };

  const handleActivate = async (id) => {
    try {
      await activatePeriod(id);
      fetchAll(); // Recargar lista
    } catch (error) {
      console.error("Error al activar período:", error);
    }
  };

  const handleClose = async (id) => {
    try {
      await closePeriod(id);
      fetchAll(); // Recargar lista
    } catch (error) {
      console.error("Error al cerrar período:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header mejorado */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-xl border-2 border-blue-100 p-8 relative overflow-hidden">
            {/* Patrón decorativo de fondo */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full -mr-32 -mt-32 opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-100 to-pink-100 rounded-full -ml-24 -mb-24 opacity-50"></div>
            
            <div className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                      <Calendar className="text-white" size={32} />
                    </div>
                    <div>
                      <h1 className="text-4xl font-bold text-gray-900 mb-1">Períodos Académicos</h1>
                      <p className="text-gray-600 text-lg">
                        Gestiona los períodos académicos y fechas de matrícula
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-xl text-sm font-semibold">
                      <Users size={16} />
                      <span>{periods.length} período{periods.length !== 1 ? 's' : ''} registrado{periods.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-xl text-sm font-semibold">
                      <CheckCircle size={16} />
                      <span>
                        {periods.filter(p => p.status === 'ACTIVE').length} activo{periods.filter(p => p.status === 'ACTIVE').length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={handleCreate}
                  className="inline-flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 font-bold text-lg"
                >
                  <Plus size={24} />
                  Nuevo Período
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de períodos */}
        <AcademicPeriodList
          periods={periods}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onActivate={handleActivate}
          onClose={handleClose}
          isLoading={loading}
        />

        {/* Modal de formulario */}
        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title={editingPeriod ? "Editar Período Académico" : "Nuevo Período Académico"}
          size="2xl"
        >
          <AcademicPeriodForm
            period={editingPeriod}
            onSubmit={handleSubmit}
            onCancel={handleCloseModal}
            isLoading={isSubmitting}
          />
        </Modal>
      </div>
    </div>
  );
}
