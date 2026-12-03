# Quickstart: 015

## The cards

- Every member of `public/data/cast.json` has a card at `/card/<id>` (for example `/card/bastion`)
  and a page at `/cast/<id>`. The card is what you hold up or screenshot; the page is where its
  code lands.
- The QR on a card encodes that member's page URL. The images are written by
  `npm run build:card-qr` (it runs on every `npm run dev` and `npm run build`) into
  `public/img/card-qr/`, which is gitignored.
- The contact address is `contactEmail` in `public/data/show.json`. Remove the field and the row
  goes away.
- A member's own links come from their `links` in `cast.json`.

## Releasing an episode

An episode is upcoming while its `youtubeId` in `show.json` is `""`. To release one, in the same
edit:

1. Set `youtubeId` to the video's 11-character id.
2. Set `durationSec` to the real running time, and re-time `public/data/ep<N>.json` against it
   (the current event files are timed against the old placeholder videos).
3. Set `premiereAt`, and `hubLiveAt` if the Augmented Viewer should open later than the video.

From then on the row has a still and a watch button, `/ep/<N>` opens, the crawler dossier files its
cards for that episode and the Codex indexes it.

## The trailer

Set `trailerYoutubeId` in `show.json` to the id of the video (an unlisted one works). The home
page hero shows it, click-to-play. Without it the hero has no video before launch.
