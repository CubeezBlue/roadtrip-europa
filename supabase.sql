-- Pegá esto en Supabase → SQL Editor → New query → Run.
-- Crea una tabla con una fila por usuario donde se guarda todo el viaje.

create table if not exists public.trips (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.trips enable row level security;

-- Los usuarios logueados necesitan permiso sobre la tabla (las políticas de abajo limitan a su propia fila).
grant select, insert, update on table public.trips to authenticated;

-- Cada usuario solo puede ver y modificar su propio viaje.
create policy "leer mi viaje" on public.trips for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mi viaje" on public.trips for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "editar mi viaje" on public.trips for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
