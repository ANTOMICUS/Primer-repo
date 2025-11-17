import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import FormularioTarea from "./FormularioTarea";
import ListaTareas from "./ListaTareas";
import EditarTarea from "./EditarTarea";
import Spinner from "./Spinner";
import BannerNotificaciones from "./BannerNotificaciones";
import { useRecordatorios } from "@/hooks/useRecordatorios";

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
  userId: string | null;
  recursos: { id: string; data: { title: string } }[];
}

export default function TareasAvisos({ userId, recursos }: Props) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<'todas' | 'pendientes' | 'completadas'>('todas');
  const [tareaEditando, setTareaEditando] = useState<Tarea | null>(null);
  
  // Activar sistema de recordatorios automáticos
  useRecordatorios(userId);

  useEffect(() => {
    if (!userId) return;
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const reload = async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    let { data: tareasDB, error: err } = await supabase
      .from('tareas')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (err) {
      setError('Error cargando tareas: ' + err.message);
      setTareas([]);
    } else {
      // Obtener títulos de recursos asociados
      const tareasConRecursos = await Promise.all(
        (tareasDB || []).map(async (t: any) => {
          if (t.recurso_id) {
            const { data: recurso } = await supabase
              .from('recursos')
              .select('title')
              .eq('id', t.recurso_id)
              .single();
            return { ...t, recurso_titulo: recurso?.title || 'Recurso eliminado' };
          }
          return t;
        })
      );
      setTareas(tareasConRecursos);
    }
    setLoading(false);
  };

  const handleAdd = async (data: any) => {
    if (!userId) return;
    setError(null);
    const { error: err } = await supabase.from("tareas").insert([{
      ...data,
      user_id: userId,
      completada: false,
      created_at: new Date().toISOString(),
    }]);
    if (err) {
      setError('Error guardando tarea: ' + err.message);
    } else {
      await reload();
    }
  };

  const handleToggleCompletada = async (id: string, completada: boolean) => {
    if (!userId) return;
    setError(null);
    const { error: err } = await supabase
      .from("tareas")
      .update({ completada: !completada })
      .eq("id", id)
      .eq("user_id", userId);
    if (err) {
      setError('Error actualizando tarea: ' + err.message);
    } else {
      await reload();
    }
  };

  const handleDelete = async (id: string) => {
    if (!userId) return;
    setError(null);
    const { error: err } = await supabase
      .from("tareas")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);
    if (err) {
      setError('Error eliminando tarea: ' + err.message);
    } else {
      await reload();
    }
  };

  const handleEditar = (tarea: Tarea) => {
    setTareaEditando(tarea);
  };

  const handleGuardarEdicion = async (id: string, data: any) => {
    if (!userId) return;
    setError(null);
    const { error: err } = await supabase
      .from("tareas")
      .update({
        titulo: data.titulo,
        descripcion: data.descripcion || null,
        fecha_vencimiento: data.fecha_vencimiento || null,
        fecha_recordatorio: data.fecha_recordatorio || null,
        recurso_id: data.recurso_id || null,
      })
      .eq("id", id)
      .eq("user_id", userId);
    if (err) {
      setError('Error actualizando tarea: ' + err.message);
    } else {
      setTareaEditando(null);
      await reload();
    }
  };

  const tareasFiltradas = tareas.filter(t => {
    if (filtro === 'pendientes') return !t.completada;
    if (filtro === 'completadas') return t.completada;
    return true;
  });

  return (
    <div className="space-y-6">
      <BannerNotificaciones />
      
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-indigo-700">Tareas y Avisos</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setFiltro('todas')}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              filtro === 'todas' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Todas
          </button>
          <button
            onClick={() => setFiltro('pendientes')}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              filtro === 'pendientes' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Pendientes
          </button>
          <button
            onClick={() => setFiltro('completadas')}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              filtro === 'completadas' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Completadas
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-100 text-red-800 font-medium border border-red-300">
          {error}
        </div>
      )}

      <FormularioTarea onAdd={handleAdd} recursos={recursos} loading={loading} />

      {loading ? (
        <Spinner />
      ) : (
        <ListaTareas
          tareas={tareasFiltradas}
          onToggleCompletada={handleToggleCompletada}
          onDelete={handleDelete}
          onEditar={handleEditar}
        />
      )}

      {tareaEditando && (
        <EditarTarea
          tarea={tareaEditando}
          recursos={recursos}
          onGuardar={handleGuardarEdicion}
          onCancelar={() => setTareaEditando(null)}
          loading={loading}
        />
      )}
    </div>
  );
}

