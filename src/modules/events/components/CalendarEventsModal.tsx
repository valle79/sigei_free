import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { EventCalendar } from '../models/EventCalendar';
import type { Calendar } from '../models/Calendar';
import type { EventResponse } from '../models/EventResponse';
import { EventService } from '../service/EventService';

interface CalendarEventsModalProps {
  calendar: Calendar | null;
  events: EventCalendar[];
  onClose: () => void;
  loading?: boolean;
}

export function CalendarEventsModal({
  calendar,
  events,
  onClose,
  loading = false,
}: CalendarEventsModalProps) {
  const [eventDetails, setEventDetails] = useState<Record<number, EventResponse>>({});
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (!events.length) return;

    const fetchEventDetails = async () => {
      setLoadingDetails(true);
      try {
        const details: Record<number, EventResponse> = {};
        for (const eventCal of events) {
          try {
            const event = await EventService.getEventById(eventCal.eventId);
            details[eventCal.eventId] = event;
          } catch (error) {
            console.error(`Error fetching event ${eventCal.eventId}:`, error);
          }
        }
        setEventDetails(details);
      } finally {
        setLoadingDetails(false);
      }
    };

    fetchEventDetails();
  }, [events]);

  if (!calendar) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
          <h2 className="text-2xl font-bold">
            Eventos - Calendario {calendar.academicYear}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {loading || loadingDetails ? (
            <div className="text-center py-8">Cargando eventos...</div>
          ) : events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No hay eventos asignados a este calendario
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {events.map((eventCal) => {
                const event = eventDetails[eventCal.eventId];
                return (
                  <div
                    key={eventCal.eventCalendarId}
                    className="p-4 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Título</p>
                        <p className="font-semibold text-lg text-gray-900">{event?.title || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Tipo</p>
                        <p className="font-semibold text-gray-900">{event?.eventType || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Fecha Inicio</p>
                        <p className="text-gray-900">{event?.startDate || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Fecha Fin</p>
                        <p className="text-gray-900">{event?.endDate || 'N/A'}</p>
                      </div>
                    </div>
                    {event?.description && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Descripción</p>
                        <p className="text-gray-700">{event.description}</p>
                      </div>
                    )}
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Estado</p>
                      <p className="text-gray-700">{event?.status || 'N/A'}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
