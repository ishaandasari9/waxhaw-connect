# Waxhaw Connect: implementation prompt

Build a polished, working two-presentation community resource website within the original React/Vite application at `/`. The audience includes residents seeking urgent help, practical services, and local activities. Preserve the approved illustrated isometric Waxhaw map. Use the original router, authentication, community-event subscriptions, moderation and profile state; the approved design must be the real frontend.

## Product and presentation

Default to **Local Guide**: an editorial local directory with forest ink, warm paper, disciplined Newsreader headings, readable DM Sans controls, ruled indexes and an efficient agenda. Make it feel specific to Waxhaw through useful local content and careful composition. Avoid repetitive card grids, giant empty heroes and decorative metrics.

Offer **Explore** through a labeled persistent control in the shared header area. Fuse the same useful website with the illustrated town: the approved geographic map, category-colored lights, real venue discovery, illustrated category markers, and a personal saved plan. The playful interaction must reveal information or help organize it. No points, streaks, fake activity, avatars, gated resources or required game mechanics.

Scene: a resident opens this on a phone in daylight to find support or plans quickly. Both modes use readable light surfaces; the map's day/night switch changes the scene independently.

## Shared behavior

1. Use one data/state model and shared navigation across home, resources, events, saved plan, guided finder, urgent support and sources. Mode changes preserve the current page, searches, filters, selections and saved items. Remember mode locally, but keep an explicit mode URL available for demos.
2. Search both resources and upcoming events, with clearly labeled result groups. Preserve source URLs, review dates, eligibility/cost, accessibility and contact details. Keep familiar text controls at all times.
3. Support valid deep links, browser Back/Forward and safe unknown-route handling. Do not write search text to persistent storage or transmit it to analytics.
4. Use the original app's saved-resource key, migrate legacy preview saves once, and handle storage failures without breaking the session. Save event occurrences by ID with enough information to remain understandable after recurrence advances. Group saved events by date and label past events. This is a saved plan, not a routing engine.
5. Share event query/category/date/venue/selection between Guide lists and Explore map. Group lights by location. Offer every map interaction through ordinary controls. Use factual library/park/town-place links even when a venue has no upcoming events.
6. Keep urgent links visible on the first screen in both modes. Preserve reduced-motion settings separately; motion and darkness are not accessibility substitutes.
7. Keep all original tools in the same production shell: accounts, community event posting, the event planner, interest-based recommendations, moderation, language/accessibility preferences, distance and comparison. Do not send users to a separate preview or a different app to use them. Extend the shared event list to preserve personalized and distance ordering and moderation actions.

## Accessibility, performance and evidence

- Target WCAG 2.2 AA: semantic landmarks, visible keyboard focus, adequate contrast, readable captions, labeled controls, status announcements, no hover-only information and responsive reflow.
- No forced introductory modal or mode-selection gate. Use short state transitions only; respect system and manual reduced motion.
- Mount/load the 3D scene only in Explore where visible. Render on demand, bundle assets locally, and keep a useful list if WebGL fails. Preserve service-worker caching and test the production build.
- Validate meaningful state transitions with integration tests: mode continuity, Back/Forward, blocked storage, unified search, event saves and shared filters. Run existing tests and build. Inspect desktop, tablet and 390px phone layouts in the browser.
- Document sources and asset provenance, measured checks, remaining content limitations and future user-test targets. Never invent user study results, verification dates, attendance, live activity or accessibility certification.

## Delivery

Provide the working preview, this prompt, the rubric critique, and a concise verification record. Keep implementation reversible and local; do not deploy or replace the original entry during this concept evaluation.
