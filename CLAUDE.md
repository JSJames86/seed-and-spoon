# Seed & Spoon — Platform Index

## Stack

Next.js 15 (App Router) · Supabase (Auth + Postgres + RLS) · Tailwind CSS · Vercel edge deployment · Resend (transactional email) · Stripe (donations)

Package manager: **npm**. (Not Bun — Bun had compatibility conflicts with this Next.js setup. Some stray Bun-era files/docs may still be in the repo pending cleanup; npm is the source of truth.)

## Repository layout

```
app/                    Pages and API routes (App Router)
components/             React components by domain
data/                   Data-driven configs (assessment domains, form sections)
lib/                    Shared utilities (Supabase clients, SpoonAssist engines)
supabase/migrations/    Ordered SQL migrations (applied via Supabase MCP)
supabase/seed.sql       Seed data for local dev
public/                 Static assets, sitemap
emails/templates/       Resend email templates
```

## Environment

See `.env.example`. Required: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`.

Build: `npm run build` · Dev: `npm run dev` · No test suite yet (SpoonAssist has `__tests__/spoonassist/`).

---

## Backend systems

### 1. Participant Survey (5 Loaves pilot)

Tracks food security, dietary diversity, and program satisfaction across three phases (baseline → weekly check-in → endline) with Likert scales and conditional branching.

| Layer | Path |
|-------|------|
| Migration | `supabase/migrations/20260617100001_create_five_loaves_survey.sql` |
| API | `app/api/surveys/route.js` |
| Page | `app/survey/page.jsx` |
| Components | `components/survey/{SurveyPage,BaselineSurvey,WeeklyCheckin,EndlineSurvey}.jsx` |

**Tables:** `survey_responses` · **Views:** `survey_metrics` (computed baseline→endline deltas)

---

### 2. Intake Enrollment (family intake)

Family-level enrollment with household composition, per-child dietary/texture/medical needs, Big 9 + sesame allergen matrix (severity: I/A/S), delivery logistics, SNAP/WIC eligibility, and auto-calculated caloric needs.

| Layer | Path |
|-------|------|
| Migration | `supabase/migrations/20260617100002_create_five_loaves_intake_enrollment.sql` |
| API | `app/api/enrollment/route.js` |
| Page | `app/enrollment/page.jsx` |
| Components | `components/enrollment/{IntakeEnrollmentPage,IntakeEnrollmentForm,AllergenMatrix}.jsx` |

**Tables:** `household_enrollments`, `household_children`, `allergen_flags` · **Views:** `kitchen_allergen_summary` (production label render), `severe_allergen_households`

---

### 3. Board Governance Assessment

Anonymized self-assessment across 9 governance domains with 36 rated statements (SD/D/A/SA/DK), free-text reflections, and action planning. Responses keyed by `respondent_token` with no joinable identity.

| Layer | Path |
|-------|------|
| Migration | `supabase/migrations/20260617100003_create_board_governance_assessment.sql` |
| API | `app/api/governance/route.js`, `app/api/governance/assess/route.js` |
| Pages | `app/governance/assess/page.jsx`, `app/governance/dashboard/page.jsx` |
| Components | `components/governance/{AssessmentForm,ResultsDashboard,AdminPanel}.jsx` |
| Data config | `data/boardAssessment.js` — 9 domains, 36 statements, text prompts |

**Tables:** `assessments`, `assessment_invites`, `assessment_responses`, `assessment_ratings`, `assessment_texts` · **Views:** `assessment_statement_results` (rating distribution + favorable_share + needs_attention flags), `assessment_participation`

**Domains:** mission, roles, composition, finance, fundraising, ED partnership, compliance, meetings, community

**Anonymity boundary:** `assessment_invites` holds `board_member_id`; `assessment_responses` holds only `respondent_token`. No join path exists by design.

---

### 4. Volunteer Onboarding (v2 architecture)

Per-role eligibility model. `volunteers.status` = account lifecycle (invited → in_progress → submitted → active → needs_info). `volunteer_role_assignments.eligibility_status` = per-role (pending | eligible | restricted | denied). A volunteer can be active with some roles eligible while others remain pending.

| Layer | Path |
|-------|------|
| Migrations | `supabase/migrations/20260617100004_create_volunteer_onboarding_system.sql` (v1, superseded) |
| | `supabase/migrations/20260617100005_volunteer_onboarding_v2_architecture_review.sql` (v2) |
| API | `app/api/volunteer/onboard/route.js` — invite, submit, status, role eligibility, bg check, driver, notes |
| | `app/api/volunteer/onboard/guardian/route.js` — independent guardian consent |
| | `app/api/volunteer/onboard/hours/route.js` — hours logging, verification, court-ordered letters |
| Pages | `app/volunteer/onboard/page.jsx`, `app/volunteer/onboard/guardian/page.jsx`, `app/volunteer/admin/page.jsx` |
| Components | `components/volunteer/{OnboardingForm,VolunteerAdminPanel}.jsx` |
| Data config | `data/volunteerOnboarding.js` — form sections, status flow, eligibility statuses, hours purposes |

**Tables (18):** `volunteers` (altered), `volunteer_roles`, `volunteer_role_assignments`, `volunteer_role_preferences`, `volunteer_hours_purpose`, `volunteer_hours_log`, `verification_letters`, `volunteer_guardian`, `volunteer_accommodations`, `volunteer_emergency_contacts`, `volunteer_availability`, `volunteer_languages`, `volunteer_notes`, `volunteer_audit_log`, `volunteer_driver_verification`, `volunteer_minor_id`, `volunteer_consents`, `volunteer_background_check`

**Views:** `volunteer_review_queue`, `volunteer_hours_summary`

**Seeded roles (5):** packing, kitchen, driving, outreach, admin — each with metadata flags: `requires_driver_verification`, `requires_background_check`, `allows_minors`, `requires_food_safety_ack`

#### Key design decisions

- **Per-role eligibility replaces wholesale status gating.** Role assignments computed at submit time based on role metadata: requires bg check → pending, requires driver → pending, minor + !allows_minors → restricted, otherwise → eligible.
- **Guardian consent is independent.** On submit, Resend emails the guardian a unique `consent_token` link. The guardian's page captures IP, timestamp, and consent version from the guardian's own click. Not a self-checkbox.
- **Background check stores outcome only.** Per-component tracking (CHRI/SOR/CARI), each with its own status. `cleared` is derived when all components clear. Never store raw criminal history, registry detail, or CARI content.
- **Auto-upgrade:** When bg check clears → child-access role assignments upgrade. When guardian consents → minor's pending role assignments upgrade.
- **Court-ordered hours:** Only an authorized staffer may mark verified. Verification letter is a legal document — accuracy is non-negotiable.
- **Driver verification:** NJ-licensed only. DO-21A notarized authorization + DO-21 abstract. Org pulls the record; no self-upload.
- **Audit log:** Immutable, append-only. RLS: insert + read for service_role, read for authenticated. No update, no delete.
- **Accommodations/disability data:** Voluntary, confidential. Framed as "what helps you / what to avoid," never a diagnosis.

---

### 5. 5 Loaves Weekend Meals campaign page

Public fundraising page for the 5 Loaves pilot (25 children, 15 weekends, 375 kits at $50 each = $18,750 Phase 1 food goal).

| Layer | Path |
|-------|------|
| Page | `app/campaigns/five-loaves/page.jsx` (static route, overrides `[slug]`) |
| Final copy | `docs/campaigns/five-loaves-pilot-page-copy.md` (approved source text) |
| Copy + config | `data/fiveLoavesCampaign.js`: all copy, the `LAUNCH` gates (`launched`, `schoolNameApproved`), and `LIVE_PROGRESS` (weekly combined totals, edited by staff) |
| Totals | `lib/campaignTotals.js`: server-only sum of completed, non-in-kind donations by `campaign_id` |
| Causes card | `app/causes/page.jsx` (shown only when `LAUNCH.launched`) |
| Seed row | `supabase/migrations/20261107100003_seed_five_loaves_campaign.sql` (seeded `active` so it shows in the campaigns list) |

**Attribution:** `/donate?campaign=<slug>` → checkout metadata `campaign` → webhook resolves the slug to `donations.campaign_id`. An unknown slug records the gift unattributed and never drops it.

### 6. Formula Supplement Pilot campaign page

Supplemental weekend infant formula for 5 to 10 babies over the same 15 weekends as 5 Loaves. Goal = cans x `price_per_can_cents` + shipping + tax.

| Layer | Path |
|-------|------|
| Page | `app/campaigns/formula-supplement-pilot/page.jsx` (noindex unless the row is `active`) |
| Copy + defaults | `data/formulaSupplementCampaign.js` (fallback config if the DB row is unreachable) |
| Budget config | `campaigns.config` jsonb. The `campaigns_apply_can_goal` trigger recomputes `goal_cents`/`goal_amount` when config changes. A null price means "goal pending". |
| Migration | `supabase/migrations/20261107100004_campaign_config_and_formula_pilot.sql` (row seeded `draft`) |
| Causes card | `app/causes/page.jsx` (shown only when the row is `active`) |

**Shared campaign parts:** `components/campaigns/{CampaignProgress,CampaignGiftOptions,CampaignPrivacy,CampaignFooter}.jsx`, `data/campaignShared.js`. Campaign pages enter the sitemap (`next-sitemap.config.js`) only while their row is `active`.

### 7. Impact Engine (`/impact`)

Three layers, all live: where New Jersey is (need), where Seed & Spoon is (org totals), where we can go (projections: "Our path" vs. "What it takes, together"), plus the unrestricted-gift calculator and a data dictionary.

| Layer | Path |
|-------|------|
| Page | `app/impact/page.tsx` (server, hourly ISR) → `components/ImpactEngine.tsx` |
| Sections | `components/impact/{NeedSection,OrgSection,GiftAllocation,DataDictionary,ui}.tsx` |
| Model + data | `lib/impactEngine/{model,allocation,data}.ts` |
| Policy + dictionary | `data/giftAllocationPolicy.js` (30/60/10, board-approved), `data/impactEngineDictionary.js` (every metric: definition, source, status) |
| Database | `need_estimates` (public read), `impact_org_snapshot()` (SECURITY DEFINER, aggregates only), `donations.is_test` |
| Tests | `npm run test:impact` (Node 22+ built-in test runner) |

**Rules:** every number carries one of five statuses (Projected, Estimated, Actual, Pending verification, Not yet measured). Missing data shows "Not yet measured", never 0. $5 per meal-equivalent is a **food** cost; never call it "fully loaded". Restricted (campaign) gifts are never pooled into the 30/60/10 allocation. Public pages read aggregates only.

---

## Operational documents

| Document | Location | Notes |
|----------|----------|-------|
| Capability statement | `public/documents/seed-and-spoon-capability-statement.pdf` | Org overview for funders/partners |
| Planted With Purpose | `public/documents/seed-and-spoon-planted-with-purpose.pdf` | Public long version of the name philosophy / theory of change (donors, volunteers, partners); linked from About `#planted-with-purpose`. Short copy in `data/plantedWithPurpose.js`. Internal foundational version is not published |
| Research paper | `public/documents/SeedAndSpoon ModernizingHungerRelief 2026.pdf` | Zenodo DOI: 10.5281/zenodo.20299779 |
| Windfall readiness doctrine | `public/documents/windfall-readiness-doctrine.docx` | Board-facing ethos for a large unrestricted gift (official text); upload to the Admin CRM Document Library (`governance` category, `board` access) via `/admin/documents` |
| Windfall readiness — staff version | `public/documents/windfall-readiness-if-good-news-comes-staff.docx` | Plain-language companion for team/volunteers ("If Good News Comes"); upload to Admin CRM Document Library (`governance` category, `staff`+ access) |
| Windfall readiness — comms templates | `public/documents/windfall-readiness-communications-templates.docx` | Pre-drafted announcement messages (internal, donor tiers, partners, press), referenced by the doctrine's Stakeholder Communications domain; upload to Admin CRM Document Library (`governance` category, `staff`+ access) |
| Food safety waiver | `app/legal/food-waiver/page.jsx` | Good Samaritan Act, allergen risks, emergency procedures |
| Non-discrimination | `app/legal/non-discrimination/page.jsx` | Title VI/IX, Section 504, ADA, NJ LAD |
| Privacy policy | `app/legal/privacy/page.jsx` | Data retention: 7yr donations, 3yr volunteers |
| Donor privacy | `app/legal/donor-privacy/page.jsx` | PCI-DSS via Stripe, tax doc retention |
| Cookie policy | `app/legal/cookies/page.jsx` | Strictly necessary + analytics + third-party |
| Terms of service | `app/legal/terms/page.jsx` | Site use, program participation, liability |

---

## Security and data handling

- **RLS on every table.** Service role for writes; authenticated for reads where appropriate. Audit log has no update/delete policies.
- **Token-based public forms.** Onboarding, guardian consent, and survey forms validate a signed token before rendering. No authenticated session required for form submission.
- **Sensitive data isolation.** Accommodations, background check outcomes, and guardian consent records are in separate tables with tighter RLS. Background checks store pass/fail only.
- **Anonymized governance.** Assessment responses cannot be joined back to board member identity by design.
- **Allergen severity tracking.** Per-child, per-allergen, with kitchen-facing summary views for production labels.

---

## Conventions

- API routes use `action` field in POST body for multi-operation endpoints (e.g., `invite`, `submit_onboarding`, `update_status`)
- Data-driven form configs live in `data/` — roles, assessment domains, and form sections are defined there, not hardcoded in components
- Migrations are numbered `YYYYMMDDHHMMSS_*` and applied via Supabase MCP `apply_migration`
- Components follow `components/{domain}/{ComponentName}.jsx` pattern
- All sensitive admin actions write to the relevant audit log
