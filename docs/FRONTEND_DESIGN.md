# Frontend Design

## 1. Technology Stack

- **Framework:** Next.js (App Router) with **strict TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`).
- **Styling:** Tailwind CSS + CSS custom properties separating 4 cohesive visual contexts.
- **Icons & UI Primitives:** Lucide React + reusable shadcn-style primitives.
- **Server State:** TanStack Query (`@tanstack/react-query`) — single client cache for backend-owned data.
- **API Contracts:** Generated directly from FastAPI OpenAPI (`frontend/src/lib/api-types.generated.ts`) via `openapi-typescript`.

## 2. Four Visual Contexts (Verified Against 39 Reference Assets)

1. **Marketing Website (`/`):** Violet `NEW Meet Fireflies Scheduler` announcement bar, **light white sticky navigation bar**, dark hero & showcases, emerald-glow security band, 2-column dark FAQ, purple-to-blue `"Work, Handled."` CTA, 5-column dark footer.
2. **Authentication & 5-Step Onboarding (`/auth/*`, `/onboarding`):** Deep near-black split canvas (`#0B0C0E` / `#121316`), pink/magenta `F` mark, violet primary CTAs (`#7C3AED`), dynamic right-side contextual showcase for all 9 features (including `Fireflies Fly`), Fred mascot, and **Free-Plan-Safe Step 4** (zero payment fields; `download (6).png` excluded).
3. **2026 Dark Workspace Shell & Dashboard (`/dashboard`, `/integrations`, `/settings`):** Far-left 44px icon rail, 220px secondary sidebar, dismissible top promo bar, header (`3 Free meetings`, `Upgrade`, `Capture v`), `"How can I help you today?"` AskFred composer, 4 exact quick-action cards, bottom `"Meet your Personal Assistant"` bar, `Get started · 0/7` checklist pill.
4. **Meeting Intelligence Detail (`/meetings`, `/meetings/[id]`, `/tasks`):** Channel-filtered dark Meetings Library and **3-column dark Meeting Detail** (Left: `Smart Search`, `AskFred`, `AI Filters`, `Heuristic (Local)` Sentiment, `Speakers` WPM & Talk-Time %; Center: `AI Summary`, `Chapters`, `Action Items`; Right: Editable `Transcript` + bottom pink-accented synchronized playback bar).

## 3. Feature-Oriented Module Layout (`frontend/src/`)

```text
frontend/src/
├── app/
│   ├── layout.tsx                   # Root layout + QueryProvider
│   ├── globals.css                  # Theme tokens
│   └── page.tsx                     # Phase 1 foundation status page (replaced in Phase 2)
├── components/
│   ├── providers/QueryProvider.tsx  # TanStack Query client provider
│   ├── ui/                          # Reusable primitives (Phase 2+)
│   ├── marketing/                   # Phase 2
│   ├── onboarding/                  # Phase 2
│   ├── workspace/                   # Phase 3
│   └── meetings/                    # Phase 5
├── hooks/                           # TanStack Query hooks & usePlaybackSync
└── lib/
    ├── api-types.generated.ts       # Auto-generated from backend/openapi.json
    ├── types.ts                     # Ergonomic re-exports from generated types
    ├── api-client.ts                # Centralized typed fetch wrapper + ApiError
    └── utils.ts                     # Shared utilities
```

## 4. State Ownership Rules

- **Backend-owned data:** TanStack Query only (never duplicated into global Redux/Zustand stores).
- **Shareable filters & timestamps:** URL search params (`?q=...&t=42500`).
- **Playback synchronization:** Dedicated adapter-agnostic `usePlaybackSync` hook supporting overlapping intervals deterministically (tie-break: latest `start_ms`, then lowest `sequence_index`).
- **Ephemeral UI state:** Local React `useState` (modals, collapsible panels, banner dismissal).
