-- Script SQL para crear la tabla de tareas en Supabase
-- Ejecuta este script en el SQL Editor de Supabase

create table if not exists tareas (
    id uuid primary key default gen_random_uuid(),
    titulo text not null,
    descripcion text,
    fecha_vencimiento timestamp with time zone,
    fecha_recordatorio timestamp with time zone,
    completada boolean not null default false,
    recurso_id uuid references recursos(id) on delete set null,
    user_id uuid not null references auth.users(id) on delete cascade,
    created_at timestamp with time zone default now()
);

-- Habilitar Row Level Security
alter table tareas enable row level security;

-- Políticas de seguridad: usuarios solo pueden ver/modificar sus propias tareas
create policy "Usuarios pueden ver sus tareas" on tareas
  for select using (auth.uid() = user_id);

create policy "Usuarios pueden insertar tareas" on tareas
  for insert with check (auth.uid() = user_id);

create policy "Usuarios pueden modificar sus tareas" on tareas
  for update using (auth.uid() = user_id);

create policy "Usuarios pueden borrar sus tareas" on tareas
  for delete using (auth.uid() = user_id);

-- Índices para mejorar el rendimiento
create index if not exists idx_tareas_user_id on tareas(user_id);
create index if not exists idx_tareas_recurso_id on tareas(recurso_id);
create index if not exists idx_tareas_completada on tareas(completada);
create index if not exists idx_tareas_fecha_vencimiento on tareas(fecha_vencimiento);


