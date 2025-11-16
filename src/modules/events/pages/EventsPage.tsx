'use client';

import { useState, useEffect } from 'react';
import { Plus, CalendarIcon } from 'lucide-react';
import { EventsTable } from '../components/EventsTable';
import { EventDetailModal } from '../components/EventDetailModal';
import { EventFormModal } from '../components/EventFormModal';
import { EventService as eventService } from '../service/EventService';
import { InstitutionService } from '../service/InstitutionService';
import type { EventResponse } from '../models/EventResponse';
import type { EventCreateRequest } from '../models/EventCreateRequest';
import type { InstitutionMinimal } from '../models/InstitutionMinimal';

// Importa tus Sweet Alerts
import {
  showSuccessAlert,
  showErrorAlert,
  showDeleteConfirm,
  showRestoreConfirm,
  showLoadingAlert,
  closeAlert
} from '../../../shared/utils/sweetAlert';

type FormModalState =
  | { mode: 'create' }
  | { mode: 'edit'; event: EventResponse }
  | null;

// --- Tipos de evento sugeridos ---
const EVENT_TYPES = [
  'ACADEMICO',
  'DEPORTIVO',
  'CEREMONIAL',
  'FIESTAS_PATRIAS',
  'SOCIAL',
  'INCIDENTE',
];

