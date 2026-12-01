# RT Holdings — Full-Stack Audit

## Executive Summary

| App | Status |
|---|---|
| **Backend** (NestJS + Prisma) | CRUD implemented for all 7 modules with real Prisma queries. Missing: DB migrations, role guard, pagination, response wrapper, docker-compose, file uploads. |
| **Admin** (Next.js, port 3001) | 8 pages built. **Zero API calls.** 100% localStorage-based with hardcoded defaults. |
| **Client** (Next.js, port 3000) | Full UI built. **Zero API calls.** All data from static JSON imports and hardcoded JSX arrays. |

---

## 1. Entities (derived from all 3 apps)

| Entity | Prisma Model | Admin UI | Client UI |
|---|---|---|---|
| User/Auth | `User` (Role enum) | Login page, settings password change | — |
| Company | `Company` | Companies page, Sections page | 6 company cards + modals |
| Fleet Item | `FleetItem` | Sections page (excavator CRUD) | 3 excavator cards + spec dialog |
| News Article | `NewsArticle` | News page (full CRUD) | 2 news cards |
| Contact Submission | `Contact` | Contacts page (table) | Contact form (demo-only) |
| Translation | `Translation` | Translations page, Sections page | i18n text via `messages/*.json` |
| Site Setting | `SiteSetting` | Settings page | Contact info (phones, email, address) |
| Image | — (no model) | Images page (base64 localStorage) | Static `/public/img/` files |

---

## 2. Backend Audit

### Infrastructure
- **Framework:** NestJS 12 + Prisma 7 + PostgreSQL
- **Port:** 4000 (from env)
- **Prefix:** `/api` (not `/api/v1`)
- **CORS:** from `CORS_ORIGIN` env, defaults `localhost:3000,3001`
- **Auth:** JWT with Passport, 7-day expiry
- **Swagger:** at `/api/docs`
- **Validation:** Global ValidationPipe (whitelist, transform)

### Prisma Schema — 7 models, 2 enums, NO relations
- `User` (id, email, password, name, role: SUPER_ADMIN|ADMIN)
- `Company` (id, slug, nameUz/Ru/En, descUz/Ru/En, category, logoUrl, website, instagram, telegram, email, phone, sortOrder, visible)
- `FleetItem` (id, brand, model, type, imageUrl, weight/power/bucket/digDepth, year/hours/price, sortOrder, visible)
- `NewsArticle` (id, titleUz/Ru/En, bodyUz/Ru/En, imageUrl, company, location, publishDate, visible, sortOrder)
- `Contact` (id, name, phone, service, message, status: NEW|IN_PROGRESS|DONE|ARCHIVED, note)
- `Translation` (id, key, lang, value) — unique(key, lang)
- `SiteSetting` (id, key, value) — unique(key)

### Module Status (all have real Prisma CRUD)

| Module | Routes | Auth | Issues |
|---|---|---|---|
| Auth | POST /register, POST /login, GET /profile | Public/JWT | No role guard, no refresh token, JWT payload lacks role |
| Companies | GET /, GET /admin, GET /slug/:slug, GET /:id, POST /, PATCH /:id, DELETE /:id | Public+JWT | No pagination/search |
| Fleet | GET /, GET /admin, GET /:id, POST /, PATCH /:id, DELETE /:id | Public+JWT | No pagination/search |
| News | GET /, GET /admin, GET /:id, POST /, PATCH /:id, DELETE /:id | Public+JWT | No pagination/search |
| Contacts | POST /, GET /, GET /:id, PATCH /:id, DELETE /:id | Public+JWT | No pagination/search |
| Settings | GET /, GET /:key, POST /, DELETE /:key | Public+JWT | — |
| Translations | GET /:lang, GET /, POST /, POST /bulk, DELETE /:id | Public+JWT | Route conflict: GET / vs GET /:lang |

### Seed Script
Creates: 1 admin (admin@rtholdings.uz / rtholdings2025), 7 companies, 3 fleet items, 2 news, 6 settings.

### Missing/Broken
1. No `prisma/migrations` directory — schema never migrated
2. No RolesGuard — any authenticated user can hit admin endpoints
3. No pagination, search, or sort on list endpoints
4. No consistent response shape `{ success, data, message, meta }`
5. No global exception filter
6. No file upload endpoint
7. No docker-compose for the database
8. PrismaService has hardcoded SSL (`rejectUnauthorized: false`) — breaks local dev
9. Route conflict in translations module
10. Prefix is `/api` not `/api/v1`
11. Seed credentials hardcoded (not from env)

---

## 3. Admin Audit

### Data Flow: 100% localStorage
Every page uses `loadFromStorage(key, default)` / `saveToStorage(key, data)` from `adminData.ts`. Zero fetch/axios/HTTP calls.

### localStorage Keys
| Key | Pages | Content |
|---|---|---|
| `rt-admin-auth` | Login, AdminShell | `'true'` flag |
| `rt-cms-companies` | Companies, Sections | Company[] |
| `rt-cms-news` | News | NewsItem[] |
| `rt-cms-contacts` | Contacts, Dashboard | ContactSubmission[] |
| `rt-cms-translations` | Sections, Translations | {uz, ru, en} dicts |
| `rt-cms-excavators` | Sections | Excavator[] |
| `rt-cms-images` | Images, Sections | {filename: base64} |
| `rt-cms-site` | Settings | {title, desc} |
| `rt-cms-password` | Settings | plaintext password |

### Hardcoded Data Sources
| File | Line(s) | What |
|---|---|---|
| `adminData.ts` | 12-84 | 7 companies |
| `adminData.ts` | 94-109 | 2 news items |
| `adminData.ts` | 143-144 | Admin credentials |
| `adminData.ts` | 173-219 | 3 excavators |
| `dashboard/page.tsx` | 12-17 | Stats (13, 7, 3) |
| `images/page.tsx` | 16-52 | 24 image metadata |
| `sections/page.tsx` | 39-199 | 11 section definitions |
| `settings/page.tsx` | 26-29 | Default site title/desc |

---

## 4. Client Audit

### Data Flow: 100% static imports + hardcoded JSX
Zero fetch/axios/useSWR/useQuery calls. All data from:
- `messages/*.json` (i18n text, imported statically)
- `data/hero-slides.json` (hero content, imported statically)
- Hardcoded arrays/JSX in `ClientPage.tsx`

### Hardcoded Data in ClientPage.tsx
| What | Lines | Count |
|---|---|---|
| Fleet items | 553-557 | 3 excavators |
| Spec dialog gallery | 589-593 | Per-brand images |
| Spec dialog data | 623-627 | Per-brand specs |
| Company cards | 669-676 | 6 companies |
| Company modal content | 702-804 | Per-company galleries + contacts |
| News articles | 814-831 | 2 items |
| Stats tiles | 839-842 | 4 numbers |
| Brand marquee logos | 10 | 6 filenames |
| Contact form | 50-60 | Demo toast only |
