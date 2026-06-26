create or replace function submit_user_report(
  p_clinic_id uuid,
  p_doctor_id uuid,
  p_reported_status text,
  p_notes text,
  p_reporter_ip text
) returns table (
  id uuid,
  name text,
  address text,
  city text,
  postal_code text,
  lat float,
  lng float,
  phone text,
  languages text[],
  accepting_status text,
  status_updated_at timestamptz,
  status_source text,
  hours jsonb,
  page_views integer,
  call_clicks integer,
  created_at timestamptz,
  report_id uuid
) language plpgsql security definer set search_path = public as $$
declare
  v_report_id uuid := gen_random_uuid();
  v_was_accepted boolean := p_reported_status in ('accepting', 'waitlist');
  v_new_status text;
begin
  if p_reported_status not in ('accepting', 'waitlist', 'not_accepting') then
    raise exception 'Invalid reported status';
  end if;

  if (
    select count(*)
    from user_reports
    where reporter_ip = p_reporter_ip
      and reported_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'Too many updates from this connection. Try again later.';
  end if;

  insert into user_reports (
    id, clinic_id, doctor_id, was_accepted, reported_status, reported_at, notes, reporter_ip
  ) values (
    v_report_id, p_clinic_id, p_doctor_id, v_was_accepted, p_reported_status, now(), p_notes, p_reporter_ip
  );

  with recent_reports as (
    select reported_status
    from user_reports
    where clinic_id = p_clinic_id
    order by reported_at desc
    limit 10
  ),
  ranked as (
    select reported_status, count(*) as total
    from recent_reports
    group by reported_status
    order by total desc,
      case reported_status
        when 'accepting' then 1
        when 'waitlist' then 2
        else 3
      end
    limit 1
  )
  select reported_status into v_new_status from ranked;

  update clinics
  set accepting_status = v_new_status,
      status_source = 'user_report',
      status_updated_at = now()
  where clinics.id = p_clinic_id;

  return query
  select
    c.id, c.name, c.address, c.city, c.postal_code, c.lat, c.lng, c.phone, c.languages,
    c.accepting_status, c.status_updated_at, c.status_source, c.hours, c.page_views,
    c.call_clicks, c.created_at, v_report_id
  from clinics c
  where c.id = p_clinic_id;
end;
$$;

create or replace function track_clinic_event(
  p_clinic_id uuid,
  p_event text
) returns table (
  id uuid,
  name text,
  address text,
  city text,
  postal_code text,
  lat float,
  lng float,
  phone text,
  languages text[],
  accepting_status text,
  status_updated_at timestamptz,
  status_source text,
  hours jsonb,
  page_views integer,
  call_clicks integer,
  created_at timestamptz
) language plpgsql security definer set search_path = public as $$
begin
  if p_event = 'page_view' then
    update clinics set page_views = coalesce(clinics.page_views, 0) + 1 where clinics.id = p_clinic_id;
  elsif p_event = 'call_click' then
    update clinics set call_clicks = coalesce(clinics.call_clicks, 0) + 1 where clinics.id = p_clinic_id;
  else
    raise exception 'Invalid event';
  end if;

  return query
  select
    c.id, c.name, c.address, c.city, c.postal_code, c.lat, c.lng, c.phone, c.languages,
    c.accepting_status, c.status_updated_at, c.status_source, c.hours, c.page_views,
    c.call_clicks, c.created_at
  from clinics c
  where c.id = p_clinic_id;
end;
$$;

create or replace function get_clinic_accuracy_summary(
  p_clinic_id uuid
) returns table (
  accuracy_score integer,
  total_reports integer,
  last_ai_call_at timestamptz
) language sql security definer set search_path = public as $$
  with latest_call as (
    select classified_status, called_at
    from call_logs
    where clinic_id = p_clinic_id
      and classified_status is not null
    order by called_at desc
    limit 1
  ),
  report_counts as (
    select
      count(*)::integer as total,
      count(*) filter (
        where (
          was_accepted is true
          and (select classified_status from latest_call) in ('accepting', 'waitlist')
        )
        or (
          was_accepted is false
          and (select classified_status from latest_call) = 'not_accepting'
        )
      )::integer as agreeing
    from user_reports
    where clinic_id = p_clinic_id
  )
  select
    case
      when (select total from report_counts) = 0 then null
      when (select classified_status from latest_call) is null then null
      when (select classified_status from latest_call) = 'no_answer' then null
      else round(((select agreeing from report_counts)::numeric / (select total from report_counts)) * 100)::integer
    end as accuracy_score,
    coalesce((select total from report_counts), 0) as total_reports,
    (select called_at from latest_call) as last_ai_call_at;
$$;

grant execute on function submit_user_report(uuid, uuid, text, text, text) to anon;
grant execute on function track_clinic_event(uuid, text) to anon;
grant execute on function get_clinic_accuracy_summary(uuid) to anon;
