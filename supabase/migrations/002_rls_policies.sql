alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.complaint_updates enable row level security;
alter table public.resolution_photos enable row level security;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_department()
returns text
language sql
stable
security definer set search_path = public
as $$
  select department from public.profiles where id = auth.uid();
$$;

create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "Users can update own name"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = public.current_user_role()
    and department is not distinct from public.current_user_department()
  );

create policy "Authenticated users can read complaints"
  on public.complaints for select
  to authenticated
  using (true);

create policy "Citizens can insert own complaints"
  on public.complaints for insert
  to authenticated
  with check (
    citizen_id = auth.uid()
    and status = 'Reported'
  );

create policy "Department officials can update assigned department complaints"
  on public.complaints for update
  to authenticated
  using (
    public.current_user_role() = 'official'
    and department = public.current_user_department()
  )
  with check (
    public.current_user_role() = 'official'
    and department = public.current_user_department()
  );

create policy "Authenticated users can read complaint updates"
  on public.complaint_updates for select
  to authenticated
  using (true);

create policy "Department officials can insert complaint updates"
  on public.complaint_updates for insert
  to authenticated
  with check (
    public.current_user_role() = 'official'
    and updated_by = auth.uid()
    and exists (
      select 1 from public.complaints c
      where c.id = complaint_id
        and c.department = public.current_user_department()
    )
  );

create policy "Authenticated users can read resolution photos"
  on public.resolution_photos for select
  to authenticated
  using (true);

create policy "Department officials can insert resolution photos"
  on public.resolution_photos for insert
  to authenticated
  with check (
    public.current_user_role() = 'official'
    and uploaded_by = auth.uid()
    and exists (
      select 1 from public.complaints c
      where c.id = complaint_id
        and c.department = public.current_user_department()
    )
  );

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.complaints to authenticated;
grant select, insert on public.complaint_updates to authenticated;
grant select, insert on public.resolution_photos to authenticated;
grant usage, select on sequence public.complaint_seq to authenticated;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Authenticated users can view profiles"
  on public.profiles for select
  to authenticated
  using (true);