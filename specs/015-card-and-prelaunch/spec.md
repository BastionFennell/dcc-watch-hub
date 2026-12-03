# Feature 015: Cast cards and the pre-launch front door

**Branch**: `015-card-and-prelaunch` · **Date**: 2026-12-03 · **Status**: in review

Author's brief (2026-12-03, on the way to PAX Unplugged): a virtual business card to show on a
phone at a booth, one for every member of the cast, on the site itself; and a clean-up so the site
can be handed to a stranger before launch - no filler videos, and the Augmented Viewer behind a
"coming soon" page.

## Established by the author

- Episode 1 is "Lights, Camera, Action". Episode 2 is "Snack Attack". Both are upcoming.
- The show's contact address is `dungeoncrawlcast@gmail.com`.
- Bastion's card presents him as the System AI for Dungeon Crawl Cast.
- A card for every cast member, not only Bastion.
- A motion graphic may be uploaded as an unlisted video to stand in as the trailer. Not in hand yet.

## User stories

### US1 - A card to hand over (P1)

A cast member holds up their card on their phone. Someone scans the code on it and lands on that
person's page: who they are on the show, what the show is, how to reach it and where to follow it.

Two surfaces (author, 2026-12-03: "split the virtual business card and the card landing page"):

**The card, `/card/:id`** - what is held up, and what gets screenshotted.

- **FR-1500** `/card/:id` exists for every member of `cast.json`, prerendered. An unknown id is the
  404. It is `noindex`, absent from the sitemap, and absent from the navigation.
- **FR-1501** It is one screen with nothing around it: no site header, no footer, nothing that
  scrolls at 360 x 640 and up. It shows the show's name, the member's photo, name, role line (the
  line `/cast` prints) and pronouns, and the code.
- **FR-1502** The code encodes the member's page (`/cast/:id`), dark on a light tile with its quiet
  zone, at least 240 CSS px wide at 360 px and up, with no caption. Its alt text names it. Under it
  is the address it encodes, readable, as a link to the same page.
- **FR-1506** The code images are generated at build time from `cast.json` and the canonical
  origin. Nothing new ships to the browser.

**The member's page, `/cast/:id`** - where the code lands.

- **FR-1508** `/cast/:id` exists for every member of `cast.json`, prerendered and indexable, with
  the head tags every marketing route carries. An unknown id is the 404.
- **FR-1507** It shows, from data only: the same band as the card; for a player, their crawler's
  bust on its backdrop with the archetype and character name, linked to the crawler's page (and
  nothing about the crawler's condition); the member's bio at the reading size `/cast` uses; and
  their own links. Empty renders nothing.
- **FR-1503** It shows the show's pitch and the show's contact address as a `mailto:` link whose
  visible text is the address itself, when `show.json` carries one. No address, no row.
- **FR-1504** It shows the show's platforms (`show.json`), each only when present.
- **FR-1505** It carries no code. It links to `/cast`, to the front page and to the member's card.

### US2 - An honest front door before launch (P1)

A stranger opening the site before the first episode is up sees a show that is coming, not three
placeholder videos.

- **FR-1510** An episode with an empty `youtubeId` is **upcoming**. It is never "aired": the System
  feed is not open for it, the crawler dossier files no card for it, and structured data does not
  describe it as a video.
- **FR-1511** `show.json` lists exactly the two episodes the author has named, both upcoming, with
  no placeholder video ids and no placeholder dates.
- **FR-1512** An upcoming episode's row on `/watch` and `/` shows its number, floor, title and
  summary, a "Coming soon" chip, no running time, no still from a video host, and no watch button.
- **FR-1513** `/ep/:id` for an upcoming episode shows one System notice saying the feed has not
  opened, with a way back to the archive. It loads no player and no episode data.
- **FR-1514** The Codex indexes aired episodes only. With none aired it says so in one notice.
- **FR-1515** The "Latest" marker, "Jump to latest" and the home page's latest-episode section
  refer to aired episodes only. The crawler page's "Start at Episode 1" button appears only once
  Episode 1 has a video.
- **FR-1516** When the author sets `trailerYoutubeId`, the home page hero shows it. Until then the
  hero has no video. (No code change; recorded so the hand-off is clear.)

## Out of scope

- A "save to contacts" (vCard) download.
- Cards or member pages in the navigation, and links to them from the `/cast` cards.
- Changing the hub's behaviour for an episode that has a video but whose `hubLiveAt` is in the
  future (unchanged from 011).
- Deleting `public/data/ep*.json` or the authored dossier source; they are unreachable while the
  episodes are upcoming and stay as authoring fixtures.

## Open for the author

- The two summaries in `show.json` were written against the old working titles. They are kept
  as they were; confirm or rewrite.
- Episode 3 and Floor 2 are removed from `show.json` because only two episodes were named.
