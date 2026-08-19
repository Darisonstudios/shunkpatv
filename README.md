# Shunkpa TV Website

Shunkpa TV is a static React (CDN) front end with Vercel serverless API routes. The dashboard UI is unchanged, but production portfolio, booking, and media data now lives in **Supabase** rather than browser storage.

## Production architecture

```
Admin browser -> authenticated /api routes on Vercel -> Supabase Storage + Supabase Postgres
Public browser -> /api/portfolio -> Supabase Postgres
```

- Supabase Storage bucket: `shunkpa-media` (public read-only media URLs)
- Supabase Postgres tables: `portfolio`, `bookings`, `media`
- The browser never receives a database URL, Supabase service-role key, or admin password.
- Image uploads are authenticated, validated (JPEG/PNG/WebP/GIF, maximum 4 MB), sent to `/api/upload`, placed in Supabase Storage, and registered in `media` before the project save can succeed.
- There is **no localStorage, sessionStorage, `window.storage`, base64 image storage, UploadThing, or client-side database persistence**.

## First deployment / migration

1. Create a Supabase project.
2. Run `supabase/migrations/202608190001_shunkpa_tv.sql` in the Supabase SQL Editor. It only creates missing tables/indexes/bucket and is non-destructive.
   - CLI alternative: `supabase db push` after linking the project.
3. In Vercel, import this repository and set the environment variables below for **Production**, **Preview**, and **Development** as appropriate.
4. Deploy. Vercel detects the `api/` serverless functions automatically.

## Environment variables

| Variable | Service | Production | Preview | Browser-safe? | Configure in |
|---|---|---:|---:|---:|---|
| `SUPABASE_URL` | Supabase | Required | Required for a working preview | Yes, but not used by this browser app | Vercel / `.env.local` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | Required | Required for a working preview | **No** | Vercel / `.env.local` only |
| `ADMIN_USERNAME` | Dashboard auth | Optional (defaults to `admin`) | Optional | No | Vercel / `.env.local` |
| `ADMIN_PASSWORD` | Dashboard auth | Required | Required | **No** | Vercel / `.env.local` only |
| `ADMIN_SESSION_SECRET` | Dashboard auth | Required | Required | **No** | Vercel / `.env.local` only |

Generate `ADMIN_SESSION_SECRET` with `openssl rand -base64 48`. Use a long, unique `ADMIN_PASSWORD`; do not reuse the old demo password.

### Obsolete variables / services

`DATABASE_URL`, `DIRECT_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `UPLOADTHING_TOKEN`, `UPLOADTHING_APP_ID`, `UPLOADTHING_SECRET`, `UPLOADTHING_APP_URL`, `BLOB_READ_WRITE_TOKEN`, and `UPLOADING_TOKEN` are not used by this implementation and should not be configured for it. UploadThing and Prisma were incomplete scaffolding and are intentionally not used.

## Local development

```bash
npm install
cp .env.example .env.local
# Fill .env.local with server-only values; never commit it.
npx vercel dev
```

Use the URL printed by Vercel. A normal static file server cannot run `/api` routes.

## Test checklist

1. Log in through the gear icon with the configured admin credentials.
2. Add a project, select a supported image under 4 MB, and save it. The UI only reports success after upload and database insert succeed.
3. Reload the dashboard: the project remains.
4. Open the deployment in an incognito browser or phone: published projects appear from the shared database.
5. Edit/publish/delete a project or change a booking status on one device, then refresh on another device to verify the shared result.

## Security notes

The former client-side demo password (`Shunkpa2026`) was exposed in the previous source. Treat it as compromised: replace it with a new `ADMIN_PASSWORD` in Vercel. No secret values are committed in this repository.
