import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { EventResponse } from '../models/EventResponse';
import type { EventCreateRequest } from '../models/EventCreateRequest';

interface EventFormModalProps {
  event: EventResponse | null;
  onClose: () => void;
  onSubmit: (data: EventCreateRequest) => void;
  loading?: boolean;
}

export function EventFormModal({
  event,
  onClose,
  onSubmit,
  loading = false,
}: EventFormModalProps) {
  const [formData, setFormData] = useState<Partial<EventCreateRequest>>({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    eventType: '',
    isHoliday: false,
    isRecurring: false,
    isNational: false,
    affectsClasses: false,
  });

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description || '',
        startDate: event.startDate,
        endDate: event.endDate,
        eventType: event.eventType || '',
        isHoliday: event.isHoliday || false,
        isRecurring: event.isRecurring || false,
        isNational: event.isNational || false,
        affectsClasses: event.affectsClasses || false,
      });
    }
  }, [event]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData as EventCreateRequest);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold">
            {event ? 'Editar Evento' : 'Crear Evento'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title || ''}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Fecha Inicio *
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate || ''}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Fecha Fin *
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate || ''}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Tipo de Evento
            </label>
            <input
              type="text"
              name="eventType"
              value={formData.eventType || ''}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isHoliday"
                checked={formData.isHoliday || false}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span className="text-sm font-semibold text-gray-700">
                ¿Es Feriado?
              </span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isRecurring"
                checked={formData.isRecurring || false}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span className="text-sm font-semibold text-gray-700">
                ¿Es Recurrente?
              </span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isNational"
                checked={formData.isNational || false}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span className="text-sm font-semibold text-gray-700">
                ¿Es Nacional?
              </span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="affectsClasses"
                checked={formData.affectsClasses || false}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <span className="text-sm font-semibold text-gray-700">
                ¿Afecta Clases?
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
