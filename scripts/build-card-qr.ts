/**
 * Writes `public/img/card-qr/<id>.svg`, one per cast member (015):
 *
 *   npx tsx scripts/build-card-qr.ts
 *
 * It runs from `prebuild` and `predev`, before Vite copies `public/` into
 * `dist/`, exactly as the dossier does - the output is gitignored and rebuilt
 * every time, so a new cast member or a moved domain needs nothing but a build.
 * The URL each code carries comes from `VITE_SITE_URL` and `VITE_BASE`, the
 * same two variables the sitemap and the canonical tags read.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalBase } from './sitemap.mjs';
import { cardQrSvg, cardQrTargets } from './card-qr';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = resolve(root, 'public/img/card-qr');

let cast: unknown = { cast: [] };
try {
  cast = JSON.parse(readFileSync(resolve(root, 'public/data/cast.json'), 'utf8')) as unknown;
} catch {
  console.warn('card-qr: no cast.json; no cards to code');
}

const targets = cardQrTargets(cast, canonicalBase());
// Start clean: a member who left the cast must not keep a code.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const target of targets) {
  writeFileSync(resolve(out, `${target.id}.svg`), await cardQrSvg(target.url));
}
console.log(`card-qr: wrote ${targets.length} code(s) for ${canonicalBase()}/cast/<id>`);
