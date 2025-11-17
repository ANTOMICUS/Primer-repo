import TarjetaRecurso from "./TarjetaRecurso";

interface Props {
  recursos: { id: string; data: any }[];
  onUpdateProgress: (id: string, progress: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
  modoPapelera?: boolean;
  onRestore?: (id: string) => void;
}

export default function ListaRecursos({
  recursos,
  onUpdateProgress,
  onUpdateNotes,
  onDelete,
  modoPapelera,
  onRestore,
}: Props) {
  if (!recursos.length)
    return (
      <div className="text-center py-8 bg-white rounded-lg shadow-md">
        <h3 className="text-sm font-medium text-gray-900">No hay recursos</h3>
        <p className="mt-1 text-sm text-gray-500">
          {modoPapelera
            ? "No hay recursos en la papelera."
            : "Añade tu primer recurso usando el formulario de arriba."}
        </p>
      </div>
    );
  return (
    <div className="space-y-4">
      {recursos.map((recurso) => (
        <TarjetaRecurso
          key={recurso.id}
          recurso={recurso}
          onUpdateProgress={onUpdateProgress}
          onUpdateNotes={onUpdateNotes}
          onDelete={onDelete}
          modoPapelera={modoPapelera}
          onRestore={onRestore}
        />
      ))}
    </div>
  );
}
