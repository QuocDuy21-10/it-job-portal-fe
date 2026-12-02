# DevLink - Frontend

A job portal web application. Job seekers can search and apply for jobs, build CVs, and follow companies. HR users and admins manage listings, companies, resumes, and (admins only) users via an admin dashboard. Per-role UI abilities are fixed in `src/lib/casl/ability.ts`; there is no roles/permissions screen.

## Tech Stack

- **Framework**: Next.js 15 (App Router, Turbopack), React 18, TypeScript 5
- **Styling**: Tailwind CSS 3, Radix UI (via shadcn/ui), Lucide icons
- **Tooltips**: only `AppTooltip` from `@/components/ui/tooltip` (Radix). No native `title=`, no direct `@radix-ui/react-tooltip`, no extra `TooltipProvider` (one lives in `[locale]/layout.tsx`); ESLint enforces it. Coachmarks/popovers with buttons are not tooltips.
- **State**: Redux Toolkit + RTK Query, Redux Persist (auth hydration)
- **Forms**: React Hook Form + Zod validation
- **HTTP**: Axios with interceptors (auto token refresh on 401, single-flight in `src/lib/auth/session.ts`)
- **Auth**: JWT (access + refresh token), Google OAuth
- **PDF**: @react-pdf/renderer (CV export), with `/api/proxy-image` route for CORS
- **Testing**: Jest + React Testing Library (jsdom)
- **i18n**: `next-intl` (`src/i18n/`, `src/middleware.ts`) wrapped by the `useI18n` hook; translations are `src/locales/en.ts` and `src/locales/vi.ts`. `en` is the default locale with no URL prefix, `vi` is prefixed (`/vi/...`)

## Project Structure

```
src/
├── app/                        # Next.js App Router
│   ├── [locale]/               # All pages live under the locale segment
│   │   ├── (auth)/             # Candidate login, register, password reset, email verification (guest-only)
│   │   ├── (admin-auth)/admin/login/  # Admin sign-in for SUPER ADMIN and HR (guest-only)
│   │   ├── (main)/             # Public pages: home, jobs (incl. jobs/external/[id]), companies
│   │   ├── (profile)/profile/  # Candidate profile and CV preview
│   │   ├── (dashboard)/admin/  # Admin pages: users, jobs, companies, resumes, change-password, personal-info
│   │   ├── (hr-dashboard)/hr/  # HR statistics dashboard
│   │   └── account/            # Cancel account deletion
│   └── api/proxy-image/        # Image proxy (used by PDF renderer), outside [locale]
├── components/                 # React components
│   ├── ui/                     # Shadcn/Radix UI wrappers (Button, Dialog, Form, etc.)
│   ├── admin/                  # Admin dashboard components
│   └── ...                     # auth, header, admin, etc. (job, company, chatbot, CV and profile UI live in features/)
├── features/                   # Feature modules: RTK Query API defs + Redux slices
│   ├── {domain}/redux/         # slice.ts + api.ts per domain (auth, user, job, company, resume, ...)
│   └── job/, company/, chatbot/, cv-builder/, profile/ # Feature-first: also components/, hooks/ (+ config/, utils/, lib/ where needed); no barrel
├── hooks/                      # Custom hooks wrapping feature logic (use-auth, use-job, use-cv, ...)
├── lib/
│   ├── redux/                  # Store config, base API, Redux provider
│   ├── axios/                  # Axios instance + RTK Query base adapter
│   └── utils/                  # Shared utilities
├── contexts/                   # Auth modal context, i18n provider
├── i18n/                       # next-intl routing, request config, navigation
├── shared/                     # Types, constants, config, static data
└── locales/                    # Translation files (en.ts, vi.ts)
```

