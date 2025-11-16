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
  const [error, setError] = useState<string>('');

  const handleSubmit = () => {
    if (!calendar || !selectedEventId) return;

    const selectedEvent = events.find(e => e.eventId === Number(selectedEventId));
    if (!selectedEvent) return;

    // Validación de institución
    if (selectedEvent.institutionId !== calendar.institutionId) {
      setError('El evento no pertenece a la institución de este calendario.');
      return;
    }

    // Si pasa la validación
    onSubmit(calendar.calendarId, Number(selectedEventId));
    setSelectedEventId('');
    setError('');
  };

  if (!calendar) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <h2 className="text-xl font-bold text-blue-900">Asignar Evento</h2>
          <button
            onClick={onClose}
            className="text-blue-500 hover:text-blue-700 transition-colors hover:bg-blue-200/50 rounded-lg p-1"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
              Calendario
            </label>
            <p className="text-lg font-semibold text-slate-900">{calendar.academicYear}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Selecciona un evento <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value ? Number(e.target.value) : '')}
              className="w-full border-2 border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-colors bg-white"
            >
              <option value="">-- Selecciona un evento --</option>
              {events.map((event) => (
                <option key={event.eventId} value={event.eventId}>
                  {event.title} ({event.startDate})
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-200 text-slate-900 font-medium rounded-lg hover:bg-slate-300 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !selectedEventId}
            className="px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Asignando...' : 'Asignar'}
          </button>
        </div>
      </div>
    </div>
  );
}
