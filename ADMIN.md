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

## Content editor and location pages

Open `/admin/content` to edit Services, Technologies, Hire Us, and Location Pages. Each JSON section is exposed as structured form fields, including nested lists, SEO, hero content, images, FAQs, and consultation content. Save publishes the complete document to MongoDB with revision checks to prevent overwriting another editor's changes. Defaults live in `data/*.json`.

For location pages, select **Location Pages**:

1. Add or edit a place in **Places**. Use `city`, `state`, or `country` as its type and a unique URL-safe slug.
2. In **Pages**, duplicate an existing page to retain its full section structure. Duplicates start disabled and hidden from footer links.
3. Set the page slug (for example `web-design-in-jaipur`), title, topic, category (`services` or `technologies`), and matching place slug.
4. Edit SEO, hero, local focus, introduction, capability/industry/engagement sections, delivery process, FAQs, consultation, and related page slugs. The local focus content should explain the specific city, state, or country audience.
5. Enable the page and optionally **Show in footer**, then save. The URL is `/<slug>`; grouped city/state/country links appear above the footer. Remove references to a page from related slug lists before deleting it.

The initial set covers Web Design, Web Development, React.js Development, and Next.js Development for Jaipur, Rajasthan, and India. All location section containers use Tailwind `max-w-7xl`. Add more places and pages through the same editor. No code change is needed for a new page.

Images upload to MongoDB GridFS (`images.files` and `images.chunks`) through authenticated `/api/admin/media`. Supported formats are PNG, JPEG, WebP, and GIF, up to 5 MB. Uploaded image URLs can be reused across sections; referenced images cannot be deleted. The database role also needs read/write and index creation access to `page_content` and the GridFS collections.

Public pages use a shared consultation popup after 50% of the scrollable distance, once per route during the current visit. Submissions retain the page route for admin lead attribution. Hiring pages and location pages place the enquiry section immediately after the hero.

Latest blogs appear in a shared horizontal slider on public pages. Only published posts are requested from the existing blog service; an empty state appears if there are no published posts. The blog service is separate from the MongoDB content editor.

Lead management supports Apply/Reset filtering, `sort` (`latest`, `oldest`, `name`), and `range` (`all`, `24h`, `7`, `30`) in addition to the query parameters above. Date ranges affect both statistics and the listing.

Location pages also include editable **Services Offer** (8 service cards), **Developer Hiring** (16 roles and hiring steps), and **Industry Solutions** (12 cards). Each section supports enable/disable, its own content, card links, and image uploads. New section defaults are applied to older saved location documents without replacing existing edits; saving stores them in MongoDB.

Desktop navbar dropdowns use dark multi-column panels with highlighted text headings. Services retain their mapped links in four groups; technologies, hiring, and portfolio use their respective categories. Mobile navigation keeps category selection and accessible text links.

## Mobile navigation

The mobile navbar opens a full-screen native dialog with dark styling and three screen levels: main menu, existing categories, and subitem links. Framer Motion handles entrance/exit and forward/back transitions. Three.js is imported only when the menu opens to render a low-power decorative background; reduced-motion users receive the CSS background without WebGL. Rendering stops while the document is hidden, and GPU resources are disposed on close. The dialog traps focus, locks page scrolling, restores focus on close, and closes when switching to desktop width.

The latest-blog endpoint requests published articles only and bypasses caching so publication changes are available on the next fetch. A successful empty response displays a publication empty state; failures offer retry. Images support string URLs and arrays, with a local fallback. During verification, the upstream blog API contained eight drafts and zero published posts; those drafts remain unpublished.

The mobile menu includes a direct-call link to +91 9887120429. Public pages share a fixed WhatsApp button using the same number, with a dismissible prompt and a prefilled message based on the current pathname. Client-side navigation updates the topic and page URL. Messages are only sent by visitors in WhatsApp; the website does not send messages automatically. The widget sits above the scroll-to-top button and is excluded from admin pages.

## Expanded location-page design

City, state, and country pages use the expanded service landing-page template. The website navbar, mobile navigation, footer, latest-blog integration, and WhatsApp widget are shared and remain independent of the location template. Every section container uses max-w-7xl.

The Location Pages editor now includes Hero Details, Page Navigation, Highlights, Project Scope (accordion modules and deliverables), Outcomes, Audience, Technology Stack, Featured Work, Engagement Models (cards and comparison rows), Quality, Support, and Closing CTA. These sit alongside the existing hero, consultation, local focus, introduction, service cards, hiring roles, industry solutions, custom sections, process, FAQs, and related pages. New section defaults are merged into older location documents without replacing their saved fields. Save stores the expanded document in MongoDB.

Use Jump to section to open the relevant form panel; Preview page opens the public URL in another tab. Expand all and Collapse all control the section panels. Images remain editable through the existing authenticated uploader. Toggle Enabled on individual sections to control visibility. Page Navigation links should point to enabled section IDs: location-overview, location-highlights, location-scope, location-outcomes, location-work, location-engagement, location-faqs.

The design references were the WsCube Tech homepage and Jaipur course page; the copy and delivery content are written for Digitonix services. The template uses existing portfolio destinations and avoids adding course claims, ratings, testimonials, or local-office claims.

## JSON-driven portfolio

The portfolio listing and every project detail page share data/portfolio.json as their default source. Saved changes are stored in the MongoDB page_content document with key portfolio. The previous six listing projects and three detail projects are merged into seven unique project URLs, preserving the legacy shopwave-ecommerce URL and fixing the missing listing detail destinations.

In Admin → Content Editor → Portfolio, edit Listing, Categories, and Projects. Project fields include visibility, menu visibility, featured status, cover image and alt text, overview, challenge, solution, tags, services, delivery steps, gallery images and captions, results, optional testimonial, consultation sidebar text, SEO, and related project slugs. Use the section shortcuts and Preview page controls to review a project. The existing uploader supports cover and gallery images.

Duplicate a project to retain its full section structure; duplicates start disabled and hidden from navigation. Set a unique slug, choose an existing category ID, update its content, and enable it when ready. Related slugs must reference existing projects. To remove a project, first remove references to it from other projects. Disabled projects are omitted from the public listing and content endpoint, and their detail routes return not-found. Navbar projects and categories use the same saved document.

The sidebar consultation form posts to the existing lead API with the project context, current route, and page title. Admin lead management receives these enquiries through the same system as other public forms. On desktop the sidebar sticks below the navbar; mobile visitors can jump to the form from the hero. Gallery images open in a keyboard-accessible dialog.

Packages are managed under Content → Packages. The six initial packages include SEO (starting at ₹4,999), website development (₹5,999), SEO + website (₹8,999), CRM development, ecommerce development, and website care. The latter three use priceOnRequest until a starting price is set. Edit the title, images, menu inclusions, scope, process, FAQs, consultation copy and SEO in the structured editor. Duplicate a package to create another, choose a unique slug, then enable it and showInMenu when ready. Prices use starting amounts without an assumed billing period. Package data is backed by data/packages.json with saved admin changes in MongoDB.
