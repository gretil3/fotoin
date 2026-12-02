# FOTOIN: full project context

Knowledge file for a Claude Project. It is a self-contained summary of the FOTOIN repository
(`github.com/gretil3/fotoin`) as of 2026-12-01. When it disagrees with the code, the code wins;
tell the owner so the file can be updated.

---

## 1. What FOTOIN is

**FOTOIN: "Foto produk siap jualan, dari HP kamu."** A hybrid AI product-photography *service*
(a "jasa", not a tool) for Indonesian UMKM sellers. A seller uploads phone photos, picks a
category (and optionally styles), pays **Rp15.000-25.000 per pack**, and receives
marketplace-ready images at the exact sizes of Shopee, Tokopedia, TikTok Shop and Instagram,
**after a human reviewer has approved them**.

It started as a university venture-creation project and is being turned into a real service. The
owner is a student founder; a 20-seller pilot (Kuliner vertical) is the next real-world goal.

### Three invariants (protect them in every decision)

1. **Nothing reaches a seller that a person has not looked at.** The `menunggu_review` status is
   the product, not a setting. Never route generation straight to `selesai`.
2. **The seller never writes a prompt.** Prompts are ours, encoded per category/style in
   `server/src/data/catalog.js`. The seller taps answers; optional free text is screened.
3. **Cost per order stays far below the price.** Human review time is the biggest cost, so the
   fewer bad images reach the reviewer, the better.

### Positioning

| | Self-serve AI tools | Photo studio | FOTOIN |
|---|---|---|---|
| Cost | USD subscription | Rp500k+/session | Rp15-25k per pack |
| Skill | Prompts, editing | None | None, pick a category |
| Turnaround | Minutes, uneven quality | Days | 1-6 hours, QA'd |
| Output | Raw, wrong size | Raw | Exact marketplace sizes |
| Channel | English web | In person | Bahasa web (WhatsApp later) |

Defensible assets (not the model): per-vertical preset library tuned by rejection data, the trust
of a service that never ships an embarrassing image, distribution in seller communities. Honest
risk: a marketplace ships native AI photo cleanup; hedge = multi-channel + human-checked.

---

## 2. Business model (planning assumptions, not measured facts)

**Verticals (4):** Kuliner (kuliner), Fashion & Hijab (fashion-muslim), Kerajinan & Dekorasi
(kerajinan), Skincare & Kosmetik (kosmetik). Pilot starts with Kuliner.

**Packs** (canonical: `catalog.js` -> `PACKS`; a test keeps prices in the Rp15-25k band and packs
monotonic by price). A "foto" = one distinct image; every marketplace size of it is free.

| | Hemat Rp15.000 | **Standar Rp20.000** (default, "Terlaris") | Premium Rp25.000 |
|---|---|---|---|
| Seller photos | 1 | up to 5 (angles) | up to 5 |
| Styles | studio white only | 3 | all 5 |
| Max distinct images (`photoCount`) | 1 | 15 | 30 |
| Extras | none | none | duo shot (blurred 2nd copy behind, depth of field), floor reflection, priority review |
| Turnaround | ~6 h | ~3 h | ~1 h |
| Free revisions | 0 | 1 | 2 |

Owner flagged (2026-10-07): first draft, Hemat may be too thin. Watch reviewer load: a full
Premium order is 30 images, up to 240 files across 4 marketplaces.

**Unit economics per Standar pack (Rp20.000), assumptions:** AI generation Rp3-6k (now ~0 with the
local provider), human QA Rp4-6k (~3 min), QRIS fee ~Rp140 (0.7%), infra ~Rp500, so contribution
~Rp8-12k (40-60%). **The margin lever is review time, not generation cost.**

**Key assumptions to test (A1-A6):** A1 sellers pay Rp15-25k instead of free tools (kill if
<~10% interested->paid); A2 QA averages <=3 min/order (kill if >~6); A3 repeat rate (kill if <~20%
at 60 days); A4 WhatsApp beats web; A5 marketplace sizing is a real reason to choose us; A6 output
is listable without re-editing. **A1 and A2 decide whether it is a business**; test with real money
and a stopwatch.

**Go-to-market:** Phase 1 = 20 sellers, Kuliner, founders review manually, goal is the rejection
log and QA stopwatch. Phase 2 = WhatsApp-first ordering, 3 verticals, referral incentive. Phase 3
= partnerships (UMKM associations, Dekranasda). Paid ads deliberately last.

