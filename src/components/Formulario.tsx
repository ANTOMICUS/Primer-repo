import { useState } from "react";
import { FaPlus } from "react-icons/fa6";

interface Props {
  onAdd: (data: {
    title: string;
    url: string;
    type: string;
    progress: string;
  }) => Promise<void>;
  loading: boolean;
}

export default function Formulario({ onAdd, loading }: Props) {
  const [form, setForm] = useState({
    title: "",
    url: "",
    type: "Video",
    progress: "Pendiente"
  });
  const [enviando, setEnviando] = useState(false);
  const [errors, setErrors] = useState<{title?:string,url?:string}>({});

  function validate(form: typeof form): boolean {
    let hasError = false;
    const newErrors: typeof errors = {};
    if (!form.title.trim()) { newErrors.title = "Debes indicar un título claro."; hasError = true; }
    if (!form.url.trim()) { newErrors.url = "La URL es obligatoria."; hasError = true; }
    else if (!/^https?:\/\//.test(form.url)) { newErrors.url = "La URL debe empezar por http o https."; hasError = true; }
    setErrors(newErrors);
    return !hasError;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate(form)) return;
    setEnviando(true);
    await onAdd(form);
    setEnviando(false);
    setForm({ title: "", url: "", type: "Video", progress: "Pendiente" });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
      <h2 className="text-xl font-semibold mb-4">Añadir Nuevo Recurso</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
          <input
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            required
            autoComplete="off"
            className={`w-full rounded-md border ${errors.title ? "border-red-300" : "border-gray-300"} shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5`}
            placeholder="Ej: Video de Formación Q4"
            disabled={loading || enviando}
          />
          {errors.title && <span className="text-red-600 text-sm">{errors.title}</span>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL (Enlace)</label>
          <input
            name="url"
            type="url"
            value={form.url}
            onChange={handleChange}
            required
            autoComplete="off"
            className={`w-full rounded-md border ${errors.url ? "border-red-300" : "border-gray-300"} shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5`}
            placeholder="https://..."
            disabled={loading || enviando}
          />
          {errors.url && <span className="text-red-600 text-sm">{errors.url}</span>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
              disabled={loading || enviando}
            >
              <option value="Video">Video</option>
              <option value="PDF">PDF</option>
              <option value="Documento">Documento</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Progreso</label>
            <select
              name="progress"
              value={form.progress}
              onChange={handleChange}
              className="w-full rounded-md border border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5"
              disabled={loading || enviando}
            >
              <option value="Pendiente">Pendiente</option>
              <option value="En Progreso">En Progreso</option>
              <option value="Completado">Completado</option>
            </select>
          </div>
        </div>
        <div className="text-right">
          <button
            type="submit"
            disabled={loading || enviando}
            className="inline-flex items-center justify-center gap-2 py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <FaPlus className="w-4 h-4" />
            {enviando || loading ? 'Guardando...' : 'Guardar Recurso'}
          </button>
        </div>
      </div>
    </form>
  );
}
