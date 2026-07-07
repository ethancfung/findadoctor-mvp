# Deployment

This app is ready to deploy to Vercel with Supabase as the database. The call cron is intentionally not registered yet.

## Supabase

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/migrations/20260624000000_initial_findadoctor.sql`.
3. For fake test data, run `supabase/seed.sql`.
4. Copy these values from the Supabase dashboard:
   - Project URL
   - anon public key
   - service role key

The schema enables RLS. Public users can read clinics/doctors only. User reports, clinic status changes, call logs, and counters are written through the server with the Supabase service role key.

## Vercel

1. Push this folder to a GitHub repo.
2. Import the repo in Vercel as a Next.js project.
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `CALL_STALENESS_HOURS` set to `72`
   - `NEXT_PUBLIC_POSTHOG_KEY`
   - `NEXT_PUBLIC_URL`
4. Leave these blank until the integrations are ready:
   - `BLAND_AI_API_KEY`
   - `OPENAI_API_KEY`
5. Deploy.

Do not add `vercel.json` cron entries until the Bland API is ready and the calling script A/B test has been confirmed.

The admin call audit is at `/admin/calls`. It is protected by browser basic auth using `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

Maps use MapLibre GL JS with OpenFreeMap tiles, so no Mapbox token is needed for the MVP.

Useful CLI equivalents:

```bash
npm i -g vercel@latest
vercel
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add ADMIN_USERNAME production
vercel env add ADMIN_PASSWORD production
vercel env add CALL_STALENESS_HOURS production
vercel --prod
```

Vercel supports encrypted project environment variables, and the Vercel CLI can deploy from the project root. Supabase manages schema changes through migrations and seed files.
