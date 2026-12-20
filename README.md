# THE REVOLUTION NEVER ENDS

**革命永不结束 · JANUS PROTOCOL**  
INITIUM SINE FINE — A BEGINNING WITHOUT END.

A two-player work for Parsons Creative Technology Lab. Two anonymous revolutionaries compose a declaration from shared choices. One is a newspaper editor in 1970 who becomes a constitutional founder; the other is an archive investigator in 2020 who must live with that founding order. The words they choose become the evidence that reveals their fifty-year separation.

This is a fictional political narrative. Janiculum is not a real country; no actual government or political organization is represented. Photographs serve as visual reconstructions. Neither the photographs nor the authored simulation indices establish claims about real political systems.

## Live deployment

**Play online: https://the-revolution-never-ends.netlify.app**

Published and verified on 2026-11-29. The user chose a **new independent Netlify site**. Both the static frontend and the existing Express / `ws` backend run there. The earlier GitHub Pages / Render plan is retained below as an optional alternative, not the active production setup. The parent The Silence of the Sea website is unchanged.

- Netlify site ID: `ed0a098f-d02b-4970-a160-9f57dedc3561`.
- Frontend build: `npm run build`; publish only `dist/`.
- Backend entry: `netlify/server/index.mjs`, exporting the Node HTTP server with its WebSocket upgrade handler.
- Platform runtime: Node.js 24, a single small Netlify Server instance; `netlify.toml` and the entry configuration fix `scale.max` to 1 so both operators share one authoritative room state.
- The browser connects to `wss://the-revolution-never-ends.netlify.app/ws` on the same origin. The server validates that exact production origin.
- Update this existing site with the official Netlify CLI 27.17+:

```bash
netlify deploy --prod --site ed0a098f-d02b-4970-a160-9f57dedc3561 --context production
```

Do not publish to the parent Sea website or create another replacement project. CLI credentials stay in the user's official CLI configuration. No GitHub push or Render account is required for the current deployment.

The production health endpoint and a full two-client WSS game were verified, including rejected third-player access, chat, shared choices, reports, policy effects, the original-declaration reveal and a jointly signed AMENDMENT ending. Rerun with `node scripts/smoke-production.mjs`. This creates only an isolated test room and prints no session tokens.

