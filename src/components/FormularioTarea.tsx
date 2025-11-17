import { useState } from "react";
import { FaPlus } from "react-icons/fa6";

interface Props {
  onAdd: (data: {
    titulo: string;
    descripcion?: string;
    fecha_vencimiento?: string;
    fecha_recordatorio?: string;
    recurso_id?: string;
  }) => Promise<void>;
  recursos: { id: string; data: { title: string } }[];
  loading: boolean;
}

export default function FormularioTarea({ onAdd, recursos, loading }: Props) {
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    fecha_vencimiento: "",
    fecha_recordatorio: "",
    recurso_id: "",
  });
  const [enviando, setEnviando] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    
    setEnviando(true);
    await onAdd({
      titulo: form.titulo,
      descripcion: form.descripcion || undefined,
      fecha_vencimiento: form.fecha_vencimiento || undefined,
      fecha_recordatorio: form.fecha_recordatorio || undefined,
      recurso_id: form.recurso_id || undefined,
    });
    setEnviando(false);
    setForm({
      titulo: "",
      descripcion: "",
      fecha_vencimiento: "",
      fecha_recordatorio: "",
      recurso_id: "",
    });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h3 className="text-xl font-semibold mb-4">Añadir Nueva Tarea o Aviso</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
          <input
            name="titulo"
            type="text"
            value={form.titulo}
            onChange={handleChange}
            required
            className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
            placeholder="Ej: Revisar video de formación"
            disabled={loading || enviando}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            rows={3}
            className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
            placeholder="Detalles adicionales..."
            disabled={loading || enviando}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
            <input
              name="fecha_vencimiento"
              type="datetime-local"
              value={form.fecha_vencimiento}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
              disabled={loading || enviando}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Recordatorio</label>
            <input
              name="fecha_recordatorio"
              type="datetime-local"
              value={form.fecha_recordatorio}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
              disabled={loading || enviando}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Asociar a Recurso (opcional)</label>
          <select
            name="recurso_id"
            value={form.recurso_id}
            onChange={handleChange}
            className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
            disabled={loading || enviando}
          >
            <option value="">Ningún recurso</option>
            {recursos.map((recurso) => (
              <option key={recurso.id} value={recurso.id}>
                {recurso.data.title}
              </option>
            ))}
          </select>
        </div>
        <div className="text-right">
          <button
            type="submit"
            disabled={loading || enviando}
            className="inline-flex items-center justify-center gap-2 py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <FaPlus className="w-4 h-4" />
            {enviando || loading ? 'Guardando...' : 'Añadir Tarea'}
          </button>
        </div>
      </div>
    </form>
  );
}


