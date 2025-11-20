import { useState, useEffect } from "react";

interface Props {
  recurso: {
    id: string;
    data: {
      title: string;
      url: string;
      type: string;
      progress: string;
      notes?: string;
      deleted?: boolean;
    };
  };
  onUpdateProgress: (id: string, progress: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
  modoPapelera?: boolean;
  onRestore?: (id: string) => void;
}

const icons: Record<string, JSX.Element> = {
  Video: (
    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M4 18h10a2 2 0 002-2V8a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
  ),
  PDF: (
    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
  ),
  Documento: (
    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
  ),
  Otro: (
    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.102 1.101m-.758 4.899l-5.656 5.656" /></svg>
  ),
};

function getProgressColor(progress: string) {
  if (progress === 'Completado') return 'bg-green-100 text-green-800';
  if (progress === 'En Progreso') return 'bg-yellow-100 text-yellow-800';
  return 'bg-gray-100 text-gray-800';
}

export default function TarjetaRecurso({
  recurso,
  onUpdateProgress,
  onUpdateNotes,
  onDelete,
  modoPapelera,
  onRestore,
}: Props) {
  const { id, data } = recurso;
  const [localNotes, setLocalNotes] = useState(data.notes || '');

  // Actualizar el estado local cuando cambie el prop
  useEffect(() => {
    setLocalNotes(data.notes || '');
  }, [data.notes]);

  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex-shrink-0 mt-1">
            {icons[data.type] || icons.Otro}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-lg font-semibold text-indigo-700 mb-1 truncate" title={data.title}>{data.title}</p>
            <a href={data.url} target="_blank" rel="noopener noreferrer" 
               className="text-sm text-gray-500 hover:text-indigo-600 hover:underline break-all" title={data.url}>
              {data.url}
            </a>
            {data.notes && (
              <div className="mt-2 text-sm text-gray-600 whitespace-pre-line">{data.notes}</div>
            )}
          </div>
        </div>
        {modoPapelera ? (
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              className="px-3 py-1 rounded-md text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              onClick={() => onRestore && onRestore(id)}
            >
              Restaurar
            </button>
            <button
              className="px-3 py-1 rounded-md text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 focus:outline-none focus:ring-2 focus:ring-red-500"
              title="Eliminar definitivamente"
              onClick={() => onDelete(id)}
            >
              Eliminar
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4 flex-shrink-0">
            <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full ${getProgressColor(data.progress)}`}>
              {data.progress}
            </span>
            <select
              className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
              value={data.progress}
              onChange={e => onUpdateProgress(id, e.target.value)}
            >
              <option value="Pendiente">Pendiente</option>
              <option value="En Progreso">En Progreso</option>
              <option value="Completado">Completado</option>
            </select>
            <button 
              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full focus:outline-none transition-colors" 
              title="Eliminar recurso" 
              onClick={() => onDelete(id)}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            </button>
          </div>
        )}
      </div>
      <div className="mt-4">
        <label htmlFor={`notes-${id}`} className="sr-only">Notas:</label>
        <textarea
          id={`notes-${id}`}
          className="notes-textarea w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2"
          rows={3}
          value={localNotes}
          onChange={e => setLocalNotes(e.target.value)}
          onBlur={e => onUpdateNotes(id, e.target.value)}
          placeholder="Añade tus notas aquí..."
        />
      </div>
    </div>
  );
}
