import { X } from 'lucide-react';
import type { EventResponse } from '../models/EventResponse';

interface EventDetailModalProps {
  event: EventResponse | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  if (!event) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">{event.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Descripción
            </label>
            <p className="text-gray-900">{event.description || 'N/A'}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Fecha Inicio
              </label>
              <p className="text-gray-900">{event.startDate}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Fecha Fin
              </label>
              <p className="text-gray-900">{event.endDate}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Tipo de Evento
              </label>
              <p className="text-gray-900">{event.eventType || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Estado
              </label>
              <p className="text-gray-900">{event.status || 'N/A'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                ¿Es Feriado?
              </label>
              <p className="text-gray-900">{event.isHoliday ? 'Sí' : 'No'}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                ¿Afecta Clases?
              </label>
              <p className="text-gray-900">{event.affectsClasses ? 'Sí' : 'No'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                ¿Es Recurrente?
              </label>
              <p className="text-gray-900">{event.isRecurring ? 'Sí' : 'No'}</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                ¿Es Nacional?
              </label>
              <p className="text-gray-900">{event.isNational ? 'Sí' : 'No'}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Creado Por
            </label>
            <p className="text-gray-900">{event.createdBy || 'N/A'}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Institución
            </label>
            <p className="text-gray-900">{event.institutionName || 'N/A'}</p>
          </div>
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
