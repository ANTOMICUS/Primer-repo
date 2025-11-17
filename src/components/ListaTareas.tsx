interface Tarea {
  id: string;
  titulo: string;
  descripcion?: string;
  fecha_vencimiento?: string;
  fecha_recordatorio?: string;
  completada: boolean;
  recurso_id?: string;
  recurso_titulo?: string;
  created_at: string;
}

interface Props {
  tareas: Tarea[];
  onToggleCompletada: (id: string, completada: boolean) => void;
  onDelete: (id: string) => void;
  onEditar: (tarea: Tarea) => void;
}

export default function ListaTareas({ tareas, onToggleCompletada, onDelete, onEditar }: Props) {
  if (!tareas.length) {
    return (
      <div className="text-center py-8 bg-white rounded-lg shadow-md">
        <h3 className="text-sm font-medium text-gray-900">No hay tareas</h3>
        <p className="mt-1 text-sm text-gray-500">Añade tu primera tarea usando el formulario de arriba.</p>
      </div>
    );
  }

  const formatFecha = (fecha: string) => {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const esVencida = (fecha?: string) => {
    if (!fecha) return false;
    return new Date(fecha) < new Date() && !fecha.includes('T00:00');
  };

  const esRecordatorioProximo = (fecha?: string) => {
    if (!fecha) return false;
    const ahora = new Date();
    const fechaRecordatorio = new Date(fecha);
    const diferencia = fechaRecordatorio.getTime() - ahora.getTime();
    // Próximo en los próximos 30 minutos
    return diferencia >= 0 && diferencia <= 30 * 60 * 1000;
  };

  return (
    <div className="space-y-4">
      {tareas.map((tarea) => (
        <div
          key={tarea.id}
          className={`bg-white p-4 rounded-lg shadow-md border-l-4 ${
            tarea.completada
              ? 'border-green-500 opacity-75'
              : esVencida(tarea.fecha_vencimiento)
              ? 'border-red-500'
              : 'border-indigo-500'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              <input
                type="checkbox"
                checked={tarea.completada}
                onChange={() => onToggleCompletada(tarea.id, tarea.completada)}
                className="mt-1 h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <div className="flex-1">
                <h4
                  className={`text-lg font-semibold ${
                    tarea.completada ? 'line-through text-gray-500' : 'text-indigo-700'
                  }`}
                >
                  {tarea.titulo}
                </h4>
                {tarea.descripcion && (
                  <p className="text-sm text-gray-600 mt-1">{tarea.descripcion}</p>
                )}
                {tarea.recurso_titulo && (
                  <p className="text-xs text-indigo-600 mt-1">
                    📎 Asociado a: {tarea.recurso_titulo}
                  </p>
                )}
                <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                  {tarea.fecha_vencimiento && (
                    <span className={esVencida(tarea.fecha_vencimiento) && !tarea.completada ? 'text-red-600 font-semibold' : ''}>
                      ⏰ Vence: {formatFecha(tarea.fecha_vencimiento)}
                    </span>
                  )}
                  {tarea.fecha_recordatorio && (
                    <span className={esRecordatorioProximo(tarea.fecha_recordatorio) ? 'text-yellow-600 font-semibold animate-pulse' : ''}>
                      🔔 Recordatorio: {formatFecha(tarea.fecha_recordatorio)}
                      {esRecordatorioProximo(tarea.fecha_recordatorio) && ' ⚠️ Próximo'}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onEditar(tarea)}
                className="p-2 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-full focus:outline-none transition-colors"
                title="Editar tarea"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => onDelete(tarea.id)}
                className="p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full focus:outline-none transition-colors"
                title="Eliminar tarea"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

