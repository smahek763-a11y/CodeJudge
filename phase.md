# phases.md — Implementation Roadmap

Each phase has a clear exit criterion: don't move to the next phase until the current one is genuinely working, not just "mostly there."

---

## Phase 0 — Foundations (no features yet)
**Goal**: skeleton that runs, nothing user-facing.

- Set up backend project structure, DB (PostgreSQL), and run initial migrations for `users`, `problems`, `test_cases`.
- Set up authentication (login/signup, JWT or session-based), with `role` field (`student`/`teacher`).
- Set up basic frontend shell with routing and login flow.
- Set up Redis + job queue (Celery/BullMQ/RQ) — no jobs yet, just confirm a worker can pick up a dummy job.
- Pull/build minimal Docker sandbox images for your initial languages (e.g., Python, JavaScript) and confirm you can `docker run` a "hello world" inside them with `--network none` and resource limits.

**Exit criteria**: a user can sign up, log in, and you can manually enqueue and process a dummy background job. Docker sandbox images run in isolation with correct flags.

---

## Phase 1 — Code Submission & Grading (Modules 1 & 2)
**Goal**: the core deterministic loop works end-to-end, no AI yet.

- Build Problem List + Problem Detail pages with a code editor (e.g., Monaco).
- Implement `POST /submissions` → store row with `QUEUED` status → enqueue grading job.
- Implement Grading Worker: pull job → spin up Docker container per test case (or per submission, running all test cases inside one container invocation) → enforce memory/CPU/time/pids limits → capture stdout/stderr/exit code → compare to expected output → compute score/verdict.
- Implement `GET /submissions/{id}` and `GET /submissions/{id}/results` for polling and displaying results.
- Implement Submission History page.
- Add teacher-only `POST /problems/{id}/testcases` to seed test cases (include some `is_hidden=true`).

**Exit criteria**: a student can submit code, see it graded correctly against visible and hidden test cases, with infinite loops/timeouts/crashes handled gracefully (correct verdicts, no worker crashes, no host resource exhaustion). Submission history is accurate and persists across sessions.

---

## Phase 2 — AI Code Feedback (Module 3, first Gemini integration)
**Goal**: add the first LLM touchpoint, fully isolated from grading.

- Set up Gemini 2.5 Flash API access (API key, LangChain `ChatGoogleGenerativeAI` wrapper).
- Build `AIFeedbackService`: assemble prompt (problem statement + code, clearly delimited), request structured JSON output (readability/complexity/best-practices/optimization fields).
- Trigger this service automatically after grading completes (Module 2 → Module 3 handoff), as an async job — do not block the grading response on this.
- Implement post-call validation: schema check, fallback message if malformed/failed.
- Store result in `ai_feedback` table; expose via `GET /submissions/{id}/ai-feedback`.
- Display feedback in the frontend alongside grading results.
- Add rate limiting on this endpoint/trigger.

**Exit criteria**: every graded submission reliably gets AI feedback within a few seconds, displayed cleanly, with a safe fallback if Gemini fails or returns malformed output. Confirm AI feedback can never alter `score`/`verdict` (these fields are untouched by this phase's code paths).

---

## Phase 3 — Doubt Board (Module 4)
**Goal**: student-facing doubt posting and browsing, no AI yet.

- Build `Doubt` model/table and `POST /doubts`, `GET /doubts`, `GET /doubts/{id}`.
- Build Doubt Board page (list/search/filter) and Doubt Detail page.
- Build "Ask a Doubt" form (title, description, optional code snippet, optional problem link).
- Add input sanitization for rendering (prevent stored XSS in descriptions).
- Add rate limiting on doubt creation.

**Exit criteria**: students can post and browse doubts; no AI or teacher workflow involved yet — this phase is purely CRUD + display, kept deliberately simple before layering AI on top.

---

## Phase 4 — AI Answer Generation (Module 5)
**Goal**: second Gemini integration, output withheld from students.

- Build `AIAnswerService`: assemble prompt from doubt content, request structured/plain-text draft answer from Gemini 2.5 Flash.
- Trigger automatically (async job) on doubt creation.
- Store result in `ai_answers` with status `PENDING_REVIEW` — enforce at the API layer that non-teacher roles can never fetch `draft_content` while status is `PENDING_REVIEW`.
- Apply Gemini safety settings / basic moderation check before even queuing for teacher review.
- Add rate limiting on this trigger path.

**Exit criteria**: every doubt reliably gets a draft answer within a few seconds, correctly hidden from students, confirmed via direct API testing that the `GET /doubts/{id}/answer` endpoint returns nothing (or a "pending" placeholder) for student callers while status ≠ `APPROVED`.

---

## Phase 5 — Review Workflow (Module 6)
**Goal**: close the loop with teacher approval.

- Build Teacher Review Dashboard: list of `PENDING_REVIEW` answers, oldest-first.
- Implement `POST /reviews/{answer_id}/approve`, `/edit`, `/reject`, enforced as teacher/admin-only server-side.
- On approve (with or without edit): update `ai_answers.status`, `doubt.status`, write a `review_logs` entry.
- Update Doubt Detail page to show the approved answer once published; show "pending" state otherwise.
- Add notification (in-app at minimum) to the student when their doubt is answered.
- Handle concurrent-review edge case (two teachers opening the same item — use a "claimed by" flag or optimistic locking).

**Exit criteria**: full doubt loop works end-to-end — post doubt → AI drafts → teacher reviews → approved answer appears publicly, with a complete audit trail in `review_logs`.

---

## Phase 6 — Security Hardening & Polish
**Goal**: tighten everything before wider rollout.

- Full authorization audit: every endpoint re-checked for correct role enforcement (see `rules.md`).
- Rate limiting review across all endpoints, especially Gemini-calling ones and submission/doubt creation.
- Prompt injection test pass: deliberately craft adversarial code/doubt inputs and confirm the system degrades safely (bad text output, never bad actions).
- Docker sandbox stress test: fork bombs, infinite loops, huge stdout output, memory bombs — confirm all are contained and don't affect the host or other jobs.
- Load test the queue/worker layer under concurrent submissions.
- Add structured logging + basic monitoring/alerting on worker failures and Gemini API errors.
- UI polish pass on all dashboards (Student: history, doubt board; Teacher: review queue, problem management).

**Exit criteria**: system survives adversarial testing (bad code, bad prompts, concurrent load) without host compromise, data leakage, or unreviewed AI content reaching students.

---

## Phase 7 (Optional / Future) — Enhancements
Not required for v1, but worth flagging for later:
- Similar-doubt detection (embeddings-based search) to reduce duplicate doubts.
- LangGraph-based multi-step doubt answering (retrieve related doubts → draft → self-critique → finalize).
- Plagiarism detection across submissions.
- Regeneration flow for rejected AI answers with teacher notes fed back into the next prompt.
- Analytics dashboard on AI approval/edit/rejection rates to continuously improve prompts.