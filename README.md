<div align="center">

<img src="public/favicon.svg" width="56" alt="Harbor Parking logo" />

# Harbor Parking

**Every empty spot is a neighbor's win.**

Resident parking sharing for multifamily buildings. Share your spot while you're away, claim a neighbor's when you need one, and never double-book.

[**Live site**](https://parking.lapscher.com) · [**Interactive demo**](https://parking.lapscher.com/demo) · [**API reference**](https://lapscher.mintlify.app/api-reference/introduction)

![Next.js](https://img.shields.io/badge/Next.js-15-0c1b2a?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-0c1b2a?logo=react&logoColor=ff7a3d)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-0c1b2a?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-0c1b2a?logo=supabase&logoColor=ff7a3d)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-0c1b2a?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-ff7a3d)

<img src="docs/screenshots/landing.jpg" alt="Harbor Parking landing page" width="100%" />

</div>

---

## Why

In most apartment buildings, guest parking gets coordinated in a WhatsApp group: late-night pleas, double-bookings, and nobody knowing which spots are actually free. Meanwhile, dozens of assigned spots sit empty every day while their owners are at work or out of town.

Harbor turns those idle spots into a shared, verified resource:

- **Residents** register their assigned spot, open it for a time window, and claim neighbors' spots in two taps.
- **Building admins** approve residents, verify spot ownership, and see building-wide activity.
- **Developers** integrate through a documented REST API.

## Try it without an account

The [`/demo`](https://parking.lapscher.com/demo) route is a fully client-side copy of the product, backed by a seeded building. You can:

- claim spots from the live garage map
- share and stop sharing your own spot with time-window presets
- register a new spot, then switch to **Building admin** to verify it
- approve pending residents and watch the activity feed update

Nothing is saved. The demo needs no Supabase project, so it also works on a fresh clone.

## Screenshots

| Resident dashboard | Admin console |
| --- | --- |
| <img src="docs/screenshots/dashboard.jpg" alt="Resident dashboard with garage map" /> | <img src="docs/screenshots/admin.jpg" alt="Admin console with approvals and live occupancy" /> |

| Live garage map | Mobile |
| --- | --- |
| <img src="docs/screenshots/landing-map.jpg" alt="Interactive garage map section" /> | <img src="docs/screenshots/mobile.jpg" alt="Mobile landing page and dashboard" /> |

<img src="docs/screenshots/landing-tech.jpg" alt="Under-the-hood section showing the claims unique index" width="100%" />

## Features

| | |
| --- | --- |
| **Self-serve sharing** | Residents share and claim spots themselves, with no front-desk tickets |
| **Time-boxed windows** | Every share has a start and end, with presets like "until tonight" and "through the weekend" |
| **Conflict-free claims** | A Postgres partial unique index guarantees one open claim per window |
| **Verified neighbors** | Admin approval for every resident and every claimed spot |
| **Live garage map** | Open, reserved, claimed and in-use spots at a glance, with EV chargers flagged |
| **Admin console** | Resident approvals, spot verification, activity monitor, CSV export, system settings |
| **API-first** | REST endpoints for spots, availabilities, claims and profiles, described in OpenAPI 3.0 |

## Architecture

```mermaid
flowchart LR
  subgraph Client["Browser"]
    L["Marketing site<br/>/"]
    D["Resident dashboard<br/>/dashboard"]
    A["Admin console<br/>/admin"]
    X["Demo<br/>/demo (client-only)"]
  end

  subgraph Next["Next.js 15 · App Router (Vercel)"]
    MW["middleware.ts<br/>session refresh"]
    SA["Server Actions<br/>sign-in"]
    API["Route handlers<br/>/api/parking-spots · /api/availabilities<br/>/api/claims · /api/profile"]
  end

  subgraph SB["Supabase"]
    AUTH["Auth"]
    PG[("Postgres<br/>profiles · parking_spots<br/>availabilities · claims")]
    RLS{{"Row Level Security"}}
  end

  D & A --> MW --> API
  L --> SA --> AUTH
  D -- "supabase-js reads" --> RLS
  API --> RLS --> PG
  X -. "seeded in-memory data" .-> X
```

### Data model

```mermaid
erDiagram
  profiles ||--o{ parking_spots : owns
  parking_spots ||--o{ availabilities : "shared during"
  availabilities ||--o{ claims : "claimed by"
  profiles ||--o{ claims : makes

  profiles { uuid id PK
    text full_name
    text apartment_number
    bool is_approved
    bool is_admin }
  parking_spots { uuid id PK
    uuid owner_id FK
    text spot_number
    text location
    bool is_verified }
  availabilities { uuid id PK
    uuid spot_id FK
    timestamptz start_time
    timestamptz end_time
    bool is_active }
  claims { uuid id PK
    uuid availability_id FK
    uuid claimer_id FK
    text status }
```

## Technical highlights

- **Race-free claiming in the database.** Two residents tapping "Claim" at the same instant can't both win. [`supabase/migrations/20250823180706_claims_open_indexes.sql`](supabase/migrations/20250823180706_claims_open_indexes.sql) adds partial unique indexes that allow only one *open* (`pending` or `confirmed`) claim per availability. Released or expired claims don't block re-claiming. The API maps the resulting `23505 unique_violation` to a clean `409 Conflict`.
- **Row Level Security on every table**, so the browser client can query Supabase directly without exposing other residents' data.
- **Server-side session handling.** `middleware.ts` refreshes Supabase auth cookies on each request, and sign-in runs as a Server Action.
- **Container/view split.** `components/dashboard/Dashboard.tsx` owns the data fetching and `DashboardView.tsx` is pure UI. The same view powers the live app and the `/demo` route, which swaps in in-memory handlers.
- **Runs without a backend.** When Supabase env vars are absent, the marketing site and demo still build and render (`lib/supabase/config.ts`), which keeps preview deploys and fresh clones working.
- **Design system.** Tailwind v4 `@theme` tokens (harbor navy, warm sand and a signal-orange "available" accent) with `cva`-based primitives in `components/ui/`.
- **Documented API.** [`openapi.yaml`](openapi.yaml) is the source for the [Mintlify docs](https://lapscher.mintlify.app/api-reference/introduction), deployed by GitHub Actions.

## Tech stack

Next.js 15 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Supabase (Postgres, Auth, RLS) · Zod · React Hook Form · lucide-react · Vercel · Mintlify

## Getting started

**Prerequisites:** Node.js 24 and npm. A Supabase project is only needed for the signed-in app.

```bash
git clone https://github.com/ylapscher/harbor-parking.git
cd harbor-parking
npm install
npm run dev
```

Open <http://localhost:3000> for the marketing site and <http://localhost:3000/demo> for the demo. Both work immediately.

To enable sign-up, the dashboard and the admin console, connect Supabase:

```bash
cp .env.local.template .env.local
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | for the app | Your project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | for the app | Publishable (anon) key |
| `SUPABASE_SECRET_KEY` | admin API | Server-only secret key (`SUPABASE_SERVICE_ROLE_KEY` also accepted) |
| `NEXT_PUBLIC_APP_URL` | optional | Canonical URL for metadata and redirects |

Apply the SQL in [`supabase/migrations`](supabase/migrations) and enable RLS on all four tables. [`guides/setup.mdx`](guides/setup.mdx) walks through the full setup, and [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) covers Vercel.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server with Turbopack |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript) |
| `npm run typecheck` | `tsc --noEmit` |

## Project structure

```
app/
  page.tsx               Marketing site
  demo/                  Public, client-only demo
  dashboard/  admin/  profile/
  api/                   REST route handlers
components/
  marketing/             Landing page sections
  dashboard/             Dashboard (data) + DashboardView (UI)
  parking/               GarageMap, ParkingSpotCard, claim & availability modals
  admin/                 Approvals, verification, activity, export, settings
  demo/                  Demo container and admin console
  ui/                    Button, Badge, Card, Modal, Field, Logo…
lib/
  supabase/              Browser/server/admin clients, config guard
  parking/               Formatting + garage-map derivation
  demo/                  Seeded demo building
supabase/migrations/     SQL migrations
openapi.yaml             API specification (also published via Mintlify)
```

## Roadmap

- [ ] SMS and push notifications when your spot is claimed (a Sinch webhook stub exists at `app/api/sinch-webhook`)
- [ ] Recurring availability ("every weekday 9–6")
- [ ] Multi-building and multi-level garage maps
- [ ] Gate and PMS integrations via the public API
- [ ] Waitlist when no spots are open

## Credits

Photography from [Unsplash](https://unsplash.com) under the Unsplash License. See [`public/images/CREDITS.md`](public/images/CREDITS.md).

## License

[MIT](LICENSE) © Yoel Lapscher
