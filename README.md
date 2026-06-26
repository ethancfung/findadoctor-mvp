# FindADoctor.ca MVP

Local MVP for the Ontario family-doctor availability directory.

The app currently runs on fake in-memory data and keeps external systems behind adapters:

- Supabase schema/RLS is in `supabase/schema.sql`
- Bland calling is stubbed in `adapters/callProvider.ts`
- Calling uses `named` and `control` script arms and logs `script_arm` for the answered-and-classified rate test
- OpenAI transcript classification is stubbed in `adapters/classifier.ts` with keyword fallback active
- Maps use MapLibre GL JS with OpenFreeMap tiles
- PostHog analytics logs locally until a key is configured
- The cron route exists at `/api/cron/call-clinics`, but no `vercel.json` schedule is installed yet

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
- Bland webhook surface with transcript classification
- Stale clinic selection and call queueing stub
