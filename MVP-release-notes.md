# CampusLens V1 — MVP release notes
Source: CampusLens PM Portfolio on Notion (provided by Ajinke Rathod).

## Delivered
- Four-step editable/optional onboarding, branch/year/interests.
- Personalized feed, category chips, explicit filter application (branch/year/type/deadline), keyword search, relevance/deadline/newest sort and pagination.
- Opportunity details, linked source and external Apply CTA for real reviewed listings, save/unsave, sticky CTA, clear empty states.
- Persistent student preferences, bookmarks and per-listing in-app reminder preferences via Cloudflare D1.
- Notification inbox: newly matching opportunity cap of one per day; reminders for saved opportunities within 72h and 24h when the app is visited.
- Administrator: curate verified opportunities or keep as unpublished drafts, archive listings, inspect event counts and weekly acted-on users.
- Mobile-first stylesheet responsive to desktop; hosted ChatGPT sign-in, role checks and per-user isolation.

## QA
- Local API integration test exercised authentication, authorization, idempotent demo catalog, onboarding, saves, per-user isolation, deadline reminders, marking notices read, verified listing workflow, archive, event analytics, invalid source handling.
- Browser walkthrough verified branch/year/interests, profile completion, two matching opportunities, detail view, bookmark persisted after reload, keyword search, explicit filter apply and no-results state, admin listing dashboard, actual event analytics.
- Production deployment confirmation is reported separately; end-user sign-in on the private deployment may require their own session.

## Not yet delivered
- V1 pilot readiness: actual approved catalog of verified opportunities, student invitation/access policy, background push delivery, mobile-device testing, load tests and privacy/retention review.
- Application tracker, in-app application, company profiles, community, resume builder, AI matching: deliberately outside V1 as specified in the case study.
- Demo listings are fictional and clearly marked. Their dates are illustrative; no external applications are enabled. Live analytics track actual MVP events, not the simulated case-study numbers. Apply button clicks are not confirmed submissions.
