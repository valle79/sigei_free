import { X } from 'lucide-react';
import type { EventCalendar } from '../models/EventCalendar';
import type { Calendar } from '../models/Calendar';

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
  if (!calendar) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b">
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
          {loading ? (
            <div className="text-center py-8">Cargando eventos...</div>
          ) : events.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No hay eventos asignados
            </div>
          ) : (
            <div className="space-y-2">
              {events.map((eventCal) => (
                <div
                  key={eventCal.eventCalendarId}
                  className="p-4 border border-gray-300 rounded"
                >
                  <p className="font-semibold">Evento ID: {eventCal.eventId}</p>
                  <p className="text-sm text-gray-600">
                    Creado: {new Date(eventCal.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 p-6 border-t">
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
