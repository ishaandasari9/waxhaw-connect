# Main application frontend verification

Latest integration: December 3, 2026. The approved design now runs at `/` in the original React Router app.

## Production integration checks

- **108 tests pass across 12 files.** Six new main-app tests cover production home rendering, map/list filter and selection continuity, saves, resource/community-event search, asynchronously loaded personalized recommendations and chronological ordering, authenticated posting through a mocked backend, sign-in gating, language navigation, and saved community events without a website after remount.
- The posting test uses a mocked backend. No test events were published to the real community feed.
- Production build passes; `git diff --check` passes. The existing large Three/R3F and Firebase chunk warnings remain. The 3D scene remains lazy.
- Browser review: main home in both modes, original directory, real event page and posting gate. Phone 390px, tablet 768px and compact 320px checked. At 320px with the largest text preference, a footer overflow was fixed and document width returned to 320px.
- Scoped axe scans: Local Guide home in light and dark, light directory, light events and posting gate: zero violations and zero incomplete checks. Explore dark home: zero violations after corrections, with incomplete checks on canvas overlays, offscreen list rows and decorative shapes. Directory dark-theme eyebrow contrast was corrected; the shared fix was checked on the home scan, not represented as an exhaustive whole-site audit.
- Production `/` loaded in Guide after the local production server was stopped. Switching to Explore then rendered the actual cached 3D scene. This verifies the cached application shell/assets after initial installation; external sources and online backend operations still need connectivity.
- Original routes and controls remain available for accounts, posting/planning, recommendations, Spanish, accessibility preferences, distance, comparison, guided finding, sources and metrics. New home/primary calendar copy is localized; some map explanatory copy is still English.
- `QUALITY_STATS.auditedOn` remains the earlier audit date. Updating test counts is not a claim of a new comprehensive audit.

## Current main-entry links

- Main site: `http://localhost:5173/`
- Local Guide: `http://localhost:5173/?mode=guide`
- Explore: `http://localhost:5173/?mode=explore`
- Posting: `/events/new`; recommendations: `/events`; event planning: `/events/plan`.

Still required: actual presenting-device/offline rehearsal, cross-browser engine checks, manual screen-reader and full zoom/reflow validation, complete map localization, source reverification and resident task studies. No field Core Web Vitals or full WCAG conformance is claimed.

## Historical preview verification

The following records the earlier preview-only pass, before the main-app integration above. Its scope and counts are historical.

Final build/test check: December 3, 2026. Browser layout and accessibility checks were performed November 29 and December 3.

## Delivered

- Two presentations at `/town-preview.html` and `/preview.html`: Local Guide is the first-visit default; Explore preserves the approved map and illustrated sections.
- Shared URL state, validated views, browser Back/Forward, resource/event search, event date/category/location filters, selected details and saved plans.
- Persistent presentation preference and separate reduced-motion preference. Search terms and finder answers are not written to persistent storage or analytics.
- Resource saves use `waxhaw-saved`, shared with the original app. Legacy preview saves merge once. Event occurrence snapshots remain understandable after their dates pass.
- Guided finder, urgent support and sources pages stay in the same design shell.
- Explore adds library/park resource links directly on the map and in equivalent ordinary controls. Saved events are grouped by their real dates without route or travel-time claims.
- Printable saved resources include contact, hours and source URL even when their screen details are collapsed.
- Fixed an existing date-sensitive metrics bug: the event count now respects the supplied report date, consistently with the other metrics.

## Checks actually completed

| Check | Result / scope |
|---|---|
| Unit and integration suite | **102 tests pass across 11 files.** Eleven preview tests cover preference, mode/state continuity, event/resource search, shared saves, reload, Back/Forward, finder continuity, real map place links, past events, blocked storage and legacy migration. Existing map, data, calendar, service worker and other tests also pass. |
| Production build | Pass. Existing large-bundle warnings remain for Three/R3F and Firebase. The scene remains a lazy chunk, approximately 929 kB minified / 247 kB gzip. |
| Whitespace check | `git diff --check` passes. |
| Desktop, tablet, phone layouts | Browser viewport review at the normal desktop width, 768px, 390px and 320px. A 2px overflow at 320px was fixed; document width then matched the viewport. These are browser viewport checks, not a claim of testing separate physical devices. |
| Guide axe scan | Zero violations and zero incomplete checks on the home page. |
| Supporting-page axe scans | Resources, finder, sources and urgent support: zero violations and zero incomplete checks in both presentations. Expanded calendar and populated saved plan: zero violations in Guide. |
| Explore home axe scan | Zero violations. Incomplete contrast checks remain for canvas overlays, offscreen scroll-list rows and decorative shapes. This is not an accessibility certification. |
| Overlay manual contrast sample | Computed foreground/background pairs: day map place labels **8.70:1**; count badges **11.69:1**. Existing map palette is retained. |
| Browser interaction | Selected event remained expanded through a mode switch, saved to the plan, then removed after the test. A map library link opened the correct expanded resource, which remained available in Guide. |
| Offline production reload | Loaded production Guide at port 4173, stopped that server, reloaded successfully, then switched to Explore, opened the calendar and enabled night view. The actual 3D scene rendered from the cache. This requires an initial online load and successful cache installation. External source sites and backend services still require connectivity. |
| Local Guide / 3D boundary | Guide does not mount or import the scene. For offline preparation, the production service worker downloads asset copies in the background, including the lazy scene; caching a copy is separate from executing the 3D code. |

## Scope and remaining validation

This is the design preview, not a replacement of the original application. Spanish UI, high contrast/text-size controls, distance, comparison, accounts, community posting and the event planner remain in the original app. Its link is labeled as a current-app handoff. Migrate and re-test those capabilities before promoting this preview to the main entry.

Still needed before competition: real device/browser-engine tests, manual screen-reader and zoom/reflow review, user task testing, source/content reverification, more genuinely sourced event variety and an offline rehearsal on the actual presenting devices. WebGL failure paths are retained from the existing map; a new forced-context-loss browser test was not performed in this pass. No field Core Web Vitals, resident study results or complete WCAG conformance are claimed.

The global `QUALITY_STATS.auditedOn` remains the earlier original-app audit date. Updating the test count does not represent the preview scans as a new whole-application audit.

## Review links

- Guide: `http://localhost:5173/town-preview.html?view=home&mode=guide`
- Explore: `http://localhost:5173/town-preview.html?view=home&mode=explore`
- Run locally: `npm run dev`
- Production/offline rehearsal: `npm run build`, then `npm run preview`

See `DESIGN_REVIEW.md` for rubric findings, measurement targets and remaining content/competition questions, and `BUILD_PROMPT.md` for the implementation brief.
