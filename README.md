# LearnWise AI — Adaptive Learning Mentor

A full-stack implementation of LearnWise AI: goal-first ("backward learning") course
roadmaps, a skill knowledge graph, an AI Learning Doctor, a career "what if?" simulator,
and a live dashboard — built from the Stitch UI export plus the master backend prompt,
and aligned against the 16-document spec pack (PRD, SRS, API Spec, DB Design, etc).

## Stack
- **Frontend**: the Stitch-exported Tailwind pages, wired to the backend with a small
  vanilla-JS API client (`frontend/public/assets/js/api.js`) — no build step required.
- **Backend**: Node.js + Express + Mongoose (MongoDB), JWT auth with refresh tokens,
  rate limiting, and an OpenAI-backed Learning Doctor service with rule-based fallback.

## Run it
```bash
cd backend
npm install
cp .env.example .env      # edit MONGODB_URI, JWT_SECRET, OPENAI_API_KEY (optional)
npm run seed               # loads sample courses, skills, jobs, projects
npm start                  # serves API on /api/v1 AND the frontend at http://localhost:5000
```
Requires a MongoDB instance (Atlas or local `mongod`). Without `OPENAI_API_KEY` set,
the Learning Doctor falls back to rule-based diagnosis/fix-plan generation.

## Demo Credentials
To log in and explore the application directly, use the following pre-registered credentials:
- **Email**: `demo@example.com`
- **Password**: `password123`

## Pages
`learnwise_ai_landing_page.html` → `_register.html` / `_login.html` → `_onboarding.html`
→ `_dashboard.html`, `_learning_path.html`, `_skill_knowledge_graph.html`,
`_career_simulator.html`, `_learning_doctor.html`, `_skill_radar.html`.

Each page keeps its original Stitch visual design and additionally renders a "live
data" panel/section that calls the real API (dashboard metrics, generated learning
path, skill graph nodes, simulation results, doctor diagnosis, trending skills).

## Spec alignment (per the 16-document pack)
The Project Overview's own MVP scope (§6, "in scope: MVP + core differentiators")
matches what's implemented here: onboarding, skill gaps, backward learning path,
skill graph, adaptive roadmap, Learning Doctor, multiple-path generation, dashboard.
Explicitly **out of scope this phase** per the docs: native mobile apps, payments,
live instructor sessions, multilingual UI, and live third-party job-market APIs
(seeded/mocked demand data is used instead) — none of these were built, by design.

Backend contract changes made after reviewing the API Spec / SRS docs:
- **Rate limiting** fixed to 100 requests/minute (NFR-009) — was 15-minute window.
- **JWT refresh tokens** (NFR-006): `POST /auth/refresh`, `POST /auth/logout` added;
  register/login now return a `refreshToken` alongside the access token.
- **GDPR deletion** (NFR-012): `DELETE /profile` removes the user + profile.
- **Endpoint aliases added** to match the API Spec's exact paths, alongside the
  original master-prompt paths (both work):
  - `POST /onboarding/goal`, `/onboarding/clarify`, `/onboarding/profile`, `/onboarding/complete`
  - `GET /skillgraph`, `/skillgraph/node/:id`, `/skillgraph/path/:from/:to`, `/skillgraph/gaps`
  - `POST /career/simulate`, `GET /career/projection`, `/career/jobprospects`
  - `GET /recommendations/courses|projects|resources`, `POST /recommendations/feedback`
  - `GET /dashboard/progress|skills|doctor|paths` (sub-resources of the aggregated `/dashboard`)
  - `GET /profile/gaps`, `GET /profile/skills`
  - `GET /dontlearn/exclusions`
- Error responses now include `error: { code, message }` (per API Spec §10) alongside
  the existing `success`/`message` fields the frontend already reads, so nothing broke.

## Not implemented (explicitly deferred, per docs' own "Future Scope" / out-of-scope lists)
- MongoDB Atlas Vector Search embeddings for course similarity (Doc 07 §5, Doc 16 §10)
- Redis caching layer (NFR-024)
- Live third-party job-market API integration (seeded `JobMarketData` used instead)
- The remaining ~13 UI/UX-spec screens beyond the MVP set (e.g. standalone Skill
  Assessment quiz screen, Course Details, Milestone Tracker, Settings) — the MVP
  screens cover their functionality via the dashboard/path/skills pages instead.

See `backend/README` inline comments and each service file for feature-to-requirement
mapping (e.g. `backwardLearningService.js` → FR-001, `learningDoctorService.js` → FR-009).