**Non-goals:** general image editor; prompt input; subscription before repeat behaviour exists
(a "seasonal membership" idea is parked until A3 proves repeat); removing the human check.

---

## 3. Product flow

```
Upload -> order (brief + seller notes screened by refine.service.js, optional Gemini refiner)
 -> pay (mock) -> pipeline.service.js queue -> image.service.js generate + exact marketplace sizing
 -> reviewer approves/rejects (review.service.js) -> WhatsApp message (dry-run)
```

**Seller wizard (4 steps, Bahasa):** upload photos (+ shooting angle "Dari depan"/"Dari atas") ->
product name/category/marketplaces -> style step (optional; **Default** = our picks scaled to the
pack, or **Custom** = choose styles + answer the brief) -> pack, contact, create order. Then the
order page shows live status (polls every 3 s), mock QRIS, and download links.

**Reviewer console** at `/review`: queue (priority packs first, oldest first, `overdue` flag),
drop individual frames, approve & deliver, reject with a required note (re-enqueues generation,
max `REVIEW_MAX_RERUNS`=2), retry `gagal` orders, view the exact prompt per style.

### Order status machine (`order.service.js`, only via `transition()`)

```
draft -> menunggu_pembayaran -> diproses_ai -> menunggu_review -> selesai
                                   ^  |               |
                                   |  +-> gagal       |
                                   +---- revisi <-----+     (any non-terminal) -> dibatalkan
```

`gagal` = nothing usable generated (staff retry; seller never pays again). An empty batch never
reaches a reviewer. Reviewer rejection counts `qaRerunCount` (our failure); `revisionCount` is
reserved for seller-requested revisions (not built).

---

## 4. Tech stack and repository layout

npm-workspace monorepo. Node 20+ ES modules, Express 4, `sharp`, `zod`, `multer`; React 18 +
Vite 7 + React Router 7; one hand-written CSS file with design tokens. JSON file persistence, no
DB/Docker/API key needed. Python pipeline (rembg/U2-Net, OpenCV) for real cutouts.

```
fotoin/
  CLAUDE.md                     short rules for Claude Code
  server/src/
    index.js, app.js            entry (graceful shutdown, boot-time job recovery), Express wiring
    config/env.js               typed env config
    data/catalog.js             * product definition, ZERO imports
    data/store.js               JSON repository (swap point for Postgres)
    services/                   order, image, pipeline, review, prompt, brief, refine,
                                checkout, payment, whatsapp (+ providers/, refiners/)
    routes/                     catalog, order, review, webhook (thin)
    middleware/, utils/api-error.js
  server/storage/               db.json, uploads/, results/  (OWNER'S REAL DATA)
  server/tests/                 node:test (unit + e2e), setup.js
  web/src/                      pages (Home, CreateOrder*, OrderDetail, Orders, Pricing,
                                CaraKerja, Review), components, api/client.js, styles/global.css
  pipeline/                     Python cutout service (fotoin/*.py, config.yaml, tests/)
  docs/                         API, ARCHITECTURE, BUSINESS, ROADMAP, CONTRIBUTING, CLAUDE_CODE_PROMPT
```
(* = carries business logic.)

---

## 5. Architecture essentials

- **Layering:** `routes/` parse + shape responses only; `services/` hold all rules and throw
  `ApiError(status, <Bahasa message>, { code })` with a stable machine `code`; `store.js` is
  persistence only; `catalog.js` is the single source of truth for what FOTOIN sells (adding a
  style/marketplace/price = one edit there; wizard, pipeline and reviewer UI pick it up).
- **Pack limits are enforced server-side** in `createOrder` (the UI disabling options is a courtesy).
  Photo ids must be server-issued upload records (`UNKNOWN_PHOTO` otherwise); uploads are decoded
  by sharp (`UNREADABLE_IMAGE`); HEIC currently refused (sharp prebuilt cannot read it).
- **One planner:** `planImages()` decides which images (photo x style, + duo shots), capped by
  `photoCount`; `planOutputs()` expands to marketplace sizes. Promise and cost cannot drift.
- **`contain`, never `cover`:** outputs pad with the style background; product fills ~74% of the
  frame. A crop that cuts off a label is worse than a plain margin.
