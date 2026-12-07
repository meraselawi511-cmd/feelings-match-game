# Feelings Match Game

An Arabic-first, child-safe emotional learning game with optional English, five free levels of ten open stages each, an interactive tutorial, spoken emotion names, and non-punishing practice.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/feelings-match-game/src/Journey.tsx` — stage screens, session state, Web Audio engine, tutorial, stars, reward chests, parent gate, and routes for the album, companion, and calm corner.
- `artifacts/feelings-match-game/src/features/KidsExtras.tsx` — interactive sticker album, star-funded companion outfits, and sensory calm corner.
- `artifacts/feelings-match-game/src/features/ParentReportCard.tsx` — game-practice emotion summary with PNG download and WhatsApp sharing.
- `artifacts/feelings-match-game/src/journey-data.ts` — ten activities per main level and collectible sticker definitions.
- `artifacts/feelings-match-game/src/journey-en.ts` — English text for all five levels, stages, and stickers; answer identifiers match the Arabic source.
- `artifacts/feelings-match-game/src/journey-progress.ts` — local progress persistence; all five levels and all their stages remain open.
- `artifacts/api-server/src/routes/parent.ts` — math-gated parent chat using Replit AI Integrations and a five-message testing allowance per server-side session.
- `artifacts/feelings-match-game/src/game.css` — Arabic RTL stage journey, soft pastel/teal responsive layout, and reduced-motion rules.
- `artifacts/feelings-match-game/public/emotions/` — pre-generated Arabic and English AI voice clips for the eight emotion labels.
- `artifacts/feelings-match-game/src/index.css` — base typography and shared theme styles.
- `artifacts/feelings-match-game/vite.config.ts` — artifact-aware Vite configuration.

## Architecture decisions

- Core gameplay is client-side: stage ratings and claimed stickers persist in versioned localStorage on this device, without accounts or tracking. The separate parent AI assistant needs a network connection.
- Settings save a separate Arabic/English preference locally, switching labels and document direction; stage progress is shared across languages.
- Emotion labels use pre-generated AI voice clips, played when an emotion is selected (and on opening a face-recognition stage when browser autoplay allows). Each has a replay control; sound can be muted. The sound-matching level still generates its simple melodies with Web Audio.
- Two helps are tracked for the whole session; simulated ad rewards are deliberately separate from the free-help allowance.
- Level 5 uses shuffled step cards and collects all three taps before grading the emotional sequence.
- All five levels and all fifty stages are permanently free and open in this version. There is no checkout, subscription, or paywall. Do not add paid access without a new explicit request.
- Stages 5 and 10 award optional one-time collectible stickers after completion. A simple server-checked math gate controls the parent dashboard; it is not secure authentication.
- Parent AI chat uses only aggregate device-local stage and star totals as progress context, with no names or game question text; its five-message test limit is enforced in an in-memory server session and resets if the API restarts. The chat calls Replit AI Integrations and uses credits; it offers general guidance, not diagnosis.
- The ten existing chests supply the album's ten designated stickers; album placement and companion purchases are stored separately on this device. Outfit spending uses a local balance derived from earned stars minus purchases, without reducing saved stage ratings or earned-star totals.
- The calm corner is silent by default and plays soft synthesized bubble sounds only after a user action. It respects reduced-motion settings.
- The parent report groups rated emotion-recognition questions from levels 1–3 into practiced with confidence, needs more practice, and not yet explored. These game scores are not a clinical assessment. Image sharing uses the device's native share sheet when file sharing is available; otherwise it downloads the PNG and opens a WhatsApp text-share link for manual image attachment.

## Product

Children learn emotion recognition and regulation across fifty open stages: facial clues, social stories, listening, healthy responses, and three-step emotional sequences. Arabic or English spoken emotion names, a visual tutorial, calm colors, stage maps, star ratings, and collectible stickers support accessible shared play. A parent-gated dashboard shows progress and provides limited AI-assisted SEL guidance.

## User preferences

- Keep the experience child-safe, sensory-friendly, Arabic-first, free of flashing animations, and encouraging rather than competitive. Make sound optional but easy to replay.

## Gotchas

- Run the web artifact through its managed workflow so `PORT` and `BASE_PATH` are provided.
- Keep audio initialization attached to a visible user action; browser autoplay policies can suspend or block audio outside a gesture.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
