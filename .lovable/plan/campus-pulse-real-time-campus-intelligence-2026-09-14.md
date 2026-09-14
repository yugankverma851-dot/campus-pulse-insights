# Campus Pulse — Real-Time Campus Intelligence

A cinematic, dark-first landing experience with a live 3D campus, scroll-driven storytelling, and interactive demos of the product — all on realistic mock data, structured so real data can slot in later.

## Design direction

- Near-black / deep charcoal base, restrained electric blue + cyan accents, violet as a secondary, and green/amber/red used only for live status.
- Strong typography (Geist-style modern sans), generous spacing, hairline borders, controlled glow, real depth — no glassmorphism spam, no purple AI gradients, no stock imagery.
- Motion: smooth 200–800ms, spring easing, scroll-linked camera moves, staggered reveals, animated counters. Full `prefers-reduced-motion` support.

## Pages

- `/` — the full landing experience (sections below)
- `/auth` — clean Sign In / Sign Up screens behind "Enter Campus" (UI only, no fake login; ready to wire to real accounts later)

## Landing sections

1. **Hero** — full-screen interactive 3D campus: ~10 stylized buildings, connecting roads, glowing activity nodes, floating data points, restrained particles. Cursor parallax, scroll-linked camera travel, live status pins integrated in the scene (Library quiet, Main Mess busy, Block 34 network issue, Sports Complex available).
2. **Live stats** — 2,481 active students / 147 reports / 32 live zones / 94% resolved, counting up on entry.
3. **The problem** — scroll-animated transition: static campus → scattered info → Campus Pulse → live intelligence.
4. **Live campus** — interactive zone map with hover/click detail for Library, Main Mess, Block 32, Block 34, Sports Complex, Student Centre, Main Ground.
5. **Report flow** — animated report → AI analysis → incident detection → campus update, ending on the Block 34 Wi-Fi outage card.
6. **AI intelligence** — four similar reports visually clustering into one detected incident with 94% confidence.
7. **Ask Campus Pulse** — conversational panel answering "Where should I study right now?" with a ranked recommendation plus alternatives.
8. **Command center** — admin dashboard: incident counters, live campus status list, AI alerts.
9. **Simulation** — "Simulate Campus Fest" button that animates zone states and surfaces AI recommendations, plus Reset.
10. **Final CTA + footer** — cinematic close over the 3D scene, minimal footer with Code Heist Hackathon credit.

Plus a desktop-only custom cursor (dot + trailing ring, magnetic on buttons) and a minimal top nav.

## Technical notes

- React Three Fiber + drei for the campus scene; instanced geometry, capped particle count, lazy-loaded and client-only so server rendering stays clean. Mobile and reduced-motion fall back to a lightweight CSS/SVG spatial visualization instead of WebGL.
- Framer Motion for reveals, counters, and section transitions; scroll progress drives camera state.
- All domain data (buildings, zones, reports, incidents, alerts, simulation states) lives in typed modules under `src/data` with service-style accessors, so a real backend can replace them without touching components.
- Components split per the spec: Navbar, Hero, CampusScene, CustomCursor, LiveStats, CampusMap, ReportFlow, AIIntelligence, AskCampus, CommandCenter, Simulation, Footer.
- Semantic HTML, keyboard-reachable controls, visible focus rings, aria labels on status indicators, per-route SEO metadata.

## Not included yet

Real accounts, live data, and persistence — the auth screens and data layer are shaped for it, but nothing is wired to a backend in this pass.