export function EventsPage() {
  const [activeEvents, setActiveEvents] = useState<EventResponse[]>([]);
  const [inactiveEvents, setInactiveEvents] = useState<EventResponse[]>([]);
  const [showActive, setShowActive] = useState(true);

  const [detailModal, setDetailModal] = useState<EventResponse | null>(null);
  const [formModal, setFormModal] = useState<FormModalState>(null);
  const [loading, setLoading] = useState(false);

  // --- Filtros ---
  const [filterTitle, setFilterTitle] = useState('');
  const [filterInstitution, setFilterInstitution] = useState('');
  const [filterEventType, setFilterEventType] = useState('');

  // --- Lista de instituciones para el filtro ---
  const [institutions, setInstitutions] = useState<InstitutionMinimal[]>([]);

  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        const data = await InstitutionService.listAll();
        setInstitutions(data);
      } catch (error) {
        console.error("Error cargando instituciones", error);
      }
    };
    fetchInstitutions();
  }, []);

  // --- Funciones de carga ---
  async function loadActiveEvents() {
    setLoading(true);
    try {
      const data = await eventService.listActiveEvents();
      setActiveEvents(data);
    } catch (error) {
      showErrorAlert('Error', 'Error al cargar eventos activos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function loadInactiveEvents() {
    setLoading(true);
    try {
      const data = await eventService.listInactiveEvents();
      setInactiveEvents(data);
    } catch (error) {
      showErrorAlert('Error', 'Error al cargar eventos inactivos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  // --- useEffect principal ---
  useEffect(() => {
    loadActiveEvents();
  }, []);

  // --- Handlers ---
  const handleToggleStatus = () => {
    setShowActive(!showActive);
    if (!showActive) loadActiveEvents();
    else loadInactiveEvents();
  };

  const handleViewEvent = (event: EventResponse) => setDetailModal(event);
  const handleEditEvent = (event: EventResponse) => setFormModal({ mode: 'edit', event });
  const handleCreateEvent = () => setFormModal({ mode: 'create' });

  // --- Eliminar evento ---
  const handleDeleteEvent = async (eventId: number) => {
    const result = await showDeleteConfirm("el evento");
    if (!result.isConfirmed) return;

    try {
      showLoadingAlert("Eliminando evento...");
      await eventService.deleteEvent(eventId);
      closeAlert();
      showSuccessAlert("Evento eliminado", "El evento fue movido a los inactivos.");

      if (showActive) await loadActiveEvents();
      else await loadInactiveEvents();
    } catch (error) {
      closeAlert();
      showErrorAlert("Error al eliminar", "No se pudo eliminar el evento.");
      console.error(error);
    }
  };

  // --- Restaurar evento ---
  const handleRestoreEvent = async (eventId: number) => {
    const result = await showRestoreConfirm("el evento");
    if (!result.isConfirmed) return;

    try {
      showLoadingAlert("Restaurando evento...");
      await eventService.restoreEvent(eventId);
      closeAlert();
      showSuccessAlert("Evento restaurado", "El evento vuelve a estar activo.");
      await loadInactiveEvents();
    } catch (error) {
      closeAlert();
      showErrorAlert("Error al restaurar", "No se pudo restaurar el evento.");
      console.error(error);
    }
  };

  // --- Crear / Editar evento ---
  const handleSaveEvent = async (data: EventCreateRequest) => {
    try {
      showLoadingAlert(formModal?.mode === "create" ? "Creando evento..." : "Actualizando evento...");

      if (formModal?.mode === 'create') {
        await eventService.createEvent(data);
        closeAlert();
        showSuccessAlert("Evento creado", "El evento fue registrado correctamente.");
      } else if (formModal?.mode === 'edit') {
        await eventService.updateEvent(formModal.event.eventId, data);
        closeAlert();
        showSuccessAlert("Evento actualizado", "Los cambios fueron guardados exitosamente.");
      }

      setFormModal(null);

      if (showActive) await loadActiveEvents();
      else await loadInactiveEvents();
    } catch (error) {
      closeAlert();
      showErrorAlert("Error al guardar", "No se pudo guardar el evento.");
      console.error(error);
    }
  };

  const currentEvents = showActive ? activeEvents : inactiveEvents;

  // --- Eventos filtrados ---
  const filteredEvents = currentEvents.filter((ev) => {
    return (
      ev.title.toLowerCase().includes(filterTitle.toLowerCase()) &&
      (!filterInstitution || ev.institutionName?.toLowerCase() === filterInstitution.toLowerCase()) &&
      (!filterEventType || ev.eventType === filterEventType)
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-6">
      {/* Sección de Eventos */}
      <section className="bg-white rounded-2xl shadow-lg p-8 border border-teal-100">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Eventos {showActive ? 'Activos' : 'Inactivos'}
            </h1>
            <p className="text-gray-600 font-medium">Gestiona los eventos de tu institución</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            {showActive && (
              <button
                onClick={handleCreateEvent}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-teal-600 to-teal-500 text-white font-bold rounded-xl hover:from-teal-700 hover:to-teal-600 transition-all shadow-md hover:shadow-lg"
              >
                <Plus size={20} />
                Agregar Evento
              </button>
            )}
            <button
              onClick={handleToggleStatus}
              className="px-6 py-2.5 bg-gray-600 text-white font-bold rounded-xl hover:bg-gray-700 transition-all shadow-md hover:shadow-lg"
            >
              Ver {showActive ? 'Inactivos' : 'Activos'}
            </button>
            <a
              href="/calendars"
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-orange-600 to-orange-500 text-white font-bold rounded-xl hover:from-orange-700 hover:to-orange-600 transition-all shadow-md hover:shadow-lg"
            >
              <CalendarIcon size={20} />
              Ver Calendarios
            </a>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Buscar por título..."
            value={filterTitle}
            onChange={(e) => setFilterTitle(e.target.value)}
            className="border border-gray-300 rounded-2xl px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          />

          {/* Select de instituciones usando institutionInformation */}
          <select
            value={filterInstitution}
            onChange={(e) => setFilterInstitution(e.target.value)}
            className="border border-gray-300 rounded-2xl px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          >
            <option value="">Todas las instituciones</option>
            {institutions.map(inst => (
              <option key={inst.institutionId} value={inst.institutionInformation.institutionName}>
                {inst.institutionInformation.institutionName}
              </option>
            ))}
          </select>

          <select
            value={filterEventType}
            onChange={(e) => setFilterEventType(e.target.value)}
            className="border border-gray-300 rounded-2xl px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
          >
            <option value="">Todos los tipos</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <EventsTable
          events={filteredEvents}
          onView={handleViewEvent}
          onEdit={handleEditEvent}
          onDelete={handleDeleteEvent}
          onRestore={handleRestoreEvent}
          isInactive={!showActive}
          loading={loading}
        />
      </section>

      {/* Modales */}
      <EventDetailModal
        event={detailModal}
        onClose={() => setDetailModal(null)}
      />

      {formModal && (
        <EventFormModal
          event={formModal.mode === 'edit' ? formModal.event : null}
          onClose={() => setFormModal(null)}
          onSubmit={handleSaveEvent}
        />
      )}
    </div>
  );
}
