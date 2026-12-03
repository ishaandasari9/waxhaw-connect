# Waxhaw event map

Open `/town-preview.html` (styled concept) or `/preview.html` (shared preview). The main app remains at `/`. The geometry is built locally with React Three Fiber; no map tiles, models, fonts, textures, or runtime geocoding are fetched from a CDN.

`eventMapData.js` owns the documented landmark locations, compressed display positions, category colors, date filtering, venue grouping, and camera projection shared by the accessible HTML markers and WebGL scene. `EventExplorer.jsx` owns the single filter/selection state used by both map and list. Unconfirmed, confidential, and out-of-view venues get no guessed light. Mixed-category groups show a segmented ring, with the selected event (or soonest event) determining the central light. A downtown location represents an area, not an exact meeting point.

Dates use Waxhaw's Eastern calendar day; this week ends Sunday and this month ends on the last calendar day. Recurring meetings continue to come from `expandEvents`. An open page refreshes its day on visibility changes and once a minute. Landmark coordinates are from the existing Census dataset and attributed OpenStreetMap footprints; official town/library pages verify venue identities and addresses. Buildings, vehicles, vegetation, and terrain edges are illustrations, not surveyed features or town boundaries.

The scene is lazy-loaded when its stage first enters the viewport. It uses `frameloop="demand"`, switches to `never` offscreen, and has no automatic camera motion. The event controls/list and a simple map survive a renderer failure. HTML buttons provide keyboard focus, labels, Escape-dismissible tooltips, and 44px light targets. Selecting a light opens and focuses the corresponding list card. Reduced-motion preferences disable UI transitions as well.

`npm run build` includes the preview HTML entries and emits `sw-precache.js` for every bundled chunk and font. Open the production preview online once and allow the service worker to finish installing before going offline. `npm run dev` deliberately does not install a service worker. Offline data is the locally bundled snapshot; organizer pages still require an internet connection.

Run `npm test` for date/search/grouping/projection, map/list interaction, and worker-cache coverage. For a real-browser accessibility scan in development, open `/town-preview.html?audit=1`, then click **Run accessibility check**. This QA panel and axe-core are excluded from production. Canvas-backed labels also need visual inspection and a manual color contrast check.
