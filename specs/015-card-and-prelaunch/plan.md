# Plan: 015 cast cards and the pre-launch front door

## Approach

**One rule for "upcoming".** `hasVideo(episode)` in `src/data/show.ts` (framework-free, already in
the hub's entry chunk). `hubLive` in `src/site/gate.ts` returns false without a video, so every
existing consumer of the gate - the CTA, the row, `scripts/status.ts`, `scripts/dossier.ts` -
treats an upcoming episode as not aired with no further change. The hub's own surfaces
(`EpisodePage`, `RegistryIndexContext`) call `hasVideo` directly because they do not import the
front door.

**Two marketing routes per cast member.** `/cast/:id` (the member's page) and `/card/:id` (the
card they hold up) are lazy chunks under `SiteLayout`, each prerendered once per member
(`routesFor` gains the cast), reading `show.json` and `cast.json` through the contexts every other
marketing page uses. They share one component, `CastBand`. The card is the only route the app
shell draws without the site header; `indexableRoutes` keeps it out of the sitemap.

**QR at build time.** `scripts/build-card-qr.ts` (run from `predev` and `prebuild`, like the
dossier) writes `public/img/card-qr/<id>.svg`, gitignored. It uses the `qrcode` devDependency;
nothing ships to the browser but five small SVG files.

## Constitution check

| Principle | Result |
| --- | --- |
| I. Time-Truth | Pass. No overlay state is touched. An upcoming episode loads no events at all. |
| II. Host-Agnostic Playback | Pass. `hasVideo` reads a string from `show.json`; no player API. |
| III. Ambient, Diegetic | Pass. The upcoming notice and the Codex notice are System-voice copy in `src/copy.ts`. |
| IV. Static, Dependency-Light | Pass. One build-time devDependency (`qrcode`); no runtime dependency. |
| V. Scope Discipline | Pass. Every change traces to FR-1500..1516. No vCard, no nav entry. |
| VI. Author-Friendly Data | Pass. `show.json` gains one optional field (`contactEmail`). |
| VII. Studio | Untouched. |
| VIII. Front Door | Pass, with a PATCH: the route list gains `/cast/:id` and `/card/:id`. Both are prerendered, mobile-first, no autoplay; the card alone has no site header. |

## Complexity tracking

| Addition | Why | Simpler alternative rejected |
| --- | --- | --- |
| `qrcode` devDependency | A QR encoder is not something to hand-write | Committed static SVGs: go stale the moment `cast.json` or the domain changes |

## Data

- `show.json`: `contactEmail?: string`. Episodes reduced to the two named; `youtubeId: ""`,
  `durationSec: 0`, no dates.
- `cast.json`: unchanged.

## Verification

`npm run typecheck && npm run lint && npm test && npm run build`, then the built `/card/bastion`,
`/watch`, `/` and `/ep/1` looked at in a 375 px viewport, and each generated QR decoded back to its
URL.
