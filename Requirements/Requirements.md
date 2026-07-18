# Product & Technical Specification: Linkshaper (POC)

**Status:** Ready for implementation
**Audience:** Claude Code (implementation agent, run from VS Code)
**App name:** Linkshaper
**Domain:** linkshaper.com

---

## 1. Overview

A Linktree-style SaaS where users create a public profile page listing links to their social accounts and other URLs. Users authenticate, customize a page at a unique URL, and share that URL (and an auto-generated QR code) with their audience.

**POC scope:** Google auth only, single "Member" tier (free), full link management, basic customization, basic click analytics.
**Explicitly deferred (see §11):** Facebook/Email auth, Business/Pro tier features, custom domains, detailed analytics.

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui (Radix-based, unstyled-by-default — pairs well with a custom Tailwind theme) |
| Auth + DB + Storage | Supabase (Postgres, Supabase Auth, Supabase Storage) |
| Hosting | Vercel |
| Local dev | Next.js dev server + Supabase CLI (local Postgres/Auth/Storage emulation) |
| Unit testing | Vitest + @testing-library/react |
| QR generation | `qrcode` (client-side, canvas/SVG, no server storage) |

---

## 3. Architecture Summary

- **Rendering:** App Router with a mix of Server Components (data-fetching, public profile pages) and Client Components (dashboard forms, drag-drop reordering, theme picker, QR display).
- **Auth:** Supabase Auth (`@supabase/ssr`) with Google OAuth provider. Session stored in cookies, validated in `middleware.ts` to protect `/dashboard/*` routes.
- **Data access:** Supabase client (anon key) on the client for user-scoped reads/writes under RLS; server-side Supabase client (also anon key + user session, NOT service role) for SSR reads. Service role key is reserved for trusted server-only operations (e.g., admin scripts), not used in normal request paths.
- **Public profile pages** (`/[username]`) are rendered server-side for SEO/OG tag support, revalidated on demand (or short ISR window) since links change infrequently relative to views.
- **Click tracking** is a lightweight increment (Postgres RPC function or Server Action) called from the public page on link click — fire-and-forget, not blocking navigation.

---

## 4. Data Model (Supabase Postgres)

Uses relational tables for core entities, with `jsonb` columns for flexible/evolving data (theme config, feature flags) — giving NoSQL-style flexibility where it's actually useful, without giving up relational integrity where it matters (uniqueness, foreign keys).

### 4.1 `plans` (reference table — scaffolding for future tiers)

```sql
create table plans (
  id text primary key,              -- 'member' | 'business' | 'pro'
  name text not null,
  link_limit integer,                -- null = unlimited
  price_cents integer default 0,
  features jsonb default '{}',       -- flags for future gating, e.g. {"custom_domain": false}
  created_at timestamptz default now()
);

insert into plans (id, name, link_limit, price_cents, features) values
  ('member', 'Member', 10, 0, '{}'),
  ('business', 'Business', null, 0, '{}'),  -- price TBD, not sold yet
  ('pro', 'Pro', null, 0, '{}');            -- price TBD, not sold yet
```

Only `member` is functional in the POC. `business`/`pro` rows exist so the schema and gating logic don't need to change shape later — just unlock features and set real prices.

