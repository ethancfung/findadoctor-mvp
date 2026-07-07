drop policy if exists "public insert reports" on user_reports;

drop function if exists submit_user_report(uuid, uuid, text, text, text);

alter table clinics add column if not exists last_call_attempt_at timestamptz;
alter table clinics add column if not exists consecutive_no_answers integer default 0;
update clinics set consecutive_no_answers = 0 where consecutive_no_answers is null;
alter table clinics alter column consecutive_no_answers set default 0;

alter table call_logs add column if not exists provider_call_id text unique;
alter table call_logs add column if not exists ivr_encountered boolean default false;
alter table call_logs add column if not exists recording_url text;
update call_logs set ivr_encountered = false where ivr_encountered is null;
alter table call_logs alter column ivr_encountered set default false;

grant select, update on clinics to service_role;
grant select, insert, update on call_logs to service_role;
grant select, insert on user_reports to service_role;
