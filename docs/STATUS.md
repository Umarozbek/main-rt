# RT Holdings Full-Stack Integration — Status

## Phase Summary

| Phase | Status | Notes |
|-------|--------|-------|
| 1. Audit all 3 apps | DONE | docs/AUDIT.md created |
| 2. Schema & plan | DONE | docs/PLAN.md, Prisma schema finalized |
| 3. Database setup | DONE | Render PostgreSQL, `prisma db push`, seed data loaded |
| 4. Backend verified | DONE | All endpoints tested, JWT auth working |
| 5. Admin → Backend | DONE | All 8 pages wired to API |
| 6. Client → Backend | DONE | ClientPage.tsx fetches from API, contact form POSTs |
| 7. Final verification | DONE | All 3 apps build without errors |

## Architecture

```
Client (port 3000)  →  Backend API (port 4000)  ←  Admin (port 3001)
     Next.js 14            NestJS 12                   Next.js 14
     App Router          Prisma 7 ORM                  App Router
                         PostgreSQL (Render)
```

## What Changed

### Backend (`/backend`)
- `prisma/schema.prisma` — 7 models: User, Company, FleetItem, NewsArticle, Contact, Translation, SiteSetting
- `prisma/seed.ts` — seeds admin user, 7 companies, 3 fleet items, 2 news articles, 6 site settings
- `src/auth/auth.service.ts` — JWT includes role in payload
- `src/auth/guards/roles.guard.ts` — role-based access guard (created)
- `src/auth/decorators/roles.decorator.ts` — Roles decorator (created)
- `src/translations/translations.controller.ts` — fixed route conflict (findAll → GET /all)
- `src/prisma/prisma.service.ts` — conditional SSL for Render vs local
- `.env` — Render DB URL, admin credentials

### Admin (`/admin`)
- `src/app/admin/api.ts` — **NEW** API client with JWT token management
- `src/app/admin/adminData.ts` — removed localStorage CRUD, added API mapping functions
- `src/app/admin/page.tsx` — email-based login via POST /api/auth/login
- `src/app/admin/AdminShell.tsx` — token-based auth check
- `src/app/admin/dashboard/page.tsx` — fetches real counts from API
- `src/app/admin/companies/page.tsx` — CRUD via API
- `src/app/admin/news/page.tsx` — CRUD via API
- `src/app/admin/contacts/page.tsx` — list/mark-read/delete via API
- `src/app/admin/translations/page.tsx` — bulk upsert via API
- `src/app/admin/settings/page.tsx` — site settings via API
- `src/app/admin/sections/page.tsx` — translations + companies + fleet via API
- `.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:4000/api`

### Client (`/` root)
- `src/lib/api.ts` — generic API fetch client
- `src/components/ClientPage.tsx` — fetches companies, fleet, news, settings from API
- Contact form POSTs to `/api/contacts`
- `.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:4000/api`

## Field Mapping (Admin ↔ Backend)

| Admin Field | Backend Field | Entity |
|-------------|---------------|--------|
| `name` | `nameUz` | Company |
| `description` | `descUz` | Company |
| `slogan` | `category` | Company |
| `phones[]` | `phone` (comma-separated) | Company |
| `depth` | `digDepth` | FleetItem |
| `image` | `imageUrl` | FleetItem |
| `status` (active/sold) | `visible` (boolean) | FleetItem |
| `title` | `titleUz` | NewsArticle |
| `content` | `bodyUz` | NewsArticle |
| `image` | `imageUrl` | NewsArticle |
| `read` (boolean) | `status` (NEW/IN_PROGRESS) | Contact |

## How to Run

```bash
# 1. Start backend (port 4000)
cd backend
npm run dev

# 2. Start admin (port 3001)
cd admin
npm run dev

# 3. Start client (port 3000)
npm run dev   # from root

# Login credentials (from seed)
# Email: admin@rtholdings.uz (or ADMIN_EMAIL env var)
# Password: rtholdings2025 (or ADMIN_PASSWORD env var)
```

## End-to-End Flow

1. Admin logs in → POST /api/auth/login → JWT stored in localStorage
2. Admin edits company → PATCH /api/companies/:id → PostgreSQL updated
3. Client loads page → GET /api/companies → shows updated data
4. Visitor submits contact form → POST /api/contacts → stored in DB
5. Admin views contacts → GET /api/contacts → sees new submission
6. Admin marks as read → PATCH /api/contacts/:id → status changes to IN_PROGRESS

## Remaining (Optional)

- Image upload to cloud storage (currently URL-based)
- Multi-language support for news (titleRu, titleEn, bodyRu, bodyEn fields exist but admin only edits Uz)
- Production deployment configuration
- CORS configuration for production domains
