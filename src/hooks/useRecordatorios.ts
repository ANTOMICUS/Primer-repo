import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNotificaciones } from './useNotificaciones';

interface Tarea {
  id: string;
  titulo: string;
  descripcion?: string;
  fecha_recordatorio?: string;
  recurso_titulo?: string;
}

export function useRecordatorios(userId: string | null) {
  const { permiso, solicitarPermiso, mostrarNotificacion } = useNotificaciones();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const recordatoriosProcesados = useRef<Set<string>>(new Set());
  const [permisoActual, setPermisoActual] = useState(permiso);

  useEffect(() => {
    setPermisoActual(permiso);
  }, [permiso]);

  useEffect(() => {
    if (!userId) return;

    // Solicitar permiso al cargar
    if (permisoActual === 'default') {
      solicitarPermiso();
    }

    // Verificar recordatorios cada minuto
    const verificarRecordatorios = async () => {
      if (permisoActual !== 'granted') return;

      const ahora = new Date();
      const { data: tareas, error } = await supabase
        .from('tareas')
        .select('id, titulo, descripcion, fecha_recordatorio, recurso_id')
        .eq('user_id', userId)
        .eq('completada', false)
        .not('fecha_recordatorio', 'is', null);

      if (error || !tareas) return;

      // Obtener títulos de recursos asociados
      const tareasConRecursos = await Promise.all(
        tareas.map(async (t: any) => {
          if (t.recurso_id) {
            const { data: recurso } = await supabase
              .from('recursos')
              .select('title')
              .eq('id', t.recurso_id)
              .single();
            return { ...t, recurso_titulo: recurso?.title };
          }
          return t;
        })
      );

      tareasConRecursos.forEach((tarea: Tarea) => {
        if (!tarea.fecha_recordatorio) return;

        const fechaRecordatorio = new Date(tarea.fecha_recordatorio);
        const diferencia = fechaRecordatorio.getTime() - ahora.getTime();

        // Mostrar notificación si el recordatorio es ahora o en los próximos 5 minutos
        // y no se ha mostrado ya
        if (
          diferencia >= 0 &&
          diferencia <= 5 * 60 * 1000 &&
          !recordatoriosProcesados.current.has(tarea.id)
        ) {
          const mensaje = tarea.recurso_titulo
            ? `Recordatorio: ${tarea.titulo}\nAsociado a: ${tarea.recurso_titulo}`
            : `Recordatorio: ${tarea.titulo}`;

          mostrarNotificacion('🔔 Tarea Pendiente', {
            body: mensaje,
            tag: `tarea-${tarea.id}`,
            requireInteraction: false,
          });

          recordatoriosProcesados.current.add(tarea.id);

          // Limpiar después de 10 minutos
          setTimeout(() => {
            recordatoriosProcesados.current.delete(tarea.id);
          }, 10 * 60 * 1000);
        }
      });
    };

    // Verificar inmediatamente
    verificarRecordatorios();

    // Verificar cada minuto
    intervalRef.current = setInterval(verificarRecordatorios, 60 * 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [userId, permisoActual, solicitarPermiso, mostrarNotificacion]);

  return {
    permiso,
    solicitarPermiso,
  };
}

