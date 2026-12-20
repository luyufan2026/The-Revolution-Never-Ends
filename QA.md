# Verification record

## 2026-11-29 — verified public Netlify launch

- Production URL: https://the-revolution-never-ends.netlify.app
- Independent Netlify site: `ed0a098f-d02b-4970-a160-9f57dedc3561`; deployment `6b0cf24d8e2378f5917dec5e`. The parent Sea site was not a deployment target.
- Frontend served from `dist/`. Existing Express + `ws` backend deployed through Netlify Server (`netlify/server/index.mjs`), Node.js 24, one instance maximum.
- The exact production browser origin is validated in the Netlify server entry. Frontend connections use the same site's `wss://…/ws` endpoint.
- `npm run check`: passed. `npm test`: **20 passed, 0 failed**.
- Public `/health`: HTTP 200. Two independent WSS clients completed the whole game over the internet: create/join, rejected third visitor, chat, shared choices, publication policy, economic report and accepted allocation, emergency report, exact founding declaration reveal, sealed dialogue decisions, six approved articles, both signatures and the synchronized AMENDMENT ending.
- Verification output: `artifacts/qa/netlify-production-verification.json`. Re-run with `node scripts/smoke-production.mjs`.
- Browser verification on the production HTTPS URL: first client created room `JANUS-86065873`; second browser joined as Operator 02; both displayed connected status. The final deliverable tab returns to the public homepage for a fresh session.
- Screenshots: `artifacts/qa/netlify-two-operators.png` and `netlify-live-home.png`.
- Rooms remain in server memory. Export the final record; inactive server shutdown, redeployment or a runtime restart can clear unexported rooms.

## 2026-11-23 — choice-based gameplay update

- `npm run check` and `npm run build` passed. The static build includes the shared `data/choices.js` catalogue.
- **19 automated tests passed, 0 failed**, including server-validated option IDs, required-answer checks, simultaneous different-question answers, stale same-question rejection, reports with canonical proposals, selected-wording preservation, reconnects and all five endings.
- Every narrative screen was checked for the absence of text-answer fields, number inputs and resource sliders. The only textarea is the optional chat; quick replies permit entirely click-based play. Room-code entry remains for manual joining.
- Two browser clients completed a new session entirely by clicking: three declaration answers → publication choice and predefined report → 75% public allocation and accepted 50% recommendation → emergency switch and preset concern → exact selected declaration reveal → both dialogue choices → six article versions → article approvals → one-click signatures. Both reached THE AMENDMENT.
- After the first signature, the other operator selected a different version of article VI. The UI immediately removed the signature and all article approvals. Both reapproved and signed document version 7.
- Changing only one client to English kept the other client in Chinese and preserved the exact Chinese wording already selected. A later English article selection kept its English original wording in the shared record.
- JSON and HTML exports downloaded and were read back. The JSON contains three declaration choice IDs, six selected article IDs, three selected report IDs and both signatures at version 7. These artifacts are saved as `artifacts/qa/choices-browser-archive.json` and `.html`.
- At 390 × 844, the Chinese declaration has viewport width 390 and content width 390, nine answer buttons, and only the optional chat textarea. No horizontal overflow. Screenshots: `artifacts/qa/choices-constitution.png` and `choices-mobile.png`. No browser console errors occurred during the completed new session.
- Local server restarted to load the new rules; old in-memory test rooms expired. A new game must be created from the homepage. Internet deployment remains unconfigured.

The earlier validation below describes the original free-writing version and is retained as historical evidence.

Validation performed on 2026-11-18, locally. This is not a claim of a deployed internet service.

## Automated

- `npm run check`: passed. JavaScript syntax and all 18 image/emblem mappings resolve.
- `npm test`: **15 passed, 0 failed**. Actual independent WebSocket clients verify room capacity/isolation, role and chapter permissions, simultaneous paragraph edits, occupied-field protection, stale-version rejection, exact text preservation, chat/report/policy/resource/emergency synchronization, hidden identities, secret decisions, reconnects, all five endings and same-version signatures.
- The renderer is exercised for every chapter, both roles, both languages, all ending/epilogue variants and HTML escaping. This caught and fixed an early future-role opening-screen error caused by reading a policy before that chapter was unlocked.
- `npm run build`: passed. Static output is `dist/`, with relative paths and `.nojekyll`. Production WSS remains unconfigured; the deployment workflow requires `JANUS_WS_URL` before publication.

## Browser

Two separate browser tabs joined the same server room through real sockets. The following sequence was actually completed through UI controls:

1. Both operators ready; each receives its own era’s full-screen scene.
2. Operator 01 edits paragraph one; Operator 02 edits paragraph two. Each sees the other’s exact text. Cursor/reservation status is visible.
3. Operator 02 sends chat; both receive it.
4. Both approve the declaration.
5. Founder selects independent publication review; the future archive changes; the investigator transmits a report.
6. The allocation slider moves to 100% public; the other client updates. Investigator proposes 65%; founder accepts, and both copies show 65%.
7. Founder enables expanded surveillance; future security evidence updates; investigator transmits a selected archive entry.
8. Investigator opens the founding document, sees the exact shared declaration, and transmits it. Both identities and the fifty-year gap are revealed.
9. Both continue, submit sealed dialogue choices, and enter the second constitution.
10. Investigator rewrites article VI. Both approve all six articles at document version 1 and sign that same version.
11. Both reach **THE AMENDMENT**. The exported archive contains 2 signatures, 3 reports, 37 history records, and the original declaration.
12. JSON and self-contained HTML exports download successfully. Their contents were read back and the final article and original wording verified. Test artifacts are in `artifacts/qa/`.
13. The 2070 full-screen epilogue and final title render, with a return-to-archive control.
14. Refresh restores the original operator. A later new-session creation was also verified after socket lifecycle hardening.

The initial full-page replacement approach interrupted focused typing when the server acknowledged focus. It was replaced with DOM updates that retain input nodes; actual editing was retested successfully.

## Visual / language

- Reviewed rendered layouts at 741 px and 1280 px browser widths.
- At **390 × 844**, Simplified Chinese home has no horizontal overflow: viewport width 390, content width 390, photographic backdrop width 390.
- Photographs fill the screen in the home backdrop, act openings and epilogue. The document workbench remains reachable below each opening without advancing/skipping a chapter.
- English/Chinese interface switching was exercised; existing shared writing remains unchanged.
- CSS includes reduced-motion overrides for every animation and transition. Physical OS reduced-motion behavior has not been manually toggled in this run.

Screenshots: `artifacts/qa/home-fullscreen.png`, `home-mobile-zh.png`, `epilogue.png`.

## Remaining external verification

No GitHub Pages repository or Render web service has been provisioned in this task. Actual HTTPS/WSS, deployment cold start and two **physical devices over the internet** still require deployment and device testing. The supplied `render.yaml`, Pages workflow and README provide the concrete setup.

Reference photographs were extracted from user-supplied screenshots. Their original licenses remain unverified; see `assets/README.md` and `assets/credits.json` before public distribution.
