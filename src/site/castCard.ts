/**
 * Two small derivations the cast member's page and their card share (015).
 * Apart from `cast.ts` because that module is also read by the build scripts,
 * and these need the site's copy and its canonical origin.
 */
import type { CastMember, CrawlerProfile } from '../data/types';
import { siteCopy } from './copy';
import { absoluteUrl } from './seo';

/**
 * The role line both surfaces print, and the one `/cast` prints: the character
 * for a player, the authored role for anyone else, `''` when there is neither.
 */
export function castRole(member: CastMember, profile?: CrawlerProfile): string {
  return profile !== undefined ? siteCopy.castPlays(profile.characterName) : (member.role ?? '');
}

/** `/cast/madio` -> `lightscameracrawl.com/cast/madio`: the address as a person would say it. */
export function spokenUrl(path: string): string {
  return absoluteUrl(path).replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
}
