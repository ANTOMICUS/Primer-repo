import { useNotificaciones } from '@/hooks/useNotificaciones';

export default function BannerNotificaciones() {
  const { permiso, solicitarPermiso } = useNotificaciones();

  if (permiso === 'granted') {
    return null;
  }

  return (
    <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔔</span>
          <div>
            <p className="text-sm font-medium text-yellow-800">
              {permiso === 'default'
                ? 'Activa las notificaciones para recibir recordatorios de tus tareas'
                : 'Las notificaciones están bloqueadas. Actívalas en la configuración de tu navegador.'}
            </p>
          </div>
        </div>
        {permiso === 'default' && (
          <button
            onClick={solicitarPermiso}
            className="px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
          >
            Activar
          </button>
        )}
      </div>
    </div>
  );
}


