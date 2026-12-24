# CampusLens

**A campus opportunity discovery product, designed around student eligibility, timing and trust.**

CampusLens consolidates internships, hackathons, research, workshops, competitions and fellowships into an accessible, mobile-first discovery experience. The MVP is grounded in customer discovery, prioritisation and competitive feedback from the CampusLens product management case study.

## Try it
- Hosted demo: [CampusLens](https://campuslens-ajinke.nimblebough256.chatgpt.site/?demo=1)
- No real applications are submitted. All visitor opportunities are clearly marked fictional examples.
- A visitor's profile, saves and reminders remain in this browser session. The public demo cannot access the owner database or admin functions.

## Product highlights
- **My Campus Lens:** transparent branch, year and opportunity-type preferences, with an explicit Explore All option.
- **Deadline Radar:** clickable 3-day and 7-day opportunity cutoffs.
- **Decision-ready listings:** eligibility cues, exact IST deadlines, location, stipend and original source for reviewed real opportunities.
- **My Action Queue:** date-ordered saves; deadline groups and in-app reminder controls.
- **Admin mode:** authenticated owner manages reviewed listings, drafts and actual analytics.
- **Research:** [competitor & UI/UX audit](docs/competitor-ux-audit.md), [MVP release notes](MVP-release-notes.md).

## Architecture
Dependency-free JavaScript, semantic HTML, responsive CSS, an ES-module Worker and persistent Cloudflare D1 (SQLite) for the owner-mode backend. Public showcase mode is isolated: visitor API requests can retrieve a synthetic demo catalog only. Its local interactions cannot mutate D1 or access owner records. No personal interview data, runtime credentials, secret values or database records are included in this repository.

## Run locally
Requirements: Node.js 24+ (built-in SQLite), Bash. No npm dependencies needed.
```bash
npm run build
npm test
npm run dev
```
Open the URL printed by the dev server (default `http://localhost:3000/`). Append `?demo=1` for the isolated visitor experience. Local development uses an in-memory SQLite fixture and a local-only mock identity; it does not connect to a production account.

## Deployment
The hosted build bundles static assets into one Worker module and packages the database migrations in `drizzle/`. The hosting platform must provide verified request identity headers, a D1 binding named `DB`, and runtime configuration:
- `ADMIN_EMAIL`: administrator's actual authenticated email, configured as an environment secret.
- `SHOWCASE_MODE=1`: restricts non-owner visitors to isolated demo data and blocks all their server writes.
Use a trusted authentication gateway that injects those identity headers; do not accept spoofable client-supplied identity headers on a public standalone Worker.

## Scope and status
The MVP supports discovery, save/unsave and in-app reminders. Background push, real content sourcing, student pilot and independent usability validation remain pilot work. Application tracking and AI-powered matching are deliberately outside V1. Public feedback informed the Signal Board redesign; no post-redesign conversion or retention improvement is claimed before testing.

## Tests
The API integration tests cover auth, admin-only access, idempotent demo seed, profile isolation, saves, reminders, listing review and archiving, event metrics, and the visitor demo's prohibition on database reads and writes. Browser QA includes onboarding, search, explicit filters, detail view, action queue, notification preference controls and guest save/reload.
