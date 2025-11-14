import { useState } from 'react';
import { X } from 'lucide-react';
import type { Calendar } from '../models/Calendar';
import type { EventResponse } from '../models/EventResponse';

interface AssignEventModalProps {
  calendar: Calendar | null;
  events: EventResponse[];
  onClose: () => void;
  onSubmit: (calendarId: number, eventId: number) => void;
  loading?: boolean;
}

export function AssignEventModal({
  calendar,
  events,
  onClose,
  onSubmit,
  loading = false,
}: AssignEventModalProps) {
  const [selectedEventId, setSelectedEventId] = useState<number | ''>('');

  const handleSubmit = () => {
    if (calendar && selectedEventId) {
      onSubmit(calendar.calendarId, Number(selectedEventId));
      setSelectedEventId('');
    }
  };

  if (!calendar) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">Asignar Evento</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Calendario: {calendar.academicYear}
            </label>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Selecciona un evento *
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value ? Number(e.target.value) : '')}
              className="w-full border border-gray-300 rounded px-3 py-2"
            >
              <option value="">-- Selecciona un evento --</option>
              {events.map((event) => (
                <option key={event.eventId} value={event.eventId}>
                  {event.title} ({event.startDate})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 p-6 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !selectedEventId}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? 'Asignando...' : 'Asignar'}
          </button>
        </div>
      </div>
    </div>
  );
}
