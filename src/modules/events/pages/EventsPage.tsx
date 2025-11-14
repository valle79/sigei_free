'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { EventsTable } from '../components/EventsTable';
import { EventDetailModal } from '../components/EventDetailModal';
import { EventFormModal } from '../components/EventFormModal';
import { CalendarsTable } from '../components/CalendarsTable';
import { CalendarEventsModal } from '../components/CalendarEventsModal';
import { AssignEventModal } from '../components/AssignEventModal';
import { EventService as eventService } from '../service/EventService';
import { calendarService } from '../service/CalendarService';
import { eventCalendarService } from '../service/EventCalendarService';
import type { EventResponse } from '../models/EventResponse';
import type { Calendar } from '../models/Calendar';
import type { EventCalendar } from '../models/EventCalendar';
import type { EventCreateRequest } from '../models/EventCreateRequest';

type FormModalState =
  | { mode: 'create' }
  | { mode: 'edit'; event: EventResponse }
  | null;

export function EventsPage() {
  const [activeEvents, setActiveEvents] = useState<EventResponse[]>([]);
  const [inactiveEvents, setInactiveEvents] = useState<EventResponse[]>([]);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [showActive, setShowActive] = useState(true);

  const [detailModal, setDetailModal] = useState<EventResponse | null>(null);
  const [formModal, setFormModal] = useState<FormModalState>(null);
  const [calendarEventsModal, setCalendarEventsModal] = useState<Calendar | null>(null);
  const [assignModal, setAssignModal] = useState<Calendar | null>(null);
  const [calendarEventsList, setCalendarEventsList] = useState<EventCalendar[]>([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // --- Funciones de carga ---
  async function loadActiveEvents() {
    setLoading(true);
    try {
      const data = await eventService.listActiveEvents();
      setActiveEvents(data);
    } catch (error) {
      toast.error('Error al cargar eventos activos');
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
      toast.error('Error al cargar eventos inactivos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function loadCalendars() {
    try {
      const data = await calendarService.getAll();
      setCalendars(data);
    } catch (error) {
      toast.error('Error al cargar calendarios');
      console.error(error);
    }
  }

  async function loadCalendarEvents(calendarId: number) {
    setLoading(true);
    try {
      const data = await eventCalendarService.getByCalendarId(calendarId);
      setCalendarEventsList(data);
    } catch (error) {
      toast.error('Error al cargar eventos del calendario');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  // --- useEffect principal ---
  useEffect(() => {
    const fetchData = async () => {
      await loadActiveEvents();
      await loadCalendars();
    };
    fetchData();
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

  const handleDeleteEvent = async (eventId: number) => {
    if (!confirm('¿Está seguro de que desea eliminar este evento?')) return;
    setSubmitting(true);
    try {
      await eventService.deleteEvent(eventId);
      toast.success('Evento eliminado');

      if (showActive) {
        await loadActiveEvents();
      } else {
        await loadInactiveEvents();
      }
    } catch (error) {
      toast.error('Error al eliminar evento');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestoreEvent = async (eventId: number) => {
    if (!confirm('¿Está seguro de que desea restaurar este evento?')) return;
    setSubmitting(true);
    try {
      await eventService.restoreEvent(eventId);
      toast.success('Evento restaurado');
      await loadInactiveEvents();
    } catch (error) {
      toast.error('Error al restaurar evento');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEvent = async (data: EventCreateRequest) => {
    setSubmitting(true);
    try {
      if (formModal?.mode === 'create') {
        await eventService.createEvent(data);
        toast.success('Evento creado');
      } else if (formModal?.mode === 'edit') {
        await eventService.updateEvent(formModal.event.eventId, data);
        toast.success('Evento actualizado');
      }

      setFormModal(null);

      if (showActive) {
        await loadActiveEvents();
      } else {
        await loadInactiveEvents();
      }
    } catch (error) {
      toast.error('Error al guardar evento');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewCalendarEvents = async (calendar: Calendar) => {
    setCalendarEventsModal(calendar);
    await loadCalendarEvents(calendar.calendarId);
  };

  const handleAssignEvent = (calendar: Calendar) => setAssignModal(calendar);

  const handleSubmitAssignEvent = async (calendarId: number, eventId: number) => {
    setSubmitting(true);
    try {
      await eventCalendarService.assignEventsToCalendar(calendarId, [eventId]);
      toast.success('Evento asignado al calendario');
      setAssignModal(null);
      if (calendarEventsModal) await loadCalendarEvents(calendarEventsModal.calendarId);
    } catch (error) {
      toast.error('Error al asignar evento');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const currentEvents = showActive ? activeEvents : inactiveEvents;

  return (
    <div className="p-6 space-y-8">
      {/* Sección de Eventos */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">
            Eventos {showActive ? 'Activos' : 'Inactivos'}
          </h1>
          <div className="flex gap-2">
            {showActive && (
              <button
                onClick={handleCreateEvent}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                <Plus size={20} />
                Agregar Evento
              </button>
            )}
            <button
              onClick={handleToggleStatus}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Ver {showActive ? 'Inactivos' : 'Activos'}
            </button>
          </div>
        </div>

        <EventsTable
          events={currentEvents}
          onView={handleViewEvent}
          onEdit={handleEditEvent}
          onDelete={handleDeleteEvent}
          onRestore={handleRestoreEvent}
          isInactive={!showActive}
          loading={loading}
        />
      </section>

      {/* Sección de Calendarios */}
      <section>
        <div className="flex items-center mb-6">
          <h2 className="text-2xl font-bold">Calendarios</h2>
        </div>

        <CalendarsTable
          calendars={calendars}
          onViewEvents={handleViewCalendarEvents}
          onAssignEvent={handleAssignEvent}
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
          loading={submitting}
        />
      )}

      <CalendarEventsModal
        calendar={calendarEventsModal}
        events={calendarEventsList}
        onClose={() => setCalendarEventsModal(null)}
        loading={loading}
      />

      <AssignEventModal
        calendar={assignModal}
        events={activeEvents}
        onClose={() => setAssignModal(null)}
        onSubmit={handleSubmitAssignEvent}
        loading={submitting}
      />
    </div>
  );
}