### 4.2 `profiles` (1:1 with `auth.users`)

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,                   -- Supabase Storage path
  theme jsonb default '{
    "accent_color": "#000000",
    "background": "solid",
    "button_style": "rounded"
  }',
  plan_id text not null default 'member' references plans(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index profiles_username_idx on profiles (lower(username));
```

- Username: 3–30 chars, lowercase letters/numbers/hyphens/underscores only, enforced via check constraint + app-level validation.
- Reserved usernames (config constant, not DB-enforced): `admin, api, login, logout, signup, dashboard, settings, pricing, about, contact, terms, privacy, help, support, blog, app, www, auth, callback, static, public, assets, root, superuser, test, null, undefined`.

### 4.3 `links`

```sql
create table links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  url text not null,
  label text,                        -- optional override; falls back to detected platform name
  platform text default 'generic',   -- 'instagram' | 'x' | 'youtube' | 'tiktok' | 'linkedin' | 'github' | 'generic' | ...
  position integer not null,
  is_active boolean default true,
  click_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index links_profile_id_idx on links (profile_id, position);
```

- `platform` drives which icon renders; detection is a pure function (`detectPlatform(url): Platform`) run client-side when a link is added/edited — testable in isolation.
- Click tracking is a denormalized counter (sufficient for "basic total count per link" per scope decision). A future `link_clicks` event table (timestamp, referrer, user-agent) is the natural upgrade path for detailed analytics — not built now.
- Link limit (10 for `member`) enforced both client-side (disable "add link" UI) and server-side (RLS or a check in the insert Server Action) — never trust client-only enforcement.

### 4.4 Row-Level Security

```sql
alter table profiles enable row level security;
alter table links enable row level security;

-- Profiles: owner can read/write their own row; anyone can read public-facing fields
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- Links: owner has full CRUD; public can read active links for any profile
create policy "Active links are viewable by everyone"
  on links for select using (is_active = true);

create policy "Owners can view all their own links"
  on links for select using (auth.uid() = profile_id);

create policy "Owners can manage their own links"
  on links for insert with check (auth.uid() = profile_id);

create policy "Owners can update their own links"
  on links for update using (auth.uid() = profile_id);

create policy "Owners can delete their own links"
  on links for delete using (auth.uid() = profile_id);
```

Note: public `select` on `profiles` currently exposes all columns. Before launch, consider a `public_profiles` view exposing only `username, display_name, bio, avatar_url, theme` to avoid ever leaking anything sensitive added to `profiles` later.

### 4.5 Supabase Storage

- Bucket: `avatars` (public read, authenticated write, path convention `{user_id}/avatar.{ext}`).
- Client-side crop/resize before upload (keep files small; suggest max 2MB, square crop).

---

## 5. Feature Requirements

### 5.1 Marketing site (public, unauthenticated)

- **Landing page (`/`):** Hero section (generic headline/subhead + illustrative visual), primary CTA ("Create your page" → sign-up/Google auth), secondary nav links, social proof placeholder section, footer (placeholder legal links: Privacy, Terms — can be stub pages).
- **Pricing page (`/pricing`):** Blank/placeholder for POC — just a page shell with "Pricing coming soon" and a CTA back to sign-up. Route and nav link should exist now so it's a trivial fill-in later.
- Fully responsive, matches the "clean, modern, Apple-like" design direction (see §7).

### 5.2 Authentication

- Google OAuth via Supabase Auth (`signInWithOAuth({ provider: 'google' })`).
- Post-auth redirect: if the user has no `profiles` row yet, route to a one-step onboarding screen to claim a username (live-checked availability via debounced query); otherwise route to `/dashboard`.
- `middleware.ts` protects `/dashboard/*`; unauthenticated visitors are redirected to `/login`.
- Sign-out clears session and redirects to `/`.
- Provider abstraction: structure the auth call/config so adding Facebook and Email/password later is additive (new provider buttons + Supabase dashboard config), not a rewrite.

### 5.3 Dashboard — Link management (`/dashboard`)

- List of the user's links in order, with drag-and-drop reordering (persists `position` on drop).
- Add link: input a URL → `detectPlatform()` auto-suggests platform/icon + default label; user can override label; save.
- Edit link: change URL/label, toggle `is_active` (hide without deleting).
- Delete link (with confirmation).
- Enforce the 10-link cap for `member` plan: show remaining count, disable "add" at the limit with an upsell-flavored (but non-functional for POC) message like "Upgrade to add more."
- Each link row shows its `click_count`.

### 5.4 Dashboard — Profile settings (`/dashboard/settings`)

- Avatar upload (crop, upload to Storage, update `avatar_url`).
- Display name and bio (short text, character-limited, e.g. 150 chars).
- Username change (subject to same validation/availability check as onboarding; changing it changes the public URL, so confirm before saving).
- Theme/color picker: accent color (swatch picker or hex input), background style (e.g., solid/gradient — keep the option set small for POC), button style (e.g., rounded/square/pill). Stored in `profiles.theme` jsonb.
- Live preview of the public profile page reflecting current settings before saving (nice-to-have; acceptable to ship as "preview updates on save" if time-constrained).

### 5.5 Public profile page (`/[username]`)

- Server-rendered. 404 (styled, on-brand) if username doesn't exist.
- Renders avatar, display name, bio, and active links in order, styled per the owner's theme.
- Each link click: increments `click_count` via a Server Action/RPC, then navigates (new tab) to the target URL. Do not block navigation on the tracking call.
- **Open Graph / meta tags** via `generateMetadata`: `og:title` (display name), `og:description` (bio), `og:image` (avatar, with a sensible fallback default image if none set), plus standard `twitter:card` tags. Dynamic OG-image generation (`@vercel/og`) is a nice future upgrade but not required for POC — static avatar as `og:image` is sufficient.
- **QR code:** generated client-side (`qrcode` library) encoding the profile's public URL, rendered as SVG/canvas, with a "Download PNG" button. No server storage — always current, zero infra cost.

---

## 6. Non-Functional Requirements

- **Security:** RLS on all tables (see §4.4); never expose the service role key to the client; validate all user input server-side even when also validated client-side (link limits, username format, URL format).
- **Performance:** Public profile pages should be fast (server-rendered, minimal client JS beyond the click handler); images served via Next.js `Image` with Supabase Storage as the source.
- **Accessibility:** Semantic HTML, sufficient color contrast even with user-chosen accent colors (consider auto-contrast-checking text-on-accent, or constrain the picker to a curated palette rather than a fully open color wheel — recommend the latter for POC simplicity).
- **Responsive:** Mobile-first; the public profile page in particular is primarily viewed on mobile (shared via bio links, QR scans).

---

## 7. Design Direction

"Clean, modern, Apple-like":
- Generous whitespace, restrained color palette (neutral base + a single accent color per user's theme on public pages; a consistent brand accent on the marketing/dashboard chrome).
- Clear typographic hierarchy (system font stack or Inter), no more than 2 font weights per screen beyond bold/regular.
- Subtle shadows/borders over heavy skeuomorphism; rounded corners consistent with the "button_style" theme options.
- Motion used sparingly and purposefully (e.g., link reorder animation, button press feedback) — not decorative.

---

## 8. Testing Requirements

Per your requirement, **all local (pure/utility/business-logic) functions get unit tests** — not just a "some coverage" goal. This includes at minimum:

- `detectPlatform(url)` — platform detection logic, one test per supported platform + generic fallback + malformed URL handling.
- Username validation (`isValidUsername`, reserved-word check, format/length rules).
- Link-limit enforcement logic (pure function taking plan + current count → allowed boolean).
- Theme config validation/defaults merging.
- Any URL normalization/sanitization helpers (e.g., ensuring `https://` prefix, stripping tracking params if you choose to do that).
- Slug/URL builders (constructing the public profile URL, QR payload URL).

**Framework:** Vitest, colocated as `*.test.ts` next to the function under test (e.g., `lib/utils/detect-platform.ts` + `lib/utils/detect-platform.test.ts`). Server Actions and API-route handlers that contain non-trivial logic should have that logic extracted into pure functions so it's testable without spinning up the full request context; the thin Server Action wrapper itself doesn't need exhaustive unit coverage.

**Out of scope for POC (but worth flagging for later):** component/integration tests (Testing Library) and end-to-end tests (Playwright) covering the full auth → onboarding → link management → public page flow.

---

## 9. Project Structure (proposed)

```
/app
  /(marketing)
    layout.tsx
    page.tsx                    # landing page
    /pricing/page.tsx           # placeholder
  /(auth)
    /login/page.tsx
    /auth/callback/route.ts     # Supabase OAuth callback
    /onboarding/page.tsx        # claim username, first run only
  /(dashboard)
    layout.tsx                  # protected, checks session
    /dashboard/page.tsx         # link management
    /dashboard/settings/page.tsx
  /[username]
    page.tsx                    # public profile, generateMetadata
    not-found.tsx
  layout.tsx
  globals.css
/lib
  /supabase
    client.ts                   # browser client
    server.ts                   # server client (SSR)
    middleware.ts
  /utils
    detect-platform.ts
    detect-platform.test.ts
    username.ts
    username.test.ts
    link-limits.ts
    link-limits.test.ts
    theme.ts
    theme.test.ts
/components
  /marketing (Hero, CTA, PricingPlaceholder, Footer)
  /dashboard (LinkList, LinkRow, LinkForm, ThemePicker, AvatarUpload)
  /profile (ProfileView, LinkButton, QrCodeCard)
  /ui                            # shadcn/ui primitives
middleware.ts
/supabase
  /migrations                    # SQL migration files, checked into repo
```

---

## 10. Environment & Deployment

### Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=            # http://localhost:3000 locally, https://linkshaper.com in production
```

Service role key is intentionally excluded from the normal request path per §3; if a future admin task needs it, store it as `SUPABASE_SERVICE_ROLE_KEY` and only reference it in isolated, clearly-marked server-only scripts.

### Local development

Developed via VS Code + Claude Code, targeting a local Supabase stack (no need to touch the hosted project until deployment).

1. `supabase start` (Supabase CLI) — spins up local Postgres/Auth/Storage.
2. Apply migrations: `supabase db reset` (or `supabase migration up`) against the local instance.
3. Configure a local Google OAuth client (or use Supabase's local auth test helpers) — document the redirect URI (`http://localhost:3000/auth/callback`) in the Google Cloud Console.
4. `npm run dev` — Next.js dev server against local Supabase.
5. `npm run test` — Vitest.

### Production deployment

- Vercel project connected to the GitHub repo; env vars set in Vercel dashboard (pointing at the production Supabase project).
- Supabase production project: run committed migrations via `supabase db push` (or CI pipeline) rather than editing schema by hand in the dashboard.
- Google OAuth production redirect URI added in Google Cloud Console: `https://linkshaper.com/auth/callback`.
- Vercel preview deployments: either point at the same Supabase project (fine for a POC with low risk) or a separate staging Supabase project if you want isolation — flagging as a decision to make once you're closer to needing real preview data isolation, not blocking for now.

---

## 11. Explicitly Out of Scope for POC

- Facebook and Email/password auth (structure the auth layer so these are additive later — see §5.2).
- Business and Pro tier feature *functionality* (the `plans` table and `plan_id` scaffolding exist; no paid features are actually built or gated beyond the Member link cap).
- Detailed analytics (time-series clicks, referrer/device breakdown) — current scope is a denormalized total-click counter per link.
- Custom domains.
- Dynamic OG image generation (`@vercel/og`) — static avatar-as-preview-image is the POC baseline.
- Component/E2E test coverage (Testing Library / Playwright) — POC testing scope is unit tests for pure functions only, per §8.

---

## 12. Suggested Build Order

1. Project scaffold: Next.js + TypeScript + Tailwind + shadcn/ui, Supabase client setup, env config, local Supabase CLI running.
2. Database migrations: tables, RLS policies, seed `plans`.
3. Auth: Google OAuth sign-in/out, middleware route protection, session handling.
4. Onboarding: username claim flow with live availability check.
5. Dashboard: link CRUD, drag-and-drop reordering, platform auto-detection, link-limit enforcement — with unit tests for the extracted pure functions as each is built.
6. Profile settings: avatar upload, bio/display name, theme picker.
7. Public profile page: rendering, OG metadata, click-tracking increment.
8. QR code component on the public page (and/or dashboard for easy sharing).
9. Marketing site: landing page, pricing placeholder, nav/footer.
10. Deployment: Vercel project + production Supabase project + Google OAuth production credentials.

---

*End of specification.*