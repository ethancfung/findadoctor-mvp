create extension if not exists postgis;

create table if not exists clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  city text,
  postal_code text,
  lat float,
  lng float,
  phone text,
  languages text[],
  accepting_status text check (accepting_status in ('accepting', 'waitlist', 'not_accepting')),
  status_updated_at timestamptz,
  status_source text check (status_source in ('ai_call', 'user_report', 'self_reported')),
  last_call_attempt_at timestamptz,
  consecutive_no_answers integer default 0,
  hours jsonb,
  page_views integer default 0,
  call_clicks integer default 0,
  created_at timestamptz default now()
);

create table if not exists doctors (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) on delete cascade,
  name text,
  specialty text,
  languages text[],
  accepting_new_patients boolean,
  cpso_number text,
  created_at timestamptz default now()
);

create table if not exists call_logs (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) on delete cascade,
  provider_call_id text unique,
  called_at timestamptz default now(),
  outcome text,
  raw_transcript text,
  classified_status text,
  voicemail boolean default false,
  script_arm text,
  ivr_encountered boolean default false,
  recording_url text
);

create table if not exists user_reports (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) on delete cascade,
  doctor_id uuid references doctors(id) on delete set null,
  was_accepted boolean,
  reported_status text check (reported_status in ('accepting', 'waitlist', 'not_accepting')),
  reported_at timestamptz default now(),
  notes text,
  reporter_ip text
);

alter table clinics add column if not exists location geography(point, 4326);

create or replace function set_location() returns trigger as $$
begin
  if new.lng is not null and new.lat is not null then
    new.location := st_setsrid(st_makepoint(new.lng, new.lat), 4326)::geography;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists clinics_location on clinics;
create trigger clinics_location
  before insert or update on clinics
  for each row execute function set_location();

create index if not exists clinics_location_idx on clinics using gist(location);

alter table clinics enable row level security;
alter table doctors enable row level security;
alter table call_logs enable row level security;
alter table user_reports enable row level security;

drop policy if exists "public read clinics" on clinics;
drop policy if exists "public read doctors" on doctors;
drop policy if exists "public insert reports" on user_reports;

create policy "public read clinics" on clinics for select using (true);
create policy "public read doctors" on doctors for select using (true);

grant select on clinics to anon;
grant select on doctors to anon;
grant select, update on clinics to service_role;
grant select, insert, update on call_logs to service_role;
grant select, insert on user_reports to service_role;
