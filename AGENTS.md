# JANUS PROTOCOL — independent project

This folder is a new, separate project explicitly requested by the user. It is not an update to the parent The Silence of the Sea website.

- Production target: the NEW Netlify site `the-revolution-never-ends`, explicitly chosen by the user on 2026-11-29.
- Live URL: https://the-revolution-never-ends.netlify.app
- Site ID: `ed0a098f-d02b-4970-a160-9f57dedc3561`. Reuse this exact site for updates.
- Frontend: `npm run build`, publish `dist/`. Backend: Netlify Server, entry `netlify/server/index.mjs`, preserving Express + `ws`.
- Netlify requires Node.js 24 or later. Keep `scale.max = 1` because room state is in memory.
- Deploy with `netlify deploy --prod --site ed0a098f-d02b-4970-a160-9f57dedc3561 --context production` from this directory. The CLI must be 27.17 or later.
- Do not use the parent Sea site's Netlify ID, old Sites identity, production directory, images, voices or hosting metadata. This project has its own Git root and `.netlify/state.json`.
- GitHub Pages / Render were the earlier proposed targets; they are not the current production deployment.
- Credentials remain in the official Netlify CLI user configuration, never source code, artifacts or chat output.
- The user prefers full-screen photographs. Preserve the full-screen home backdrop, act openings and epilogue, alongside real HTML documents composed from shared choices.
- Preserve two distinct visual eras, independent reading-language preferences, role-filtered server projections, the exact founding declaration and deterministic ending rules.
- The server owns room identity, permissions, chapter progression, confirmations and signatures. Do not replace real WebSockets with browser-local multiplayer.
- A changed constitution invalidates every approval and signature. Never infer political alignment from free chat. Narrative answers must be validated preset options; only optional chat and manual room-code entry accept typed text. Constitutional safeguards derive from selected article IDs.
- Photograph assets are crops of the supplied reference screenshots. Original licenses are unverified; retain provenance and never describe them as cleared public-domain photographs.

Checks: `npm run check`, `npm test`, `npm run build`. For production build, set `JANUS_WS_URL=wss://actual-render-host/ws`.
