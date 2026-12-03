# Tasks: 015 cast cards and the pre-launch front door

- [X] T1500 Spec, plan, tasks; constitution 1.5.3 (route list gains `/card/:id`); CLAUDE.md and
      `.specify/feature.json` point at 015.
- [X] T1501 `hasVideo` in `src/data/show.ts`; `hubLive` requires a video. Tests. (FR-1510)
- [X] T1502 `show.json`: the two named episodes, upcoming; Episode 3 and Floor 2 out;
      `contactEmail`. Type and fixtures. (FR-1511, FR-1503)
- [X] T1503 `EpisodeRow` upcoming state; `/watch` and `/` latest logic; crawler page button;
      JSON-LD lists aired episodes only. Tests. (FR-1512, FR-1515)
- [X] T1504 `/ep/:id` upcoming notice; Codex indexes aired episodes and has an empty notice. Tests.
      (FR-1513, FR-1514)
- [X] T1505 `CardPage` at `/card/:id`: route, lazy chunk, preload, prerender, sitemap. Tests.
      (FR-1500..1505)
- [X] T1506 `scripts/build-card-qr.ts` and the `qrcode` devDependency; `predev`/`prebuild`;
      `.gitignore`. Test. (FR-1502, FR-1506)
- [X] T1508 Split the card from its landing page: `CastBand`, `CastMemberPage` at `/cast/:id`,
      the one-screen `CardPage` with no site header; the code targets `/cast/:id`; the sitemap
      lists member pages only. Tests. (FR-1500..1508)
- [X] T1507 Full gates and a built-site check at 375 px; decode every QR.