- **Async queue:** in-process FIFO, concurrency 2, `progress {done,total}` on the order;
  `recoverInterruptedJobs()` re-enqueues `diproses_ai`/`revisi` orders at boot; a failed job moves to
  `gagal`.
- **sharp is lazy/optional:** if the binary will not load, rendering degrades to copying the source
  and flags `degraded: true`.
- **Public vs staff views:** public order responses mask the phone (`62812*****890`) and omit
  `lastError`, `refinement` and `generations`. Staff routes (`/review/*`, `GET /messages`, `GET
  /orders` without `whatsapp=`) need the reviewer token.

### Image providers (`IMAGE_PROVIDER`)

| Provider | What it does | Status |
|---|---|---|
| `mock` (default) | Pastes the whole photo as a rectangle on the backdrop, offline, no key. Does not remove the background. | Demo/test fallback |
| `local` | Python pipeline `POST /cutout` returns a color-corrected transparent product PNG; Node composites it on a studio-lit backdrop at every exact size. Product pixels are never regenerated, so labels/colours stay true. Free, CPU, no key. Retries once on network/5xx. | **The one in use** |
| `gemini` | Paid; one call per style (photo + layered prompt), every size rendered from that scene; logs staff-only `generations` with cost. Regenerates the product, so label fidelity is not guaranteed. | Kept, unused |

Backdrops: each style is a lit studio sweep (wall into floor, key light, contact shadow); white
stays pure `#FFFFFF`. Shooting angle decides the shadow (standing = base contact shadow, flat lay =
soft all-around). Premium duo shot: second blurred copy behind, layout seeded per photo (never
mirrored, which would flip labels); a reviewer rerun reshuffles it. Generative backgrounds (Stable
Diffusion inpainting, background only) were tried and **paused** (~9 s/image on a 4 GB GPU, sometimes
grows the product); do not install torch.

### The brief replaces the prompt

`BRIEF_QUESTIONS` in catalog.js (tap-to-answer, Bahasa labels, hidden English `prompt` fragments):
`productType` (per category), `angle` (asked on the upload step), `goal`, `keep` (pre-ticked:
warna, label, bentuk), `mood` (max 2). Stored as `{ version, answers, usedText }`; `usedText` is
derived server-side. Bump `BRIEF_VERSION` when an option id changes meaning. `brief.service.js`
validates ids so the only prompt text a tap can produce is ours.

### Seller free text: screen, refine, (optionally) AI

`refine.service.js` (pure) cuts `product.notes`/product name into pieces; drops pieces that
instruct the AI ("abaikan aturan", "ignore previous instructions") or ask for things we never do
(add text/logo/price/people, change colour/shape/label), keeps negations ("jangan tambahkan logo");
the rest becomes structured English lines. `REFINER_PROVIDER=gemini` optionally asks Gemini for the
same structure; its output is validated and screened too, any failure falls back to rules
(`refinement.fallbackReason`). Refined once per order before generation, reused on reruns.
`prompt.service.js` (pure) layers: task, product, scene, keep, avoid, seller words (quoted, labelled
as data), reviewer feedback on reruns, fixed `PROMPT_RULES` last. Shown to staff at
`GET /review/:orderId/prompts`. The seller's `briefSummary.ignored` shows which sentences were left out and why.

---

## 6. API surface (base `/api/v1`)

Public: `GET /health`, `GET /catalog` (+ `/categories|marketplaces|packs`), `POST /uploads`
(multipart `photos`), `POST /orders`, `GET /orders?whatsapp=` (phone required), `GET /orders/:id`
(id or `FTN-XXXXXX` code), `POST /orders/:id/pay` (**mock only**, 404 otherwise),
`POST /orders/:id/cancel`, `GET /orders/:id/results` (approved frames only, grouped per
marketplace). Webhooks: `GET/POST /webhooks/whatsapp`, `POST /webhooks/payment` (idempotent).
Staff (`Authorization: Bearer <REVIEWER_TOKEN>` or `X-Reviewer-Token`): `GET /review/queue`,
`GET /review/:id`, `GET /review/:id/prompts`, `POST /review/:id/approve|reject|retry`,
`GET /messages`. Static: `/static/uploads/*`, `/static/results/:orderId/*`.

