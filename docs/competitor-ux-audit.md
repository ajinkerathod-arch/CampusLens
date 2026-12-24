# CampusLens — Competitor & UX research
**Product:** CampusLens | **Decision:** Improve the existing V1 | **Research date:** 24 December 2026

## Executive conclusion
CampusLens should be a **campus opportunity desk**, not a generic job board. Students should be able to answer three questions from the same surface: **Does this fit my profile? When does it close? Where did the listing come from?**

The differentiation is the combination of campus context, transparent eligibility cues, source provenance and a deadline-ordered action queue spanning internships, hackathons, workshops, competitions, research and fellowships. No one feature is claimed to be unique, and no impact is claimed before student testing.

## Method and limits
Compared Unstop, Internshala and LinkedIn Jobs as direct alternatives; Handshake and Devfolio as adjacent UX benchmarks; and WhatsApp/Telegram and placement notices as the current JNTU workflow. Reviewed first-party product docs, application-store reviews and public student discussions. Dates are included where identifiable. Individual reviewers describe personal experiences; these are directional observations, not representative statistics, evidence of systemic defects or allegations of fraud. Actual feature behavior is distinguished from reported feedback. Reviewed against the existing CampusLens PRD, not a new product scope.

## 1. Unstop — closest multi-category student competitor
**What works:** Wide variety of internships, hackathons and competitions. An Android review dated 17 Dec 2026 praises the range and ease of use. A real listing separates registration and submission cutoffs in IST.
**What doesn't:** An Android review dated 22 Dec reports floating banners disrupting scroll/taps and Back navigation. An October 23 reviewer reports lost streak progress. An Indian iOS reviewer found requirements, eligibility and submission steps unclear despite liking the inventory.
**Response:** Keep breadth, omit banners and streaks, prioritize explicit fit, exact deadlines and the next action; maintain Back navigation state. Differentiate registration cutoffs from later submission milestones when source data supports them.
**Sources:** [Google Play reviews](https://play.google.com/store/apps/details?gl=IN&hl=en&id=com.dare2compete.app) · [India App Store reviews](https://apps.apple.com/in/app/unstop/id1601170365) · [Example hackathon listing](https://unstop.com/hackathons/data-sprint-20-anveshan-nie-1807080/amp)

## 2. Internshala — closest internship specialist
**What works:** Practical filters for internship type/profile, location, work mode and stipend/compensation. An Android review dated 20 Nov 2026 describes prompt interview responses. Other review/discussion accounts describe simple filtering and successful outcomes.
**What doesn't:** A 7 Dec Android reviewer describes repeated listings, poor responses and alleged requests for paid training. This is one person's account, not proof of platform-wide fraud. An iOS reviewer describes difficulty reaching help during a time-sensitive issue. Internshala has official suspicious-listing guidance.
**Response:** Keep compensation visible (or explicitly not listed), and surface original source plus external apply destination. Avoid claiming that an external click is a submitted application. Deduplicate verified real listings and provide a staffed reporting workflow for the pilot.
**Sources:** [Google Play reviews](https://play.google.com/store/apps/details?gl=IN&hl=en&id=com.internshala.app) · [India App Store reviews](https://apps.apple.com/in/app/internshala-internships-jobs/id6630386544?platform=iphone&see-all=reviews) · [Applicant discussion](https://www.reddit.com/r/Indiajobs/comments/1u9x5ep/which_portals_actually_work/) · [Official safety guidance](https://internshala.com/blog/how-to-spot-fake-companies-at-internshala/)

## 3. LinkedIn Jobs — broad professional incumbent
**What works:** Employer context and professional reach, job alerts with controls, saving and tracking. A job seeker in an India-facing discussion reported a successful marketing hire after a lengthy process.
**What doesn't:** Late-2026 feedback reports inconsistent AI results and difficulty finding date controls, with some senior jobs appearing for internship queries. Official AI-search help acknowledges work to restore filters and improve relevance. Verification is tied to company/poster information, not a guarantee of a role's availability.
**Response:** Deterministic keyword search, visible/removable filters, explicit scope switching, result counts and preserved search state. Never silently widen eligibility or introduce opaque match scores.
**Sources:** [Official job alerts](https://www.linkedin.com/help/linkedin/answer/a511279) · [Official job tracker](https://www.linkedin.com/help/linkedin/answer/a8684146) · [AI-search guidance](https://www.linkedin.com/help/linkedin/answer/a6889044/) · [Verification description](https://www.linkedin.com/help/linkedin/answer/a1497886) · [User discussion](https://www.reddit.com/r/linkedin/comments/1xnjy73/forcing_ai_search_is_the_worst_business_decision/) · [India applicant discussion](https://www.reddit.com/r/Indiajobs/comments/1u9x5ep/which_portals_actually_work/)

## 4. Handshake — campus UX benchmark (not established JNTU competitor)
**What works:** College-specific opportunities, major filters, curated school collections and deadline sort. Several US students describe finding campus roles or internships.
**What doesn't:** An iOS review dated 11 March 2025 reports repeatedly searching the university and seeing some listings late; this is an anecdote, not a measured platform-wide lag. Employer response feedback is mixed. Handshake clarifies school approval is not a universal legitimacy guarantee.
**Response:** Campus context should persist without retyping a college name. Make source review distinguishable from an eligibility or institutional endorsement guarantee. Deadline sorting already exists elsewhere; CampusLens combines it with branch/year clues and a multi-category queue.
**Sources:** [Campus search](https://support.joinhandshake.com/hc/en-us/articles/234759088-Search-for-On-Campus-Positions-in-Handshake) · [Search documentation](https://support.joinhandshake.com/hc/en-us/articles/218693408-Searching-for-Jobs-and-Internships) · [App Store review](https://apps.apple.com/in/app/handshake-jobs-ai-work/id1220620171) · [Approval guidance](https://support.joinhandshake.com/hc/en-us/articles/1500006016422-How-do-employers-get-approved-at-my-school) · [Student discussion](https://www.reddit.com/r/UMBC/comments/1r35jc0)

## 5. Devfolio — focused hackathon benchmark
**What works:** Purpose-built event lifecycle, distinct application/RSVP/submission actions and countdowns for events.
**What doesn't:** A BTech student described confusion about how organizers selected candidates after completing the apparent required steps. The concern is selection visibility, not an established product bug.
**Response:** Explain the next step and who owns it: an external organizer runs the selection, and CampusLens does not submit applications or promise eligibility/acceptance. Model registration versus submission cutoffs later when the admin can capture both accurately.
**Sources:** [Hackathon modes](https://guide.devfolio.co/docs/guide/participating-in-hackathons/hackathon-modes) · [Application workflow](https://guide.devfolio.co/docs/guide/participating-in-hackathons/applying-to-online-with-application-review-hackathons) · [Student discussion](https://www.reddit.com/r/Btechtards/comments/1ixtmez)

## 6. WhatsApp, Telegram and placement notices — real campus alternatives
**What works:** Familiar, fast forwarding and existing group reach. JNTUH UCESTH recognizes authorized WhatsApp groups as one channel of official information. A public student community advertises multi-category updates via WhatsApp.
**What doesn't:** A JNTUH UCESTH placement cell notice warns about impersonation through messages, email and phone. A public JNTUH updates channel mixes academic updates and other posts; this does not establish that authorized groups are unreliable. CampusLens's original customer discovery separately identifies late information, lack of centralization and repeated forwards.
**Response:** Make a source-linked card and precise deadline the canonical artifact. Messaging can distribute the link, but it is not a substitute for verifying the source. Avoid implied university endorsement or private-group scraping.
**Sources:** [JNTUH UCESTH placement-cell notice](https://www.linkedin.com/posts/training-placement-cell-jntuh-ucesth_jntuhucesth-trainingandplacementcell-placements-activity-7462365868140920832-ZCRl) · [Public Telegram channel example](https://t.me/s/jntuh?after=4304) · [Student community discussion](https://www.reddit.com/r/Indian_Academia/comments/1uhutlh/looking_for_internship_training_opportunities/)

## 7. UX decision log
| Priority | Evidence-driven change | Status |
| --- | --- | --- |
| P0 | My Campus Lens: persistent branch/year/interest preferences with a clear reason each listing is shown; Explore all stays an explicit choice. | Built |
| P0 | Deadline Radar: clickable counts for the next 3 and 7 days, calculated from stored deadlines in active scope. | Built |
| P0 | Decision-ready cards: employer, title, branch/year match evidence, compensation, location, exact IST cutoff and prominent save. | Built |
| P0 | Source-first detail: source domain, reviewed status and truthful demo distinction; external apply handoff and no acceptance guarantee. | Built |
| P0 | Predictable search: visible removable filter chips and result count; switch tabs or return from a detail without losing query and filters. | Built |
| P0 | My Action Queue: deadline-grouped saved list, closed items separate, individual reminders accessible directly on cards. | Built |
| P0 | No promotional banners, streaks, fake recommendation percentages, fake urgency or claims of successful applications. | Built |
| P1 | Real content ingestion, source-check timestamps, canonical-source deduplication and broken-link reporting. | Pilot backlog |
| P1 | Registration vs submission milestones, team size and explicit action types when source provides them. | Pilot backlog |
| P1 | Background push, quality/review operations, moderation/reporting and real student feedback loop. | Pilot backlog |
| V2 | Full application tracker, employer status, AI matching or in-app application. | Out of V1 |

## 8. Visual direction: CampusLens Signal Board
Ownable visual language: deep midnight navigation, cobalt and translucent cyan lens motif, quiet surfaces, calm typography, amber/red urgency only where meaningful, and no distracting promotional content. The interface adapts between desktop and mobile. Visual emphasis follows a student's actual decision sequence: scope → deadline → fit → source → save/apply.

## 9. Validation hypothesis
Run a comparative test with 5–8 JNTU students across branches. Ask them to find one matching opportunity, identify its deadline without opening the external source, save two and identify the earliest one, and correctly explain what “source reviewed” and “demo” mean. Record completion rate, time, eligibility errors, deadline interpretation, save/recall and whether filters were retained. Compare against the original MVP. The North Star remains unique weekly students taking a meaningful save/apply-link action; actual applications are not counted unless verified separately.

The redesign passed local API regression and browser workflow checks. This is a qualitative research-led UI iteration, not evidence yet of improved student conversion. The private portfolio release uses fictional demo opportunities; the real JNTU pilot still needs verified content and launch decisions.
