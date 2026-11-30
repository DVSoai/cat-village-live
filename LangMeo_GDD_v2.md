# CAT VILLAGE LIVE — GDD V2.0 (LIVE RELEASE CANDIDATE)
Date: 2026-11-30 · Owner: Dev · Scope: keep 20 named resident cats + one kitten, Three.js isometric 9:16, V1.1 and V1.2 saves and free-to-play interactions.

## What V2.0 means
V1.2 is an interactive prototype: browser-local state, simulated events and unverified real-LIVE reliability. **V2.0 is a production-oriented LIVE release candidate** with predictable performance, reconnection, bounded queues, operational controls, recoverable saves and documented OBS/TikFinity setup. It is called **LIVE verified** only *after* a real streaming PC passes ≥30 FPS and at least one actual TikTok LIVE event stream is observed. No CI result can replace those acceptance gates.

## Release gates — strict order
### V2.0-1: performance and reliability
- Limit renderer work and effects; share materials/geometry, bound particles, active guests, decorations; optimize shadows and low-spec quality; retain adaptive DPR and expose real frame timing, render calls and FPS.
- HUD safe zones work at 540×960, 360×640 and 1080×1920. Operator panel never appears in OBS capture.
- 2-hour continuous soak **on actual browser + real GPU**: no uncaught errors, no immobile/NaN cat positions, no frame freeze, no duplicate timer storms; 90-second micro, five-minute major and 30-minute milestones all occur. Save/reload preserves village and leaderboard.
- A synthetic time-driven 2-hour test is useful but is explicitly **not** equivalent to real 2-hour visual soak.
**Gate:** tests/build and Pages pass before V2.0-2; real GPU performance remains an external Dev acceptance gate if testing host lacks GPU.

### V2.0-2: actual LIVE integration
- TikFinity ws://localhost:21213/ (running on broadcaster's PC). Envelope validation, rose/small/large classification using event coin metadata; skip incomplete streak gifts, de-duplicate repeats; per-user throttling and bounded backlog.
- Exponential backoff reconnection with jitter and status UI; stop works without reconnecting. No passwords, tokens, stream keys or viewer-sensitive identifiers beyond minimal display name and engagement counters.
- Vietnamese name announcement (opt-in), short camera focus for follows and gift moments; hide names when requested.
- Real TikTok LIVE verification requires Dev's online account and a second viewer account; **not performed** by editing repo.
**Gate:** connection/mapping unit tests, fault-injection and Pages build pass; real stream remains an explicit external acceptance gate.

### V2.0-3: complete content
- Existing community unlocks of market, harbor and flower/bamboo hill retained; additional professions rotate between work/rest/food/social zones; existing minigames available from chat and event scheduler; no payment required.
- Mid-Autumn is implemented; add **season selection for Tet, Noel and Halloween** only after gameplay stable. Weather: sunny, rain, mist and post-rain rainbow.
- 20 detailed cat rigs keep their identities and full activity animations in-game. Lv1-10, cats/flowers/fish/dish collections, daily quests, durable Top 10 remain.
**Gate:** bounded actor count, end-to-end interaction tests, save migration and Pages build.

### V2.0-4: launch operations
- Clean overlay route `?overlay=1` at portrait 1080×1920; TikTok UI safe region avoids excessive top/bottom occupancy.
- Broadcaster operator console: voice on/off, hide public user names, pause/resume scheduled events, reset day with confirmation, download JSON backup, import validated JSON, one-click restore most recent local backup.
- JSON versioning & recovery; no TikTok secrets exported. README gives **8 launch steps** for TikFinity, OBS or LIVE Studio and fallback local Vite serving if HTTPS-to-localhost is blocked.
**Gate:** npm tests, production build, public Pages deploy; real 2-hour stress/30 FPS/live-event gate remains Dev-led.

## Baseline rules
Free likes and comments always matter. Gifts accelerate celebrations but don't determine cat survival. Never add another permanent resident beyond the twenty; kittens/visitors use separate limited pools. No dangerous incentives or real-money lotteries. Preserve localStorage keys for V1.1/V1.2 migration and allow backups without harvesting viewer credentials.

## Release evidence template
Record exact commit, CI run, artifact, deploy URL, browser and GPU model, actual 5-minute and 2-hour FPS (minimum/median), canvas resolution/DPR, console errors, event counts, screenshot for short/long 9:16, reconnect test, real TikTok user/gift events (redact user details), reload restore test. **Missing evidence = not verified**, not pass.