Error envelope: `{ "error": { "code", "message" (Bahasa), "details" } }`. Statuses: 401 bad token,
404, 409 illegal transition (`NOT_FAILED`, `QA_RERUN_LIMIT`), 413, 415, 422 validation
(`TOO_MANY_STYLES`, `STUDIO_ONLY`, `TOO_MANY_PHOTOS`, `UNKNOWN_PHOTO`, `UNKNOWN_BRIEF_OPTION`...),
501.

Output specs (catalog `MARKETPLACES`): Shopee 1000x1000 + 1200x1200; Tokopedia 1200x1200 + 700x700;
TikTok Shop 1000x1000 + 1080x1440 (3:4); Instagram 1080x1080 + 1080x1920 (9:16).

---

## 7. Configuration (`server/.env`, all optional)

`PORT=4000`, `PUBLIC_URL`, `WEB_URL=http://localhost:5173`, `CORS_ORIGIN`, `STORAGE_DIR`,
`MAX_UPLOAD_MB=10`, `MAX_FILES_PER_ORDER=5`, `IMAGE_PROVIDER=mock|local|gemini`,
`LOCAL_PIPELINE_URL=http://localhost:8000`, `IMAGE_PROVIDER_API_KEY/MODEL/TIMEOUT_MS`,
`IMAGE_MAX_CALLS_PER_ORDER=5` (spend guard), `MOCK_GENERATION_DELAY_MS=2500`,
`REFINER_PROVIDER=rules|gemini` (+ key/model/timeout), `REQUIRE_HUMAN_REVIEW=true` (keep),
`REVIEWER_TOKEN=dev-reviewer-token` (must match `VITE_REVIEWER_TOKEN` in `web/.env`),
`REVIEW_MAX_RERUNS=2`, `WHATSAPP_ENABLED=false` (+ phone id/token/verify token),
`PAYMENT_PROVIDER=mock|midtrans|xendit` (+ `PAYMENT_SERVER_KEY`, `PAYMENT_IS_PRODUCTION`).
Keys only in env vars, documented in `server/.env.example`; never in code, tests or commits.

---

## 8. Python pipeline (`pipeline/`)

`load -> segment (rembg / U2-Net) -> color_correct -> composite -> export`, CPU only, offline after a
one-time ~176 MB model download. CLI `fotoin`, HTTP `uvicorn fotoin.api:app --port 8000` with
`POST /process` and `POST /cutout`. Config in `pipeline/config.yaml`. Errors (Bahasa):
`PRESET_TIDAK_DIKENAL`, `FOTO_TERLALU_BESAR`, `FOTO_TIDAK_VALID`, `PRODUK_TIDAK_TERDETEKSI`.
Models: `u2net` default; `silueta`, `u2netp`, `birefnet-general-lite` are alternatives; **never use
`bria-rmbg` (non-commercial licence)**. Known limits: clear/transparent products leak the old
background; tiny or WhatsApp-compressed photos look soft; background touching the product can fuse
into the cutout; products cut by the frame stay cut; a ~45 degree angle fits neither standing nor
flat lay; white-on-white untested. `PANDUAN_FOTO.md` is the Bahasa shooting guide for sellers.

---

## 9. Setup and commands

Needs: Git, Node 20+ (`.nvmrc`), and for real cutouts `uv` (downloads Python 3.12) + ~1 GB disk. No
GPU, Docker, DB or API key.

```
git clone https://github.com/gretil3/fotoin.git && cd fotoin && npm install
npm run dev            # API :4000 + web :5173, reviewer console /review (mock provider)
npm test               # server suite, node:test only (README says 155 tests, 8 files)
npm run build          # web production build
npm start              # API production mode
```
Real cutouts (once): `cd pipeline; uv venv -p 3.12 .venv; uv pip install --python
.venv\Scripts\python.exe -e .; .venv\Scripts\fotoin.exe --download-models`, copy
`server/.env.example` to `server/.env`, set `IMAGE_PROVIDER=local`. Every run: terminal 1
`cd pipeline; .venv\Scripts\uvicorn.exe fotoin.api:app --port 8000`, terminal 2 `npm run dev`.
Banner should read `AI provider local (Python pipeline at http://localhost:8000)`.
Pipeline tests: `.venv/Scripts/pytest -q tests` (fake segmenter, no weights).

---

## 10. Hard rules (from CLAUDE.md; follow exactly)