**Route protection**: `AdminRoute` (SUPER ADMIN or HR) guards `(dashboard)` and also sends a role away from an admin page whose `ADMIN_NAVIGATION` subject it cannot read (HR on `/admin/users` → `/admin` → `/hr/dashboard`); a 403 from any API refetches `/auth/me` so a changed role reaches the guards, `HrRoute` (HR only) guards `(hr-dashboard)`, and `(auth)/layout.tsx` (re-used by `(admin-auth)`) redirects signed-in users. The admin sign-in page is served only at the secret server-only path `ADMIN_LOGIN_PATH` (`src/middleware.ts` rewrites it to `/admin/login`, which answers 404 when reached directly); it signs in SUPER ADMIN and HR through `POST /auth/admin/login` (enforced by the backend) and `/login` is for candidates. After an admin sign-in the browser stores the URL it used (`src/lib/auth/admin-login-path.ts`): `AdminRoute`/`HrRoute` send guests there with `?returnUrl=…`, or render a 404 when nothing is stored; admin sign-out goes back there, else home. Never link to the admin sign-in from public pages. `(profile)/profile/profile-layout-client.tsx` sends guests to `/login?returnUrl=…`. These guards only steer the UI; the backend enforces access.  
**Path alias**: `@/*` → `src/*`

## Common Commands

```bash
npm run dev        # Dev server (Turbopack)
npm run build      # Production build (also type-checks)
npm run lint       # ESLint
npm test           # Jest tests
npx tsc --noEmit   # Type-check without building
```

## Detailed Documentation

Tracked, code-verified documentation lives in `docs/README.md` and `docs/00-start-here` to `docs/03-tech-stack` (overview, setup, architecture, tech stack). The older files listed below are local, untracked notes and may be out of date; when they disagree with the code, trust the code.

Before working on a specific task, decide which docs (if any) are relevant and read them first. You may also present the list to the user for approval before reading.

### UI Architecture (`docs/ui/`)

The UI is defined as a state-machine-driven system. These 9 files are the source of truth for all UI work:

| File | Purpose | Read when... |
|---|---|---|
| `docs/ui/UI_SYSTEM_MAP.md` | Screen inventory (23 pages), route flow, layout hierarchy | Starting any UI task — find the screen ID first |
| `docs/ui/UI_INFORMATION_ARCHITECTURE.md` | Per-screen block matrix: fixed vs state-driven blocks | Deciding what goes on a screen, what changes with state |
| `docs/ui/UI_LAYOUT_RULES.md` | Spacing, containers, grids, component heights | Any layout or spacing work |
| `docs/ui/UI_DESIGN_RULES.md` | Colors, typography, state visuals, transitions, icons | Any visual/design work |
| `docs/ui/UI_CARD_LAYOUT.md` | Card patterns: Data, Stat, Form, Empty, Table | Building or modifying any card-based UI |
| `docs/ui/UI_SPEC.md` | State machines per screen (LOADING→LOADED→EMPTY, etc.) | Implementing data-fetching UI or state transitions |
| `docs/ui/UI_RUNTIME_PATTERN.md` | Physical rules: no DOM mutation, no layout shift, CLS=0 | Reviewing or validating any UI change |
| `docs/ui/UI_OPERATION.md` | Developer workflow, debugging checklist, PR review checklist | Before submitting or reviewing a UI PR |
| `docs/ui/UI_IMPLEMENTATION_PLAN.md` | Migration order, baseline screen, validation protocol | Planning which screen to work on next |

### Feature Documentation (`docs/`)

| Topic | File |
|---|---|
| Auth flow & token handling | `docs/AUTH_FLOW_SUMMARY.md`, `docs/AUTH_ARCHITECTURE_DIAGRAM.md` |
| Permission & role system | `docs/PERMISSION_SYSTEM_GUIDE.md`, `docs/ACCESS_CONTROL_GUIDE.md` |
| Admin layout & pages | `docs/ADMIN_LAYOUT_ARCHITECTURE.md`, `docs/ADMIN_PAGES_COMPLETE_SUMMARY.md` |
| CV builder & PDF export | `docs/CV_README.md`, `docs/CV_IMPLEMENTATION_GUIDE.md` |
| Dashboard | `docs/DASHBOARD_README.md`, `docs/DASHBOARD_GUIDE.md` |
| Profile pages | `docs/PROFILE_PAGES_QUICK_REFERENCE.md` |
