# Explore / Local Guide: competition concept review

Reviewed November 29, 2026 against the user-supplied 2026–2027 FBLA Website Design guidelines (updated August 2026), especially pages 1, 4, and 8–9. This is a design assessment, not an official score or a compliance determination.

## Conclusion

The concept fits a community resource website if both views remain one useful product. Spatial discovery can add character; residents must also be able to find support directly. The strongest opportunity is a resource-first Local Guide and an optional illustrated Explore presentation sharing content, navigation, filters, details, and saves.

The rubric gives planning/rationale 20 points and UX 20 points. Novelty alone does not satisfy either. The existing artwork is distinctive, but repeated decorative introductions and a map-dominated homepage can bury the resource task.

## Findings before implementation

| Priority | Flaw or risk | Evidence / rubric connection | Resolution |
|---|---|---|---|
| P1 | Browser Back does not traverse preview pages. Unknown views receive misleading titles. | Preview used replaceState without popstate; interactivity and consistency. | Validated URL state, push history for navigation, restore on Back/Forward. |
| P1 | Two modes could reset the visitor's work. | Home map and calendar owned separate local filters; interactivity. | Shared event query/category/date/selection above either presentation. |
| P1 | Preview is a separate product from the original app. | Finder, urgent help, and sources left its shell; saves used a different storage key. | Keep core supporting pages in the new shell; share existing resource saves. Document original advanced features separately until migration. |
| P1 | Broad search wording conceals a resource-only search. | Homepage did not search events; topic relevance/usability. | Search resources and events with clearly labeled result groups. |
| P1 | Map activity is sparse. | Six upcoming events in late November: five civic meetings and one parade. March/June 2027 expansion currently has five meetings at one venue. | Keep the full list; offer factual resource/place discovery independent of events. Do not invent activity. |
| P1 | Gamification has no defined resident benefit. | Points, streaks, locked information, and game navigation could obstruct services. | Define play as spatial exploration, meaningful selection, and an optional saved plan. Every task has ordinary text controls. |
| P1 | “My day” can imply an impossible itinerary. | Events span dates; illustrated distances are compressed. | Group saves by actual date, show times/venues, and avoid route/travel-time claims. |
| P1 | Simpler presentation could be treated as the accessible version. | Both modes must meet accessibility requirements. | Keyboard/list equivalence, readable contrast, visible focus, reduced motion independent of mode, forgiving targets. |
| P1 | The preview omits existing advanced features. | Original app has Spanish UI, high contrast/text size, distance, comparison, accounts/community posts and planner. | Retain the original app; label this build as a preview and do not claim it replaces every feature. Migrate and re-test before promoting it to the main entry. |
| P1 | Content dates age before competition. | Resources carry September 11 verification dates; recurrence is based on a published pattern. | Preserve real review dates, show organizer/source links, and reverify content before the event. Never bump dates after a visual change. |
| P2 | Local Guide could become a stripped-down Explore. | Hiding 3D alone retains long decorative sections. | Give Guide an editorial category index, clear service descriptions, compact agenda and source information. |
| P2 | More controls increase cognitive load. | Multiple entry points, two searches and mode choice compete. | No mode-choice gate; clear primary search, familiar navigation, progressively disclosed details. |
| P2 | 3D has battery/network/WebGL constraints. | Conference guidance warns of unreliable internet and no preliminary power. | Local assets, lazy scene only in Explore, demand rendering, list fallback, offline rehearsal after precaching. |
| P2 | Evidence is weaker than the visual pitch. | Planning score requires rationale supported by evidence. | Keep this review, prompt, tradeoffs and test record; conduct resident task testing separately. |
| P2 | Metrics risk becoming vanity claims. | Rubric asks for planned meaningful measures. | Measure task completion, find-time, zero results, LCP/INP/CLS; distinguish targets, local test results and field data. |
| P2 | Asset attribution must include the whole experience. | Research and copyrighted assets must be documented. | List fonts/icons/OSM/artwork sources and licenses as well as resource/event sources. |
| P2 | Seven minutes cannot cover a sprawling feature list. | Presentation limit is seven minutes, plus separate Q&A. | Demonstrate support search, event discovery, mode continuity and responsive/offline evidence. |
| P2 | Assistance/AI compliance is unresolved by the pasted text. | It assigns planning/research/preparation responsibility to registered competitors, but does not explicitly settle AI use. | Team must check applicable Honor Code/AI guidance and explain actual authorship/tool use honestly. No claim of automatic eligibility. |
| P3 | Tiny secondary labels and decorative paths reduce legibility. | UX polish and accessibility. | Increase practical text sizes and keep decorative lines clear of labels. |
| P3 | Empty, saved, stale and unavailable states need equal design attention. | Interactivity must enhance the experience without errors. | Explicit reset actions, safe storage failure, expired-save labeling, honest empty calendar and fallback. |

## Independent assessment and limitations

Two source assessments independently identified routing, filter continuity, inconsistent shells/storage and feature-parity gaps. The second assessment stopped before its final report; neither child could use the live browser. No Impeccable detector was installed, so no detector score or browser-overlay result is claimed. The first review's provisional Nielsen score was 26/40: status 3, real-world match 3, control 2, consistency 2, prevention 3, recognition 3, efficiency 2, restraint 3, recovery 3, help 2. This is an expert source review, not resident usability evidence.

Personas affected: a first-time resident searching for help encounters fragmented search; a keyboard user needs consistent focus through mode changes; a returning visitor expects saved data and browser Back to behave normally. A resident seeking urgent support must never have to explore the town to find a phone number.

## Measurement plan

These are proposed acceptance targets, not achieved user-study results:

- At least 90% unassisted completion for finding a relevant service and an event; median time under 30 seconds per task. Run the same tasks in both modes, counterbalance order, and record sample size and failures.
- No lost query, filters, expanded event or saves during a mode change; automated integration tests cover this.
- Search zero-result rate: record aggregate counts only if analytics are later enabled, never raw queries about sensitive needs. Investigate missing content before setting a field target.
- LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 at the 75th percentile, segmented by device. Local observations alone do not establish field performance.
- Test desktop, tablet and phone layouts; 390px and 320px widths, keyboard, zoom/reflow, reduced motion, no WebGL, blocked storage and offline reload after installation.

Primary technical references: [W3C target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [W3C focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [Google Web Vitals](https://web.dev/articles/vitals). Use 44px primary controls as a usability target; WCAG 2.2 AA's minimum is 24px with defined exceptions.

## Before competition

Reverify provider details and event dates; add genuinely sourced diverse events; test on actual presentation devices and at least two browser engines; rehearse offline after the service worker finishes caching; collect real task-test evidence; review AI/assistance rules; keep an honest asset and authorship log. These are external validation/content tasks, not things a visual redesign can truthfully mark complete.
