create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'citizen' check (role in ('citizen', 'official')),
  department text check (
    department is null or department in (
      'Municipal Corporation (Sanitation Wing)',
      'Municipal Corporation / PWD (Roads & Electrical Wing)',
      'Water Supply & Sewerage Board',
      'Electricity Distribution Company (Discom)',
      'Municipal Corporation (General Grievance Cell)'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint official_requires_department check (
    (role = 'citizen' and department is null) or
    (role = 'official' and department is not null)
  )
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, department)
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    'citizen',
    null
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create sequence if not exists public.complaint_seq start 100001;

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  complaint_number text not null unique default ('CAF-' || lpad(nextval('public.complaint_seq')::text, 8, '0')),
  citizen_id uuid not null references public.profiles(id) on delete restrict,
  assigned_to uuid references public.profiles(id) on delete set null,
  image_url text not null,
  category text not null check (
    category in (
      'Garbage & Waste Management',
      'Roads & Public Infrastructure',
      'Water Supply & Drainage',
      'Electricity',
      'Other'
    )
  ),
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high')),
  department text not null check (
    department in (
      'Municipal Corporation (Sanitation Wing)',
      'Municipal Corporation / PWD (Roads & Electrical Wing)',
      'Water Supply & Sewerage Board',
      'Electricity Distribution Company (Discom)',
      'Municipal Corporation (General Grievance Cell)'
    )
  ),
  description text not null check (char_length(trim(description)) > 0),
  latitude double precision check (latitude is null or (latitude between -90 and 90)),
  longitude double precision check (longitude is null or (longitude between -180 and 180)),
  location text not null default '',
  location_source text not null default 'manual' check (location_source in ('gps', 'manual')),
  ai_confidence double precision not null default 0 check (ai_confidence between 0 and 1),
  ai_fallback_used boolean not null default false,
  status text not null default 'Reported' check (status in ('Reported', 'In Progress', 'Resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint location_present check (
    (latitude is not null and longitude is not null) or char_length(trim(location)) > 0
  )
);

create index idx_complaints_citizen_id on public.complaints(citizen_id);
create index idx_complaints_department on public.complaints(department);
create index idx_complaints_status on public.complaints(status);
create index idx_complaints_created_at on public.complaints(created_at desc);

create table public.complaint_updates (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  updated_by uuid not null references public.profiles(id) on delete restrict,
  old_status text not null check (old_status in ('Reported', 'In Progress', 'Resolved')),
  new_status text not null check (new_status in ('Reported', 'In Progress', 'Resolved')),
  remarks text not null default '',
  created_at timestamptz not null default now()
);

create index idx_complaint_updates_complaint_id on public.complaint_updates(complaint_id);

create table public.resolution_photos (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete restrict,
  image_url text not null,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index idx_resolution_photos_complaint_id on public.resolution_photos(complaint_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_complaints_updated_at
  before update on public.complaints
  for each row execute function public.set_updated_at();