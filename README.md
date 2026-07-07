# FindADoctor.ca MVP

Local MVP for the Ontario family-doctor availability directory.

The app currently runs on fake in-memory data and keeps external systems behind adapters:

- Supabase schema/RLS is in `supabase/schema.sql`
- Bland calling is stubbed in `adapters/callProvider.ts`
- Calling uses `named_full` and `named_soft` script arms and logs `provider_call_id` plus `script_arm`
- Classification checks whole phrases first, then falls back to the LLM adapter for ambiguous transcripts
- Maps use MapLibre GL JS with OpenFreeMap tiles
- PostHog analytics logs locally until a key is configured
- The cron route exists at `/api/cron/call-clinics`, but no `vercel.json` schedule is installed yet
- Admin call audit is available at `/admin/calls` when `ADMIN_USERNAME` and `ADMIN_PASSWORD` are configured

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Logic covered

- Search by distance, status, language, and female doctor filter
- Mobile list/map toggle
- Clinic detail with call tracking, directions, hours, doctors, freshness, accuracy score
- User update submission with IP throttling and majority-of-last-10 status recalculation
- Bland webhook surface keyed by provider call id with transcript classification
- Stale clinic selection with 72-hour freshness, 24-hour retry spacing, and weekly retry after 3 no-answers
