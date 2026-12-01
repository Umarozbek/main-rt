# RT Holdings — Implementation Plan

## Database Schema

Already defined in `backend/prisma/schema.prisma` — 7 models, 2 enums. No changes needed to the schema itself.

| Model | Fields | Notes |
|---|---|---|
| User | id, email, password, name, role (SUPER_ADMIN/ADMIN), timestamps | Auth |
| Company | id, slug (unique), nameUz/Ru/En, descUz/Ru/En, category, logoUrl, website, instagram, telegram, email, phone, sortOrder, visible, timestamps | 7 companies |
| FleetItem | id, brand, model, type, imageUrl, weight, power, bucket, digDepth, year, hours, price, sortOrder, visible, timestamps | Excavators |
| NewsArticle | id, titleUz/Ru/En, bodyUz/Ru/En, imageUrl, company, location, publishDate, visible, sortOrder, timestamps | News |
| Contact | id, name, phone, service, message, status (NEW/IN_PROGRESS/DONE/ARCHIVED), note, timestamps | Form submissions |
| Translation | id, key, lang, value | unique(key,lang) |
| SiteSetting | id, key (unique), value | Key-value config |

## API Contract

Base: `http://localhost:4000/api`

### Auth
| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | /auth/login | Public | `{email, password}` | `{access_token}` |
| POST | /auth/register | Public | `{email, password, name}` | `{access_token}` |
| GET | /auth/profile | JWT | — | User (no password) |

### Companies
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | /companies | Public | Visible only, sorted |
| GET | /companies/admin | JWT | All, sorted |
| GET | /companies/slug/:slug | Public | By slug |
| GET | /companies/:id | JWT | By id |
| POST | /companies | JWT | Create |
| PATCH | /companies/:id | JWT | Update |
| DELETE | /companies/:id | JWT | Delete |

### Fleet
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | /fleet | Public | Visible only |
| GET | /fleet/admin | JWT | All |
| GET | /fleet/:id | JWT | By id |
| POST | /fleet | JWT | Create |
| PATCH | /fleet/:id | JWT | Update |
| DELETE | /fleet/:id | JWT | Delete |

### News
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | /news | Public | Visible, by publishDate desc |
| GET | /news/admin | JWT | All |
| GET | /news/:id | JWT | By id |
| POST | /news | JWT | Create |
| PATCH | /news/:id | JWT | Update |
| DELETE | /news/:id | JWT | Delete |

### Contacts
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | /contacts | Public | Submit from client |
| GET | /contacts | JWT | List all |
| GET | /contacts/:id | JWT | By id |
| PATCH | /contacts/:id | JWT | Update status/note |
| DELETE | /contacts/:id | JWT | Delete |

### Settings
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | /settings | Public | All settings |
| GET | /settings/:key | Public | By key |
| POST | /settings | JWT | Upsert |
| DELETE | /settings/:key | JWT | Delete |

### Translations
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | /translations/:lang | Public | Key-value map for lang |
| GET | /translations/all | JWT | All rows (renamed to avoid route conflict) |
| POST | /translations | JWT | Upsert single |
| POST | /translations/bulk | JWT | Bulk upsert |
| DELETE | /translations/:id | JWT | Delete |

## Page → Endpoint Mapping

### Admin Pages
| Page | Reads | Writes |
|---|---|---|
| Login | — | POST /auth/login |
| Dashboard | GET /contacts (count), GET /companies (count), GET /fleet (count) | — |
| Companies | GET /companies/admin | POST /companies, PATCH /companies/:id, DELETE /companies/:id |
| News | GET /news/admin | POST /news, PATCH /news/:id, DELETE /news/:id |
| Contacts | GET /contacts | PATCH /contacts/:id, DELETE /contacts/:id |
| Sections | GET /translations/all, GET /companies/admin, GET /fleet/admin | POST /translations/bulk, PATCH /companies/:id, POST/PATCH/DELETE /fleet |
| Translations | GET /translations/all | POST /translations/bulk |
| Settings | GET /settings, GET /auth/profile | POST /settings |

### Client Pages
| Section | Reads |
|---|---|
| Header/Footer | GET /translations/:lang, GET /settings |
| Hero | Static hero-slides.json (keep as-is, translations from API) |
| Companies | GET /companies |
| Fleet | GET /fleet |
| News | GET /news |
| Contact form | POST /contacts |
| Stats/Numbers | GET /settings (or hardcoded — keep as-is) |

## Implementation Checklist

### Phase 3: Database
- [x] docker-compose.yml exists with PostgreSQL
- [ ] Fix PrismaService for local dev (conditional SSL)
- [ ] Run prisma migrate dev to create initial migration
- [ ] Fix seed script (env-based credentials, no SSL for local)
- [ ] Run seed and verify

### Phase 4: Backend Fixes
- [ ] Fix translations route conflict (rename findAll to /translations/all)
- [ ] Add role to JWT payload
- [ ] Add RolesGuard
- [ ] Add global exception filter with consistent response shape
- [ ] Add file upload endpoint (images)
- [ ] Add dashboard stats endpoint

### Phase 5: Connect Admin
- [ ] Add API client (fetch wrapper with auth token)
- [ ] Wire login page to POST /api/auth/login
- [ ] Wire dashboard to real stats
- [ ] Wire companies page to CRUD endpoints
- [ ] Wire news page to CRUD endpoints  
- [ ] Wire contacts page to CRUD endpoints
- [ ] Wire sections page (translations + fleet + companies)
- [ ] Wire translations page
- [ ] Wire settings page
- [ ] Add loading/error states, toasts

### Phase 6: Connect Client
- [ ] Add API client with backend base URL
- [ ] Fetch companies from API
- [ ] Fetch fleet from API
- [ ] Fetch news from API
- [ ] Fetch translations from API (or keep static — TBD)
- [ ] Fetch settings from API
- [ ] Wire contact form to POST /contacts
- [ ] Add loading/error/empty states

### Phase 7: Verify
- [ ] All 3 apps start together
- [ ] Admin CRUD → DB → Client for every entity
- [ ] npm run build passes for all 3 apps
- [ ] Write STATUS.md
