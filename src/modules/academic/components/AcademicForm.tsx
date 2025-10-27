import { useState } from "react";
import type { CatalogRegistration } from "../models/catalog";

type AcademicFormProps = {
  initialData: CatalogRegistration | null;
  isOpen: boolean;
  onSubmit: (payload: CatalogRegistration) => Promise<void>;
  onCancel: () => void;
};

export default function AcademicForm({
  initialData,
  isOpen,
  onSubmit,
  onCancel,
}: AcademicFormProps) {
  const [form, setForm] = useState<CatalogRegistration>(
    initialData ?? {
      institutionId: "",
      course: {
        code: "",
        name: "",
        areaCurricular: "",
        ageLevel: "",
        description: "",
        active: true,
      },
      competency: {
        code: "",
        name: "",
        description: "",
        orderIndex: 0,
      },
      capacity: {
        code: "",
        name: "",
        description: "",
        orderIndex: 0,
      },
      performance: {
        code: "",
        description: "",
        ageLevel: "",
        orderIndex: 0,
      },
    }
  );

  if (!isOpen) return null;

  const handleChange = (
  section: "course" | "competency" | "capacity" | "performance",
  field: string,
  value: string
) => {
  setForm((prev) => ({
    ...prev,
    [section]: {
      ...prev[section],
      [field]: value,
    },
  }));
};


  const handleSubmit = async () => {
    await onSubmit(form);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow overflow-hidden">
      {/* Encabezado */}
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Registro Académico</h2>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700"
          >
            Guardar
          </button>
        </div>
      </div>

      {/* Cuerpo del formulario */}
      <div className="px-6 py-6 space-y-8 text-sm text-gray-700">
        {/* Curso */}
        <section>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Información del Curso</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium mb-1">Código</label>
              <input
                type="text"
                value={form.course.code}
                onChange={(e) => handleChange("course", "code", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Nombre</label>
              <input
                type="text"
                value={form.course.name}
                onChange={(e) => handleChange("course", "name", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Área Curricular</label>
              <input
                type="text"
                value={form.course.areaCurricular}
                onChange={(e) => handleChange("course", "areaCurricular", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Nivel</label>
              <input
                type="text"
                value={form.course.ageLevel}
                onChange={(e) => handleChange("course", "ageLevel", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Descripción</label>
              <textarea
                value={form.course.description}
                onChange={(e) => handleChange("course", "description", e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        </section>

        {/* Competencia */}
        <section>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Competencia</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium mb-1">Código</label>
              <input
                type="text"
                value={form.competency.code}
                onChange={(e) => handleChange("competency", "code", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Nombre</label>
              <input
                type="text"
                value={form.competency.name}
                onChange={(e) => handleChange("competency", "name", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Descripción</label>
              <textarea
                value={form.competency.description}
                onChange={(e) => handleChange("competency", "description", e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        </section>

        {/* Capacidad */}
        <section>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Capacidad</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium mb-1">Código</label>
              <input
                type="text"
                value={form.capacity.code}
                onChange={(e) => handleChange("capacity", "code", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Nombre</label>
              <input
                type="text"
                value={form.capacity.name}
                onChange={(e) => handleChange("capacity", "name", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Descripción</label>
              <textarea
                value={form.capacity.description}
                onChange={(e) => handleChange("capacity", "description", e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        </section>

        {/* Desempeño */}
        <section>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Desempeño</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block font-medium mb-1">Código</label>
              <input
                type="text"
                value={form.performance.code}
                onChange={(e) => handleChange("performance", "code", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Nivel</label>
              <input
                type="text"
                value={form.performance.ageLevel}
                onChange={(e) => handleChange("performance", "ageLevel", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
                       <div className="md:col-span-2">
              <label className="block font-medium mb-1">Descripción</label>
              <textarea
                value={form.performance.description}
                onChange={(e) => handleChange("performance", "description", e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
              