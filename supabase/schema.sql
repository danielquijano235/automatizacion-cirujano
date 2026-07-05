-- Tabla que recibe los correos ya clasificados por el workflow de n8n.
create table if not exists emails_clasificados (
  id uuid primary key default gen_random_uuid(),
  gmail_message_id text unique not null,
  remitente text not null,
  asunto text,
  cuerpo text,
  resumen text,
  categoria text not null check (categoria in (
    'Solicitud de cita',
    'Consulta de paciente',
    'Resultados/exámenes',
    'Urgencia',
    'Facturación/pagos',
    'Spam/otros'
  )),
  urgente boolean not null default false,
  fecha_recibido timestamptz not null,
  fecha_procesado timestamptz not null default now()
);

create index if not exists emails_clasificados_categoria_idx on emails_clasificados (categoria);
create index if not exists emails_clasificados_fecha_recibido_idx on emails_clasificados (fecha_recibido desc);

alter table emails_clasificados enable row level security;

-- El dashboard (anon key) solo puede leer.
create policy "Lectura publica de correos clasificados"
  on emails_clasificados
  for select
  to anon
  using (true);

-- n8n inserta usando la service_role key, que ignora RLS por defecto,
-- pero se deja la policy explícita por claridad.
create policy "Insercion desde n8n (service role)"
  on emails_clasificados
  for insert
  to service_role
  with check (true);

-- Migración manual para instancias ya existentes (el create table de arriba
-- no altera una tabla que ya fue creada sin la columna `cuerpo`).
-- Ejecutar en el SQL editor de Supabase:
alter table emails_clasificados add column if not exists cuerpo text;

-- Constraint defensivo opcional: aplicar SOLO después de confirmar en
-- producción que el fix del workflow de n8n (nodo "Obtener correo completo")
-- ya inserta remitente no vacío en filas nuevas.
-- alter table emails_clasificados add constraint emails_clasificados_remitente_not_empty check (remitente <> '');