Rooms remain temporary. Netlify Server may stop when idle, restart or redeploy; export the archive before leaving. Open WebSockets keep the instance active during a game. See [Netlify Server](https://docs.netlify.com/build/server/) and [real-time connections](https://docs.netlify.com/build/server/real-time/).

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm start
```

Open **http://localhost:3030**. Create a session in one browser, then open its invitation in a second browser, private window, or different device. Both operators press Ready. No registration, account, database, paid API, or AI service is required at runtime.

For two devices on the same local network, use the host computer’s LAN address and explicitly allow that exact browser origin:

```bash
ALLOWED_ORIGINS=http://192.168.1.10:3030 npm start
```

Replace the example address with the host computer’s actual address. Both devices open that URL; the server binds to `0.0.0.0` and uses `PORT`, default `3030`. Local HTTP/WS is intended for development. Internet deployment uses HTTPS/WSS.

A room invitation never contains the temporary session token. The token is held in `sessionStorage` and belongs to that browser tab. Reloading the original tab restores the same operator. A new connection using that token replaces the previous connection. Closing the tab or clearing browser storage can lose the identity; a reserved operator seat is not reassigned to an unrelated visitor.

## Play

1. **Comrade:** each of three declaration questions has three preset answers. Either operator can choose or revise an answer. Both approve the final shared declaration.
2. **Victory:** the founder selects a publication law. The investigator sees the archival consequence and clicks a predefined report to transmit. The founder accepts or declines it.
3. **Ownership:** select one of three public/private allocations: 75/25, 50/50, or 25/75. The other client sees updated fictional indices and can send one of three numerical recommendations. Accepting a recommendation applies that exact allocation.
4. **Emergency:** five yes/no powers update the security archive. The investigator sends a predefined concern or a selected archive entry; no written report is required.
5. **Janus:** the investigator discovers and transmits the exact words selected for the original declaration. The fifty-year gap is revealed; both explicitly Continue.
6. **Enemy:** each operator privately selects obedience or continued dialogue. Their combined decisions branch the narrative.
7. **The Second Constitution:** choose one of three versions for each of six articles. Approve or reject the shared articles; changes invalidate every earlier approval and signature. Constitutional safeguards are derived from the selected clauses, not separate overrides. Click to sign as the assigned operator; no typed name is needed.
8. **National Archive:** inspect/export the chosen declaration, policies, selected reports, revision history and signed constitution. Continue to the full-screen 2070 epilogue.

No narrative stage requires a short written answer. The optional chat remains available for free discussion, with three quick-reply buttons for players who prefer not to type. A session code is still needed when joining manually; an invitation link joins automatically. English and Simplified Chinese are independent reading preferences. Selected wording is frozen in the language used at selection and remains unchanged in the original-document reveal and exports; changing reading language translates the option catalogue without rewriting the shared record.

Full-screen photographic staging, the two period themes, role permissions, shared confirmation and deterministic endings remain part of the experience.

## Architecture and trust boundaries

- HTML5, CSS3 and native browser JavaScript modules. No frontend framework or runtime CDN.
- Express serves the local frontend and health endpoint. A native browser `WebSocket` connects to the Node `ws` server at `/ws`.
- `server/rooms.js` owns identity, capacity, current chapter, role permissions, confirmation, editing, secrets, laws, reports and signatures.
- `server/game-state.js` creates a per-role allowlist projection. Before the reveal it omits the other operator’s year/role, complete history, future constitution and secret decisions. The original is sent only to the investigator until transmission.
- `server/outcomes.js` contains deterministic ending rules and authored simulation formulas. No AI interprets players’ free writing or selects an ending.
- Every accepted state change is broadcast separately to each room member. No room list or cross-room state is exposed. The client never chooses its role.
- WebSockets have a 32 KiB maximum message size, per-connection limits of 180 messages / 10 seconds, field-specific length limits, type/range validation, an origin allowlist, and heartbeat/pong checks.
- The temporary 256-bit token authenticates reconnection. It is never sent to the partner, written into history, or included in exported archives.
- User input is always escaped before HTML rendering. Both downloadable formats preserve original writing without executing it. The Node static routes expose only the frontend directories, not server source, lockfiles or configuration.

### Shared choices and concurrent changes

`data/choices.js` is the common bilingual catalogue used by both frontend and server. The client transmits an option ID, question index, expected field version and reading locale. The server validates the ID against that exact question, resolves the wording and policy effect itself, records the choice and broadcasts the shared result. Arbitrary declaration/report/constitution text and custom numeric allocations are not accepted. A forged text, percentage or signature name cannot replace the canonical choice.

Different questions can be answered concurrently. Two changes to the same question from the same previous version cannot silently overwrite each other: the second stale event is rejected and the client asks that player to review the new answer. There are no paragraph locks, typing leases, draft-recovery fields or text editors in this version.

Every required question must be answered before approval. Changing a declaration answer clears both approvals. Changing a constitutional answer increments the document version and clears all article approvals and signatures. Both operators must approve all six articles at the same document version before signing; signatures use the server-assigned operator name. Reports retain the server-resolved text and proposal that were actually sent.

## Deterministic endings

| Branch | Exact condition |
| --- | --- |
| THE STATE | Both obey; existing authority is not classified as concentrated by the rules below. |
| THE DISCONNECTION | One obeys; one continues dialogue. The final account differs by the local choice. |
| THE COLLAPSE | Either operator explicitly ends constitutional negotiation. |
| THE AMENDMENT | Both sign the same approved constitution, with all five safeguards derived from the selected articles enabled. |
| THE LOOP | A signed constitution has a selected clause that removes at least one safeguard; or both obey while existing authority meets the concentration condition. |

Existing authority is classified as concentrated when elections may be postponed without automatic expiry; or publication requires committee authorization while at least two of parliamentary suspension, assembly restrictions and expanded surveillance are enabled. Ownership does not by itself classify an ending. All conditions are authored rules for this work, not universal political judgments.

The five safeguards cover peaceful opposition, an open amendment procedure, independent oversight and expiry of emergency powers, regular competitive transfer of power, and a lawful route to change the political system. Their values are derived from articles II–VI. The interface explains this mapping and the ending rule. The server never tries to infer a political position from free chat.

## Optional alternative: backend on Render

This project is deliberately separate from the parent **The Silence of the Sea** website. It does not use that site’s Netlify identity, source metadata, recordings or production directory. Deploy this folder as the root of a **new repository**; do not upload the containing coursework directory or reuse the old site’s deployment settings.

1. Push this folder’s contents to the GitHub repository intended for JANUS.
2. In Render, create a Blueprint from that repository using `render.yaml`, or create a Node Web Service with **Root Directory: `.` (repository root)**, **Build Command: `npm ci --omit=dev`**, **Start Command: `npm start`**. Deploy from the repository root so both `server/` and the shared `data/choices.js` catalogue are present.
3. Set `ALLOWED_ORIGINS` to the exact Pages origin, for example `https://YOUR-ACCOUNT.github.io` (no repository path and no trailing slash). For multiple approved frontend origins use a comma-separated list. Localhost origins can be explicitly added for QA. Unknown browser origins are rejected at upgrade; with no configured list the server accepts only localhost origins and non-browser development clients.
4. Leave `PORT` to Render. The app listens on its assigned port and exposes `/health`.
5. Wait for deployment to finish, confirm `https://YOUR-SERVICE.onrender.com/health` returns `{"status":"ok","protocol":"JANUS/1"}`, and copy **`wss://YOUR-SERVICE.onrender.com/ws`**.

Use **one server instance**. Rooms are held in process memory and are not coordinated across replicas. A deploy, restart, eviction or prolonged sleep can destroy unexported rooms. Disconnected rooms are removed after twelve hours; at most 500 rooms are retained. The browser retries cold-start connections automatically with bounded exponential backoff, shows connection loss, and preserves shared choices until the server restarts. A public internet service has not been provisioned merely by running the local app.

Official references: [Deploy a Node Express App on Render](https://render.com/docs/deploy-node-express-app), [Render WebSockets](https://render.com/docs/websocket).

## Optional alternative: frontend on GitHub Pages

1. In the JANUS repository, open **Settings → Pages** and select **GitHub Actions** as the publishing source.
2. In **Settings → Secrets and variables → Actions → Variables**, set repository variable **`JANUS_WS_URL`** to the real Render endpoint, for example `wss://YOUR-SERVICE.onrender.com/ws`. This is a public service URL, not a credential.
3. Push to `main` or manually run **Test and publish JANUS frontend**. The included workflow installs dependencies, checks source/assets, runs actual WebSocket tests, builds `dist/`, and publishes that static directory.
4. The workflow refuses to publish without `JANUS_WS_URL`. Its successful Pages deployment output supplies the real frontend URL. No live address is invented or assumed by the source.
5. Open that URL on two different devices, create a session, share its `?room=JANUS-XXXXXXXX` link, and run the full sequence.

All asset and module references are relative, so repository-prefixed Pages URLs work without a framework base-path setting. Build manually with:

```bash
JANUS_WS_URL=wss://YOUR-SERVICE.onrender.com/ws npm run build
```

Upload only `dist/` as the frontend artifact. A local `npm run build` without the variable is allowed for inspection, but such a build uses a same-origin server on Netlify or localhost; other static hosts need an explicit production backend URL. A static-only host cannot run the WebSocket server. Source maps, server files and tokens are not included in the static build.

Official reference: [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification

```bash
npm run check
npm test
npm run build
```

Tests start ephemeral HTTP/WebSocket servers and connect independent clients over real sockets. Coverage includes two ready operators, the rejected third visitor, room isolation, origin rejection, packet/role/chapter validation, simultaneous different-question choices, same-question conflict rejection, stale versions, chat and report sync, allocation recommendations, five emergency fields, hidden identities, exact chosen founding text, sealed choices, reconnect replacement, signing at one version, automatic invalidation and every ending. Renderer tests exercise every act for both roles in both languages, plus ending/epilogue variants and safe rendering of injected HTML.

Browser QA should additionally verify:

- Two devices on the real HTTPS/WSS deployment, including Render cold start.
- Select different questions concurrently; try conflicting answers to the same question.
- Switch only one tab’s reading language and confirm the other tab and exact chosen document remain unchanged.
- Select a predefined report, accept an allocation proposal and see both copies update.
- Refresh the original tab and observe reconnect with the chosen answers preserved.
- Approve six articles, sign once, then select another version of an article: all approvals and signatures must clear.
- Download HTML/JSON and verify selected wording and signatures offline.
- Inspect mobile layout, keyboard access, full-screen photography and reduced motion.

See `QA.md` for the actual validation status of this checkout. Local tests are not evidence of a deployment or a two-physical-device internet test.

## Files

```text
index.html                 single-page shell
css/base.css               print/editorial themes, full-screen photography, responsive/reduced motion
js/app.js                  UI event handling and focus-preserving DOM updates
js/socket.js               native socket lifecycle, reconnect and private token storage
data/choices.js             shared bilingual answer catalogue and structured effects
js/renderer.js             role/chapter-specific screens and HTML escaping
js/chapters.js             bilingual narrative, laws, reports, endings and historical prose
js/i18n.js                 independent language preference and protocol errors
js/archive.js              offline HTML/JSON exports
js/assets.js               uniform image mapping
js/config.js               frontend WebSocket endpoint
assets/                    extracted references, original emblem, detailed provenance
server/server.js           Express, ws, origin checks, limits and heartbeat
server/start.js            standalone local/Render bootstrap
netlify/server/index.mjs    current production Node HTTP/WebSocket entry
netlify.toml                current production build/runtime configuration
server/rooms.js            authoritative rooms, validated choices and game progression
server/game-state.js       state factory, history, safe per-role projections
server/protocol.js         validation helpers
server/outcomes.js         deterministic branches and simulation indices
scripts/                   portable checks and static builder
render.yaml                backend Blueprint
.github/workflows/pages.yml Pages build/test/deploy workflow
```

## External resources, images and AI disclosure

Runtime libraries: [Express](https://expressjs.com/) (MIT), [ws](https://github.com/websockets/ws) (MIT). System font stacks use Helvetica/Arial, Courier New and Georgia; no remote font request or third-party tracking is required.

Photography comes from the **sixteen reference screenshots supplied by the user**, cropped into reusable local WebP assets. These are not newly found original photographs. Original photographers, source URLs and reuse licenses were not supplied and have not been verified. The extracted assets must not be represented as cleared public-domain photographs; obtain rights or replace them with cleared material before public exhibition/distribution. `assets/credits.json` lists every derivation. `assets/README.md` records the substitutions and exact limitations. The blank paper textures are extracted from the supplied blank-paper reference. The Janus SVG emblem is an original code-drawn graphic. All selected document words, signatures and revisions are live HTML, not text baked into an image.

OpenAI Codex assisted with architecture, code, bilingual narrative, tests, asset preparation and documentation. A bounded asset subtask prepared photographic crops and provenance. No generated voice, background music or AI image generation is used. No AI request runs during play, and player chat is not sent to an AI service.

Representative development prompts:

> Build a server-authoritative two-player political narrative using Express and native WebSockets. Never serialize the partner’s year or role before the reveal.

> Preserve all words and punctuation in the founding declaration. Return that exact document as the decisive evidence fifty years later.

> Turn all narrative short answers into preset choices. Validate option IDs on the server, preserve concurrent choices, and require both players to approve the same version.

> Make the photographs full screen; retain paper documents, modernist typography and restrained dark-red interactions.

## Known limits

This is a complete in-memory classroom/exhibition implementation, not a persistent public matchmaking service. There is no account recovery, database, cross-region replication, moderation service, file-blob upload or semantic legal validation. “File transmission” means the authored report/archive documents in the game; arbitrary external attachments are intentionally outside the protocol. Language changes translate interface text, never already selected document wording or transmitted reports. History timestamps are actual server recording times; story dates are fictional. Completion time depends on how long the two players discuss their choices; there is no forced waiting timer. Reference image licenses remain unverified. The current Netlify deployment is verified separately from local checks; the alternative GitHub/Render setup is not provisioned.
