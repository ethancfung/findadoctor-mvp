insert into clinics (
  id, name, address, city, postal_code, lat, lng, phone, languages,
  accepting_status, status_updated_at, status_source, hours, page_views, call_clicks
) values
(
  '11111111-1111-4111-8111-111111111111',
  'Yonge Sheppard Family Practice',
  '4841 Yonge St',
  'North York',
  'M2N 5X2',
  43.7626,
  -79.4111,
  '+14165550112',
  array['English', 'Farsi', 'Korean'],
  'accepting',
  '2026-06-22T14:30:00Z',
  'ai_call',
  '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"19:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":{"open":"10:00","close":"14:00"},"sun":null}'::jsonb,
  124,
  18
),
(
  '22222222-2222-4222-8222-222222222222',
  'Bayview Wellness Medical Centre',
  '2901 Bayview Ave',
  'North York',
  'M2K 1E6',
  43.7699,
  -79.3853,
  '+14165550146',
  array['English', 'Mandarin', 'Cantonese'],
  'waitlist',
  '2026-06-20T16:10:00Z',
  'user_report',
  '{"mon":{"open":"08:30","close":"16:30"},"tue":{"open":"08:30","close":"16:30"},"wed":{"open":"08:30","close":"16:30"},"thu":{"open":"10:00","close":"18:00"},"fri":{"open":"08:30","close":"15:00"},"sat":null,"sun":null}'::jsonb,
  98,
  12
),
(
  '33333333-3333-4333-8333-333333333333',
  'Don Mills Family Health Clinic',
  '939 Lawrence Ave E',
  'North York',
  'M3C 1P8',
  43.7365,
  -79.3453,
  '+14165550178',
  array['English', 'Arabic', 'Urdu'],
  'not_accepting',
  '2026-06-18T15:00:00Z',
  'ai_call',
  '{"mon":{"open":"09:00","close":"17:00"},"tue":{"open":"09:00","close":"17:00"},"wed":{"open":"09:00","close":"19:00"},"thu":{"open":"09:00","close":"17:00"},"fri":{"open":"09:00","close":"16:00"},"sat":{"open":"10:00","close":"14:00"},"sun":null}'::jsonb,
  77,
  4
),
(
  '44444444-4444-4444-8444-444444444444',
  'Finch Keele Medical Associates',
  '1275 Finch Ave W',
  'North York',
  'M3J 2G5',
  43.7656,
  -79.4881,
  '+14165550201',
  array['English', 'Spanish', 'Tagalog'],
  'accepting',
  '2026-06-23T13:45:00Z',
  'self_reported',
  '{"mon":{"open":"08:30","close":"16:30"},"tue":{"open":"08:30","close":"16:30"},"wed":{"open":"08:30","close":"16:30"},"thu":{"open":"10:00","close":"18:00"},"fri":{"open":"08:30","close":"15:00"},"sat":null,"sun":null}'::jsonb,
  141,
  21
)
on conflict (id) do nothing;

insert into doctors (
  id, clinic_id, name, specialty, languages, accepting_new_patients, cpso_number
) values
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111', 'Dr. Mei Chen', 'Family Medicine', array['English', 'Mandarin'], true, '123456'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '11111111-1111-4111-8111-111111111111', 'Dr. Daniel Kim', 'Family Medicine', array['English', 'Korean'], true, '223456'),
('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-2222-4222-8222-222222222222', 'Dr. Alicia Wong', 'Family Medicine', array['English', 'Cantonese'], false, '323456'),
('dddddddd-dddd-4ddd-8ddd-dddddddddddd', '33333333-3333-4333-8333-333333333333', 'Dr. Samir Hassan', 'Family Medicine', array['English', 'Arabic'], false, '423456'),
('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', '44444444-4444-4444-8444-444444444444', 'Dr. Maria Reyes', 'Family Medicine', array['English', 'Tagalog', 'Spanish'], true, '523456')
on conflict (id) do nothing;

insert into call_logs (
  id, clinic_id, provider_call_id, called_at, outcome, raw_transcript, classified_status, voicemail, script_arm, ivr_encountered, recording_url
) values
('91111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'stub-call-1', '2026-06-22T14:30:00Z', 'answered_classified', 'Perfect, so you are taking new patients - thanks so much!', 'accepting', false, 'named_full', false, null),
('92222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'stub-call-2', '2026-06-20T16:10:00Z', 'answered_classified', 'Okay, so there is a waitlist - good to know, thank you!', 'waitlist', false, 'named_soft', false, null),
('93333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'stub-call-3', '2026-06-18T15:00:00Z', 'answered_classified', 'Got it, not taking new patients right now - thanks anyway!', 'not_accepting', false, 'named_full', false, null)
on conflict (id) do nothing;

insert into user_reports (
  id, clinic_id, doctor_id, was_accepted, reported_status, reported_at, notes, reporter_ip
) values
('81111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true, 'accepting', '2026-06-22T18:00:00Z', 'Booked intake for next week.', '127.0.0.1'),
('82222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', true, 'waitlist', '2026-06-21T11:00:00Z', 'Added to waitlist.', '127.0.0.2'),
('83333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', false, 'not_accepting', '2026-06-20T09:00:00Z', 'Reception said full.', '127.0.0.3')
on conflict (id) do nothing;
