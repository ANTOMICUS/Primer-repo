'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Formulario from "@/components/Formulario";
import ListaRecursos from "@/components/ListaRecursos";
import TareasAvisos from "@/components/TareasAvisos";
import Spinner from "@/components/Spinner";

export default function Home() {
  const [recursos, setRecursos] = useState<{ id: string; data: any }[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.auth.getSession();
      if (data?.session) {
        setUserId(data.session.user.id);
      } else {
        const { data: signInData, error: signInError } = await supabase.auth.signInAnonymously();
        if (signInError) {
          setError("No se pudo autenticar en Supabase: " + signInError.message);
        } else {
          setUserId(signInData?.user?.id ?? null);
        }
      }
    })();
  }, []);

  useEffect(() => {
    if (!userId) return;
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const reload = async () => {
    setLoading(true);
    setError(null);
    let { data: recursosDB, error } = await supabase
      .from('recursos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) {
      setError('Error cargando recursos: ' + error.message);
      setRecursos([]);
    } else {
      setRecursos(
        (recursosDB || []).map((r: any) => ({
          id: r.id,
          data: {
            title: r.title,
            url: r.url,
            type: r.type,
            progress: r.progress,
            notes: r.notes ?? "",
          }
        }))
      );
    }
    setLoading(false);
  };

  const handleAdd = async (data: any) => {
    if (!userId) return;
    setError(null);
    const { error } = await supabase.from("recursos").insert([{
      ...data,
      notes: "",
      user_id: userId,
      created_at: new Date().toISOString(),
    }]);
    if (error) {
      setError('Error guardando recurso: ' + error.message);
    } else {
      await reload();
    }
  };

  const handleDelete = async (id: string) => {
    if (!userId) return;
    setError(null);
    const { error } = await supabase.from("recursos").delete().eq("id", id).eq("user_id", userId);
    if (error) {
      setError('Error eliminando recurso: ' + error.message);
    } else {
      await reload();
    }
  };

  const handleUpdateProgress = async (id: string, progress: string) => {
    if (!userId) return;
    setError(null);
    const { error } = await supabase.from("recursos").update({ progress }).eq("id", id).eq("user_id", userId);
    if (error) {
      setError('Error actualizando progreso: ' + error.message);
    } else {
      await reload();
    }
  };

  const handleUpdateNotes = async (id: string, notes: string) => {
    if (!userId) return;
    setError(null);
    const { error } = await supabase.from("recursos").update({ notes }).eq("id", id).eq("user_id", userId);
    if (error) {
      setError('Error guardando notas: ' + error.message);
    } else {
      await reload();
    }
  };

  const [pestañaActiva, setPestañaActiva] = useState<'recursos' | 'tareas'>('recursos');

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto p-4 sm:p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-indigo-700 mb-1">Gestor de Recursos</h1>
          <p className="text-gray-600">Guarda y organiza los recursos de tu empresa y tu progreso.</p>
        </header>

        {/* Pestañas */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setPestañaActiva('recursos')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                pestañaActiva === 'recursos'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Recursos
            </button>
            <button
              onClick={() => setPestañaActiva('tareas')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                pestañaActiva === 'tareas'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Tareas y Avisos
            </button>
          </nav>
        </div>

        {error && <div className="mb-4 p-4 rounded-lg bg-red-100 text-red-800 font-medium border border-red-300">{error}</div>}

        {/* Contenido de pestañas */}
        {pestañaActiva === 'recursos' ? (
          <>
            <Formulario onAdd={handleAdd} loading={loading} />
            <section className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Mis Recursos</h2>
              {loading ? <Spinner /> : (
                <ListaRecursos
                  recursos={recursos}
                  onDelete={handleDelete}
                  onUpdateProgress={handleUpdateProgress}
                  onUpdateNotes={handleUpdateNotes}
                />
              )}
            </section>
          </>
        ) : (
          <TareasAvisos userId={userId} recursos={recursos} />
        )}
      </div>
    </div>
  );
}
