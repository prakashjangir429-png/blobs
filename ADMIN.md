# Lead administration

All enquiry forms submit to `POST /api/leads`. MongoDB stores the contact fields, enquiry type, source pathname, page title, creation time, status, and internal notes in the `digitonix.leads` collection. The client confirms success only after MongoDB accepts the submission. Career enquiries and newsletter submissions are also supported.

## Local setup

1. Set `MONGODB_URI` and `MONGODB_DB` in `.env.local` (see `.env.example`). Keep database credentials out of `NEXT_PUBLIC_*` variables and source control.
2. Run `node scripts/configure-admin.cjs admin@example.com`. This generates a random password, stores its scrypt hash in `.env.local`, and writes the login details to `ADMIN-ACCESS.local.txt`. Both files are ignored by Git.
3. Run `npm run dev` and open `/admin`. Unauthenticated visitors are redirected to `/admin/login`.

Use the generated access file to sign in. There is no public registration or default password. Run the configuration command again to rotate access, then restart Next.js. Rotation invalidates existing sessions. Store the generated credentials in your password manager.

The first verified sign-in provisions the configured administrator in MongoDB's `admins` collection with an email, password hash, role, and active flag. Only server-configured credentials can provision this account. Sessions require an active administrator record; setting `active` to `false` revokes its access. Rotating the environment credentials synchronizes the stored hash on the next verified sign-in.

## Admin capabilities

The protected workspace has two pages, accessible from the sidebar and navigation tabs:

- `/admin`: a greeting, lead totals, enquiries awaiting a response, today's submissions, qualified leads, seven days of activity, pipeline stages, recent leads, and top source pages. Daily boundaries and greetings use India Standard Time.
- `/admin/leads`: the full searchable lead listing, status/type/source filters, detail editing, and pagination. Choose 10, 20, or 50 rows per page. Dashboard cards link to the relevant filtered listing.

- Search contacts, messages, companies, services, and source routes.
- Filter by status, enquiry type, or exact page route; paginate through results.
- View the full submitted details and message.
- Move leads through new, contacted, qualified, and closed states.
- Save internal follow-up notes and sign out.

The public navigation and footer are hidden on admin routes. Admin pages are excluded from indexing. Authentication is enforced by both the page and every admin data endpoint.

## API

| Route | Method | Access | Purpose |
| --- | --- | --- | --- |
| `/api/leads` | POST | Public | Validate and persist an enquiry, career enquiry, or newsletter subscription |
| `/api/admin/login` | POST | Public, rate limited | Sign in with the configured email and password |
| `/api/admin/logout` | POST | Session | Revoke the current session and clear its cookie |
| `/api/admin/overview` | GET | Admin | Dashboard statistics, daily activity, top sources, and recent leads |
| `/api/admin/leads` | GET | Admin | Search, filters, counts, routes, and pagination |
| `/api/admin/leads/:id` | PATCH | Admin | Update status and internal notes |

`GET /api/admin/leads` accepts `q`, `status`, `kind`, `source`, `page`, and `pageSize`. Page size defaults to 20 and accepts 10, 20, or 50. `PATCH` accepts `{ "status": "contacted", "notes": "Follow up tomorrow" }`.

## Deployment

Set `MONGODB_URI`, `MONGODB_DB`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH` in the host's environment. Set `APP_URL` to the exact public origin (for example `https://www.digitonix.in`), especially behind a reverse proxy. Redeploy after environment changes. Use HTTPS; production session cookies are Secure, HttpOnly, and SameSite=Lax. Sessions expire after eight hours and can be revoked immediately on logout. MongoDB must permit the deployment host's network access.

The database user needs read/write and index creation access for `leads`, `admins`, `admin_sessions`, and `rate_limits`. TTL indexes clean up expired sessions and rate-limit buckets. Rate limits use a database-backed per-email bucket and a per-IP bucket; configure the hosting proxy to overwrite `X-Forwarded-For` with the real client address.

Existing `/api` blog integrations are independent of this lead database and remain configured through the existing blog service.

## Verification

Run the development server, then:

```sh
node --env-file=.env.local scripts/test-leads.cjs http://localhost:3002
```

Replace the port with the one printed by Next.js. This script uses the local generated access file, creates three temporary test leads, checks persistence and access controls, and removes its records afterward. Never run it against production without explicitly choosing the production URL and credentials.