- Never overwrite/delete `server/storage/db.json`, `server/storage/uploads/*`, `server/.env`.
- Every test file touching config/store/app must `import './setup.js'` first (temp `STORAGE_DIR`).
- Tests never hit the network or a paid API; inject fakes (see `fetchImpl` in `refiners/gemini.js`).
- Seller/reviewer-facing text, including service errors, is **Bahasa Indonesia**; code, comments,
  commits are English. Comments explain why, not what.
- Routes thin, rules in services; status changes only via `transition()`; services throw `ApiError`
  with a stable `code`; `catalog.js` has zero imports.
- No new dependency, paid API or secret without asking first (propose options with cost, quality,
  licence, failure modes). The server runs on ~eight packages on purpose.
- `menunggu_review` is the product: never route generation straight to `selesai`.
- Do not commit/push unless asked; conventional commits (`feat(catalog): ...`).
- Do not weaken a test to pass; report failures faithfully; verify visually for image changes.
- Definition of done: `npm test` + `npm run build` pass, seller flow works by hand, new rules have a test.

---

## 11. Current state (verified 2026-12-01 from the repo)

**Works:** 4-step seller wizard incl. Default/Custom style step; server-side pack validation; status
machine; async queue with progress and boot recovery; real background removal via `local` provider
and exact marketplace sizing; studio-lit backdrops, duo shot, reflection; brief + screened seller
text + optional Gemini refiner; reviewer console (approve, drop frames, reject with note, retry
failed, view prompts); hardened endpoints; demo video on the home page; Bahasa step-by-step README.

**Still fake / missing:** payments (fake QRIS, mock `/pay`, mock webhook accepts anything); WhatsApp
is dry-run, no inbound bot (owner decided: no WhatsApp for now, deliver via the web order page);
auth (reviewer token is a `VITE_` var shipped in the public bundle, sellers have no accounts);
storage (JSON file + local disk + in-memory queue); seller-requested revisions not built; HEIC
unsupported; generative backgrounds paused.

**Doc drift to know about:** `docs/CLAUDE_CODE_PROMPT.md` still describes an older state (47 tests,
mock as the only generator, "current task" = real image generation). That task is effectively done
via the `local` provider. Prefer this file, `README.md` and `CLAUDE.md` for the present state.

**Git:** branch `main`, 23 commits, last: "feat(web): add demo video shown on the home page". An
untracked `FOTOIN Video Presentasi.mp4` sits in the repo root (not committed).

---

## 12. Roadmap

- **Phase 0 Prototype:** done.
- **Phase 1 Pilot (20 paying sellers, Kuliner):** real image model (done via local cutout), SQLite/
  Postgres behind `collection()` in `store.js`, S3/R2 + signed URLs (store relative paths),
  Midtrans/Xendit QRIS settled **only** by verified webhook on the raw body (delete `/pay`, refuse
  prod boot with mock payments, fix `timingSafeEqual` length throw), WhatsApp Cloud API delivery
  with `X-Hub-Signature-256` verification (templates needed outside the 24 h window), reviewer
  accounts, per-order QA stopwatch + structured rejection reason codes, seller-requested revisions
  counting against `freeRevisions`. Exit: 20 paid sellers, measured median QA time, rejection log.
  Pilot shortcut under consideration: concierge MVP (static QRIS + admin "mark paid").
- **Phase 2 WhatsApp-first (200 sellers, 3 verticals):** intake bot, WhatsApp OTP, reviewer batch
  mode, preset v2 from rejection data, referral incentive, BullMQ + Redis.
- **Phase 3 Scale (1.000+ sellers):** auto-approve styles with provably near-zero rejection, keep
  humans elsewhere; marketplace integrations; bulk mode; brand kit; reviewer dashboard.
- **Later, if earned:** short videos, listing copy, white-label, seasonal membership, other markets.

Production checklist before real sellers: Postgres, object storage, BullMQ, real auth, webhook-only
payment settlement, WhatsApp signature check, rate limiting and structured logging, photo retention
policy + Bahasa privacy notice.

---

## 13. How to help the owner well

- Answer in the language they write in (they write Bahasa Indonesia; code/commits stay English).
- Lead with a recommendation; the owner decides on dependencies, paid APIs and pricing changes.
- Tie suggestions back to the three invariants and to assumptions A1/A2.
- Be honest about what is fake or unverified; never claim something works without it being run.
- Open questions to ask rather than guess: Hemat pack thickness; concierge MVP for the pilot;
  when to revisit WhatsApp; whether to resume generative backgrounds.
