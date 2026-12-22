# Dekhao Apna Talent — Handover & Self-Hosting Guide

This document is the knowledge transfer (KT) for the **Dekhao Apna Talent**
platform (Mind Mantra Abacus). It explains what the system does, how it is
built, and exactly how to run it on your own server.

> **Read this first.** The other docs in the repo (`README.md`,
> `SETUP-SUPABASE.md`) were written earlier during development. Where they
> disagree with this file, **this file is correct** (e.g. the app is on
> Next.js 16 and uses `src/proxy.ts`, not Next 15 / `middleware.ts`).

---

## 1. What the system is

One Next.js application that serves three things:

| Area | URL | Who uses it |
| --- | --- | --- |
| **Public website** | `/`, `/about`, `/categories`, `/rules`, `/prizes`, `/gallery`, `/contact` | Parents, students, the public |
| **Admin panel** | `/admin/*` | The organisers (platform admins) |
| **Centre portal** | `/center/*` | Abacus centre owners who register their students |

Login for both panels is at `/login`.

### The event workflow

1. **Admin uploads centres** (Admin → Centres, bulk CSV/Excel upload).
2. **Admin sends each centre its login** (Admin → Credentials — copy, WhatsApp
   or download). Centre logins are *derived* from the centre record — see §5.
3. **Centre owner registers students** (Centre → Students), with a photo, in
   one or more categories (Dance, Song, Mental Math Olympiad, Other Talent, KBB).
4. **Centre owner pays offline and uploads a payment screenshot**
   (Centre → Payments). One screenshot can cover several students (batch payment).
5. **Admin reviews** the payment (Admin → Payments) and the student
   (Admin → Students) — approve, or reject with a reason the centre can see.
6. When a student is approved **and** paid **and** has a photo, their
   **chest card** (PDF with roll number + QR code) unlocks for download
   (Centre → Downloads / Admin → Downloads, single or bulk ZIP).

There is **no online payment gateway** — payments are verified manually by the admin.

Other features: public **enquiry form** (stored, visible in Admin → Enquiries),
admin **Reports**, a scrolling **notice bar** in the centre portal, and an
optional **AI voice assistant** on the public site (Sarvam AI, Bengali / Hindi / English).

---

## 2. Technology

