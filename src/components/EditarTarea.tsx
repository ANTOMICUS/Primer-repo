import { useState, useEffect } from "react";
import { FaFloppyDisk, FaXmark } from "react-icons/fa6";

interface Tarea {
  id: string;
  titulo: string;
  descripcion?: string;
  fecha_vencimiento?: string;
  fecha_recordatorio?: string;
  recurso_id?: string;
}

interface Props {
  tarea: Tarea;
  recursos: { id: string; data: { title: string } }[];
  onGuardar: (id: string, data: {
    titulo: string;
    descripcion?: string;
    fecha_vencimiento?: string;
    fecha_recordatorio?: string;
    recurso_id?: string;
  }) => Promise<void>;
  onCancelar: () => void;
  loading: boolean;
}

export default function EditarTarea({ tarea, recursos, onGuardar, onCancelar, loading }: Props) {
  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      // Ajustar a la zona horaria local
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch {
      return "";
    }
  };

  const [form, setForm] = useState({
    titulo: tarea.titulo,
    descripcion: tarea.descripcion || "",
    fecha_vencimiento: formatDateForInput(tarea.fecha_vencimiento),
    fecha_recordatorio: formatDateForInput(tarea.fecha_recordatorio),
    recurso_id: tarea.recurso_id || "",
  });
  const [guardando, setGuardando] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    
    setGuardando(true);
    
    // Convertir fechas a ISO string si existen
    const fechaVencimiento = form.fecha_vencimiento 
      ? new Date(form.fecha_vencimiento).toISOString()
      : undefined;
    const fechaRecordatorio = form.fecha_recordatorio
      ? new Date(form.fecha_recordatorio).toISOString()
      : undefined;
    
    await onGuardar(tarea.id, {
      titulo: form.titulo,
      descripcion: form.descripcion || undefined,
      fecha_vencimiento: fechaVencimiento,
      fecha_recordatorio: fechaRecordatorio,
      recurso_id: form.recurso_id || undefined,
    });
    setGuardando(false);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-indigo-700">Editar Tarea</h3>
            <button
              onClick={onCancelar}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              title="Cerrar"
            >
              <FaXmark className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                disabled={loading || guardando}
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
                disabled={loading || guardando}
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
                  disabled={loading || guardando}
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
                  disabled={loading || guardando}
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
                disabled={loading || guardando}
              >
                <option value="">Ningún recurso</option>
                {recursos.map((recurso) => (
                  <option key={recurso.id} value={recurso.id}>
                    {recurso.data.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onCancelar}
                disabled={loading || guardando}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || guardando}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                <FaFloppyDisk className="w-4 h-4" />
                {guardando ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

