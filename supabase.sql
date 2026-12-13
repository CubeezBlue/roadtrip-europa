-- Pegá esto en Supabase → SQL Editor → New query → Run.
-- Crea una tabla con una fila por usuario donde se guarda todo el viaje.

create table if not exists public.trips (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.trips enable row level security;

-- Cada usuario solo puede ver y modificar su propio viaje.
create policy "leer mi viaje" on public.trips for select using (auth.uid() = user_id);
create policy "crear mi viaje" on public.trips for insert with check (auth.uid() = user_id);
create policy "editar mi viaje" on public.trips for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