| Layer | Technology |
| --- | --- |
| Framework | **Next.js 16.2** (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui (Radix), GSAP + Lenis animations, Swiper |
| Auth | **Auth.js / NextAuth v5** (Credentials provider, JWT cookie sessions) |
| Database | **Supabase** (managed PostgreSQL) |
| File storage | **Supabase Storage** (student photos, payment screenshots) |
| PDFs | `@react-pdf/renderer` + `qrcode` (chest cards), `jszip` (bulk download) |
| Spreadsheets | `xlsx` (centre bulk upload, exports) |
| Voice assistant | Sarvam AI (chat + text-to-speech) — optional |
| Runtime | **Node.js ≥ 20.9** (developed on Node 22 LTS) |

The app is a normal Node.js server (`next build` → `next start`). It does
**not** require Vercel; any Linux/Windows server that runs Node works.

---

## 3. Repository layout

```
src/
  app/
    (public)/        public website pages (home, about, gallery, …)
    (auth)/          /login, /register, /forgot-password
    admin/           admin panel pages
    center/          centre-owner portal pages
    api/             server API routes (see §6)
  components/        UI components (common/, forms/, dashboard/, admin/, ui/, voice/)
  constants/
    index.ts         event name/year, notice-bar text, misc constants
    media.ts         every public-site photo (hero, gallery, categories…)
    test-data.ts     IDs of pre-launch test rows hidden by the "Show test data" toggle
  lib/
    auth/            login logic, admin accounts, centre-credential derivation
    supabase/        Supabase clients (browser, server, admin/service-role, demo mock)
    pdf/             chest-card PDF generation
  services/          data layer used by the panels (local demo / Supabase / hardened API)
  proxy.ts           route protection (Next 16's replacement for middleware.ts)
supabase/
  migrations/        database schema, run in order 0001 → 0006
  storage.sql        storage buckets (older; 0002 also creates them)
  seed.sql           DEMO accounts only — do not run in production
public/images/       logos, judges, event photos (public/images/event-2026/)
```

---

## 4. Environment variables

Create a file named **`.env.local`** (or `.env.production`) in the project root
on the server. `.env.example` in the repo is a template. **Never commit real
values to git.**

### Required

| Variable | Purpose |
| --- | --- |
| `DEMO_MODE` | Must be **`false`** in production. `true` = in-memory demo data that resets on restart. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (`https://<project>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase **anon / public** key. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **service_role** key. **Secret** — full DB access. Server-side only. |
| `AUTH_SECRET` | Signs login cookies. Generate: `openssl rand -base64 32`. If unset, a built-in demo value is used — **insecure**. |
| `AUTH_URL` | Public URL of the site, e.g. `https://dekhaoapnatalent.com`. |
| `AUTH_TRUST_HOST` | `true` (needed behind a reverse proxy such as Nginx). |
| `ADMIN_PASSWORD_PINTU` | Password for admin user ID `pintu.gupta`. If unset in production, that admin **cannot log in**. |
| `ADMIN_PASSWORD_SANTANU` | Password for admin user ID `santanu.sarkar`. Same rule. |
| `NEXT_PUBLIC_SITE_URL` | Public URL (used for SEO: sitemap, Open Graph). |

### Optional

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_EVENT_NAME` | `Dekhao Apna Talent` | Event name shown in the UI. |
| `NEXT_PUBLIC_EVENT_YEAR` | `2026` | Event year shown in the UI. |
| `NEXT_PUBLIC_DATA_MODE` | *(unset = hardened)* | Leave **unset**. `direct` = browser talks to Supabase directly (less secure, legacy). |
| `NEXT_PUBLIC_STORE_MODE` | *(auto)* | Force `local` or `supabase`. Normally leave unset. |
| `SARVAM_API_KEY` | — | Voice assistant key (<https://dashboard.sarvam.ai>). Without it the assistant can't answer. |
| `SARVAM_CHAT_MODEL` | `sarvam-30b` | Voice assistant chat model. |
| `SARVAM_TTS_MODEL` | `bulbul:v2` | Text-to-speech model (currently configured: `bulbul:v3`). |
| `SARVAM_TTS_SPEAKER`, `SARVAM_TTS_SPEAKER_BN` / `_HI` / `_EN` | `anushka` | Voice per language. Must be a valid speaker for the chosen TTS model. |
| `NEXT_PUBLIC_VOICE_ASSISTANT_ENABLED` | `true` | `false` hides the voice widget entirely. |
| `NEXT_PUBLIC_SUPPORT_WHATSAPP` | — | WhatsApp number (digits, with country code) for "talk to a human". |
| `NEXT_PUBLIC_GA_ID` | — | Google Analytics 4 measurement ID (e.g. `G-XXXXXXX`). Analytics loads only when this is set. |

> ⚠️ Variables starting with `NEXT_PUBLIC_` are **baked in at build time**.
> If you change one, you must run `npm run build` again — a restart is not enough.

---

## 5. Logins and security model

### Admin accounts
Two fixed admin **user IDs** are defined in code, in
[`src/lib/auth/users.ts`](src/lib/auth/users.ts): `pintu.gupta` and
`santanu.sarkar`. Their **passwords** come only from the environment variables
above.

To add, rename or remove an admin, edit the `ALL_ADMINS` list in that file
(user ID, display name, and which env var holds the password), then rebuild.
After handover you will likely want to replace these with your own admins.

### Centre-owner accounts
Centre logins are **not stored** — they are calculated from each centre's row
in the database ([`src/lib/auth/center-credentials.ts`](src/lib/auth/center-credentials.ts)):

- **User ID** = centre name in lowercase, words joined by dots
  (e.g. `MMA Barrackpore` → `mma.barrackpore`; duplicates get `.1`, `.2`…)
- **Password** = owner name without title (Mr/Mrs/Dr…), lowercase, letters only
  **+** phone digits (e.g. `Mr. Ritu Ray`, `98300 55501` → `rituray9830055501`)

Consequences:
- Changing a centre's **name, owner name or phone** changes its login. Re-send
  credentials after editing those fields.
- These passwords are guessable by anyone who knows the owner's name and phone.
  Distribute them privately. (See §11 for hardening options.)

### How data access is protected
- The browser **never** talks to the database directly. All reads/writes go
  through `/api/data` and `/api/upload`, which check the login session, enforce
  the role (admin vs centre), and restrict centre owners to **their own centre**.
- Those routes use the `service_role` key, which bypasses database row-level
  security. Migration `0003_lock_rls.sql` removes all direct anon access.
- `src/proxy.ts` blocks `/admin/*` and `/center/*` for users who aren't logged
  in or have the wrong role.
- **Login brute-force protection** ([`src/lib/auth/rate-limit.ts`](src/lib/auth/rate-limit.ts)):
  after 5 wrong passwords for one user ID (or 20 from one IP) within 15 minutes,
  that user ID / IP is locked for 15 minutes. It is in-memory: it resets on restart
  and assumes a single app process (the PM2 setup below).
- **Security headers** on every response ([`next.config.ts`](next.config.ts)): HSTS,
  `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`,
  and a `Permissions-Policy` that allows the microphone (voice assistant) for this
  site only.

---

## 6. Server API routes (reference)

| Route | Purpose |
| --- | --- |
| `/api/auth/*` | Login / logout / session (NextAuth) |
| `/api/data` | Main data gateway for both panels (role-checked) |
| `/api/upload` | Upload / delete files in Supabase Storage (role-checked, 5 MB max, images + PDF) |
| `/api/students`, `/api/students/[id]` | Student operations |
| `/api/payments`, `/api/payments/[id]/approve`, `/reject` | Payment operations |
| `/api/chest-card/[studentId]` | Generates the chest-card PDF |
| `/api/center-logins` | Demo-mode only: stores generated logins in `.data/` |
| `/api/enquiries` | Public contact form submissions |
| `/api/voice/chat`, `/api/voice/tts` | Voice assistant (Sarvam AI) |

---

## 7. Hosting on your own server (step by step)

Example below is **Ubuntu 22.04/24.04 + Nginx + PM2**. Any equivalent works.

### 7.1 Prerequisites
- A server with at least **2 GB RAM** (the build step needs it), 1–2 vCPU.
- A domain name pointing (DNS **A record**) to the server's IP.
- Node.js **22 LTS**:
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs git nginx
  sudo npm install -g pm2
  ```

### 7.2 Get the code and configure
```bash
git clone https://github.com/<your-account>/dekhao-apna-talent.git
cd dekhao-apna-talent
cp .env.example .env.local
nano .env.local            # fill in every value from §4
```

### 7.3 Install, build, start
```bash
npm install
npm run build              # must succeed with no errors
pm2 start npm --name dekhao -- start      # serves on port 3000
pm2 save
pm2 startup                # follow the printed command so it restarts on reboot
```
Always run commands **from the project folder** — the app resolves some paths
relative to it.

To use a different port: `pm2 start npm --name dekhao -- start -- -p 3100`.

### 7.4 Nginx reverse proxy + HTTPS
`/etc/nginx/sites-available/dekhao`:
```nginx
server {
    server_name dekhaoapnatalent.com www.dekhaoapnatalent.com;

    client_max_body_size 10M;          # photo / screenshot uploads

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```
```bash
sudo ln -s /etc/nginx/sites-available/dekhao /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d dekhaoapnatalent.com -d www.dekhaoapnatalent.com
```
Then make sure `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` use `https://` and your
domain, rebuild, and restart. (`NEXT_PUBLIC_SITE_URL` is used in the sitemap,
share-image links and structured data — until it is set they point to localhost.)

After go-live, verify the site in **Google Search Console** and **Bing Webmaster
Tools** and submit `https://<your-domain>/sitemap.xml`.

### 7.5 Deploying an update
```bash
cd dekhao-apna-talent
git pull
npm install
npm run build
pm2 restart dekhao
```

### 7.6 Files the app writes on the server
- **Voice cache:** text-to-speech audio is cached in the OS temp folder
  (`/tmp/dat-tts-cache`) to save Sarvam costs. Safe to delete anytime.
- **`.data/`:** only used in demo mode. Not used in production.
- Everything else (photos, screenshots, data) lives in **Supabase**, not on the server.

### 7.7 Smoke test after go-live
1. Open `/` — public site loads with photos.
2. Log in as an admin at `/login` → lands on `/admin/dashboard`.
3. Admin → Credentials → log in (private window) as one centre → `/center/dashboard`.
4. As the centre, add a test student with a photo → upload succeeds.
5. Submit the contact form → appears in Admin → Enquiries.
6. Delete the test student.

---

## 8. Database (Supabase)

The live data is in a Supabase project. There are two ways to hand it over:

### Option A — Transfer the existing project (recommended)
Supabase lets the project owner **transfer a project to another organization**
(Project Settings → General → Transfer project). You keep the same database,
files, URLs and keys — **nothing in the app changes**. After the transfer,
**rotate the keys** (§9) and update `.env.local`.

### Option B — Move to a new Supabase project (or self-hosted Supabase)
More work, and has one known issue (payment screenshot links — see below).

1. **Schema.** Prefer copying the live schema exactly:
   ```bash
   pg_dump "<OLD_DB_CONNECTION_STRING>" --schema=public --schema-only --no-owner > schema.sql
   psql "<NEW_DB_CONNECTION_STRING>" -f schema.sql
   ```
   (Connection strings: Supabase → Project Settings → Database.) Some changes
   were applied to the live DB directly, so the live schema is the source of
   truth. For a **brand-new empty** database you can instead run
   `supabase/migrations/0001` → `0006` in order in the SQL editor.
2. **Data:**
   ```bash
   pg_dump "<OLD_DB_CONNECTION_STRING>" --schema=public --data-only --no-owner > data.sql
   psql "<NEW_DB_CONNECTION_STRING>" -f data.sql
   ```
3. **Storage buckets.** Create `student-photos` (public),
   `payment-screenshots` (private) and `event-assets` (public) in the new
   project, then copy all files across keeping the same paths (Supabase CLI or
   a small script using the storage API).
4. **Rewrite file links.** The database stores **full URLs** to uploaded files,
   which contain the old project's address. Replace them, e.g.:
   ```sql
   update public.students
     set photo_url = replace(photo_url, 'https://OLD.supabase.co', 'https://NEW.supabase.co')
     where photo_url like 'https://OLD.supabase.co%';
   ```
   Repeat for the other columns holding storage URLs:
   `payments.screenshot_url` and `chest_cards.pdf_url`.
5. **Known issue — payment screenshots.** Payment screenshots are private and
   stored as **signed links valid for one year**, signed by the old project.
   They will **not work** in a new project and must be re-signed (a one-off
   script calling `createSignedUrl` for each file). They also expire one year
   after upload even without a move. **Option A avoids this entirely.**
6. Run `supabase/migrations/0003_lock_rls.sql` and `0004_enquiries.sql`
   to make sure row-level security is locked down.

> Do **not** run `supabase/seed.sql` in production — it creates demo accounts
> with known passwords.

### Backups
- Supabase Pro plans include daily backups. On the free plan, schedule your
  own, e.g. a nightly `pg_dump` cron job to off-site storage.
- Photos/screenshots in Storage are **not** in a `pg_dump` — back them up separately.

---

## 9. Handover checklist (accounts & secrets)

Make sure you receive / take ownership of each of these:

- [ ] **GitHub repository** — transferred to your account/organization (or a fresh push).
- [ ] **Supabase project** — transferred (§8 Option A) or migrated.
- [ ] **Sarvam AI** account / API key (only if keeping the voice assistant).
- [ ] **Domain & DNS** — registrar login, point DNS to your server.
- [ ] **Current hosting** (the development deployment) — shut down once your server is live, so there aren't two copies.

**Rotate every secret after handover** (the development team has seen them):
- [ ] Supabase: reset the **service_role** and **anon** keys (Project Settings → API) and the **database password**.
- [ ] `AUTH_SECRET` — generate a new one (this logs everyone out once; that's fine).
- [ ] Admin passwords (`ADMIN_PASSWORD_*`) — set new ones; consider renaming the admin IDs (§5).
- [ ] Sarvam API key — regenerate.

---

## 10. Common changes (where to edit)

| Change | Where |
| --- | --- |
| Public-site photos (hero, gallery, category cards, "latest moments") | [`src/constants/media.ts`](src/constants/media.ts) + files in `public/images/event-2026/`. Each photo is used once; `_sources.json` maps them to the original Drive files. |
| Gallery videos / reels | `GALLERY_VIDEOS` / `GALLERY_SHORTS` in `media.ts` — tabs appear automatically once entries exist. |
| Judges (home & about page) | `JUDGES` in `media.ts` + `public/images/judges/` |
| Centre-portal notice bar text (EN/BN/HI) | `LOGIN_NOTICES` in [`src/constants/index.ts`](src/constants/index.ts) |
| Event name / year | `NEXT_PUBLIC_EVENT_NAME` / `NEXT_PUBLIC_EVENT_YEAR`, then rebuild |
| Categories & fees | Admin → Categories (stored in the database) |
| Admin accounts | [`src/lib/auth/users.ts`](src/lib/auth/users.ts) (§5) |
| Voice assistant answers / knowledge | [`src/constants/voice-assistant.ts`](src/constants/voice-assistant.ts) |
| Social share images (WhatsApp / Facebook previews) | `src/app/opengraph-image.jpg` (site-wide) and `src/app/(public)/<page>/opengraph-image.jpg` per page, 1200×630; matching `twitter-image.jpg` and `.alt.txt` files. |
| Sitemap pages | [`src/app/sitemap.ts`](src/app/sitemap.ts) |
| Search-engine organisation details (JSON-LD) | `JSON_LD` in [`src/app/layout.tsx`](src/app/layout.tsx) |
| Hide pre-launch test data | Dashboard "Show test data" toggle; IDs in `src/constants/test-data.ts`. Once test rows are deleted from the DB, this file can be emptied. |

Any code change → `npm run build` → `pm2 restart dekhao`.

---

## 11. Known limitations & recommendations

1. **Centre passwords are derived from name + phone** (guessable). Login attempts are
   now rate-limited, which slows guessing, but for stronger security add a random
   component or move to Supabase Auth with per-user passwords.
2. **Payment screenshot links expire one year after upload** (§8). Fine for a
   single event season; for long-term archives, switch to generating signed
   links on demand.
3. **No lockfile in git.** `package-lock.json` is git-ignored, so a fresh
   `npm install` may pick newer dependency versions than were tested. Recommended:
   remove `package-lock.json` from `.gitignore`, commit it, and use `npm ci` on the server.
4. **`AUTH_SECRET` has an insecure fallback** if unset — always set it.
5. **Admins are defined in code**, not in the database (§5).
6. **Payments are verified manually** — no payment gateway integration.
7. `README.md` / `SETUP-SUPABASE.md` are partly outdated (they describe Vercel
   deployment and Next 15) — use this document.

---

## 12. Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| `ClientFetchError … is not valid JSON` in the browser | The server returned an error page instead of `/api/auth/session`. Check the app is running (`pm2 logs dekhao`), and that Nginx proxies `/api/*`. After code changes, rebuild + restart. |
| "Too many failed attempts" on login | 5 wrong passwords in 15 min locked that user ID for 15 min. Wait, or `pm2 restart dekhao` to clear all locks. |
| Admin login fails in production | `ADMIN_PASSWORD_*` not set (no default in production). Set it and restart. |
| Centre login fails | Centre name/owner/phone was edited → login changed. Re-check on Admin → Credentials. |
| Everyone gets logged out repeatedly | `AUTH_SECRET` changes between restarts, or `AUTH_URL` doesn't match the domain. |
| Data disappears on restart | `DEMO_MODE=true` or Supabase URL missing → demo mode. Set `DEMO_MODE=false` + Supabase keys and **rebuild**. |
| Upload fails (500) | Wrong/missing `SUPABASE_SERVICE_ROLE_KEY`, or bucket missing. Uploads > 5 MB are rejected (413) — Nginx `client_max_body_size` must be ≥ 10M. |
| Chest card won't unlock | Student needs: approved payment **and** approved status **and** a photo. The Downloads page lists the blocking reasons. |
| Voice assistant silent | `SARVAM_API_KEY` missing/expired, or out of Sarvam credits. Hide it with `NEXT_PUBLIC_VOICE_ASSISTANT_ENABLED=false`. |
| A `NEXT_PUBLIC_*` change has no effect | These are compiled in — run `npm run build` again. |
| Build fails with "out of memory" | Add swap or use a server with ≥ 2 GB RAM. |

Logs: `pm2 logs dekhao` (app), `/var/log/nginx/error.log` (proxy).
