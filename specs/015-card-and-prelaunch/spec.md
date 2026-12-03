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

Someone at a convention scans a code on a cast member's phone and lands on that person's card:
who they are on the show, what the show is, how to reach the show, and where to follow it.

- **FR-1500** `/card/:id` exists for every member of `cast.json`, prerendered, with the same head
  tags every marketing route carries. An unknown id is the 404.
- **FR-1501** The card shows, from data only: the member's photo, name, role line (the same line
  `/cast` prints) and the show's title and pitch.
- **FR-1502** The card shows a QR code that encodes the card's own canonical URL, dark on a light
  panel with a quiet zone, large enough to scan from another phone at arm's length (at least 200 CSS
  px at 375 px wide), and visible without scrolling on a 375 x 667 viewport.
- **FR-1503** The card shows the show's contact address as a `mailto:` link whose visible text is
  the address itself, when `show.json` carries one. No address, no row.
- **FR-1504** The card shows the member's own links (`cast.json`) and the show's platforms
  (`show.json`), each only when present.
- **FR-1507** (design pass, 2026-12-03) The card carries the member's bio from `cast.json` when one
  is written, at the reading size `/cast` uses. A player's card shows their crawler's bust on its
  backdrop with the archetype and character name, linked to the crawler's page; it says nothing
  about the crawler's condition. The code has no caption; its alt text names it.
- **FR-1505** The card is not in the site navigation. It links to the member's `/cast#id` card and
  to the front page.
- **FR-1506** The QR images are generated at build time from `cast.json` and the canonical origin.
  Nothing new ships to the browser.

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
- Cards in the navigation or linked from `/cast`.
- Changing the hub's behaviour for an episode that has a video but whose `hubLiveAt` is in the
  future (unchanged from 011).
- Deleting `public/data/ep*.json` or the authored dossier source; they are unreachable while the
  episodes are upcoming and stay as authoring fixtures.

## Open for the author

- The two summaries in `show.json` were written against the old working titles. They are kept
  as they were; confirm or rewrite.
- Episode 3 and Floor 2 are removed from `show.json` because only two episodes were named.
