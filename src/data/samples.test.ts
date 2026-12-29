/**
 * The shipped sample data is the contract's only executable proof. If an editor
 * (or a later wave) breaks public/data/*.json, this fails before the app does.
 */
import {
  readFileSync,
  existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe,
  expect,
  it } from 'vitest';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import type { CrawlerRoster,
  EpisodeData,
  NpcEvent,
  Registry,
  Show,
  SpellRegistry } from './types';
import {
  isRegistry,
  isShow,
  isSpellRegistry,
  normalizeEpisode,
  normalizeRegistry,
  validateSpells,
} from './validate';
import { validateCast, validateCrawlers } from './roster';
import {
  airedEpisodes,
  compileDossier,
  lintUpdates,
  parseAuthored,
} from '../../scripts/dossier';
import { quietBody, quietTitle } from '../site/dossier/quiet';
import { resolveSpell, spellIndex } from '../engine/spells';
import { fromInitialState } from '../engine/state';
import { hasVideo, orderedEpisodeIds } from './show';

const root = resolve(__dirname, '../..');
// 007 extends the 003 contracts: the episode gains the `npc` branch, the show
// gains `registryUrl`, and the registry file has a schema of its own.
const contracts = resolve(root, 'specs/007-npc-registry/contracts');
// 008 revision 2 extends the episode contract again (structured hotlist and
// inventory entries, a spell list, a `spell` event), and revision 4 extends the
// show ("spellsUrl") and adds the spell registry's own schema. Only the entity
// registry's schema is unchanged, so that one stays where 007 left it.
// 009 extends the episode contract once more (the crawler's `mana` box and the
// `mana` event); the show and spell schemas are untouched and stay with 008.
const episodeSchemaPath = resolve(root, 'specs/009-mana/contracts/episode.schema.json');
// 011 extends the show contract again (tagline / pitch / cadence / trailer, the
// optional social links, and per episode premiereAt / hubLiveAt / summary /
// ogImage) and adds the crawler roster's own schema.
// 015 amends it once more: an empty `youtubeId` (upcoming) and `contactEmail`.
const showSchemaPath = resolve(root, 'specs/015-card-and-prelaunch/contracts/show.schema.json');
// 014 amends the roster schema (no `player`) and adds the cast's own.
const crawlersSchemaPath = resolve(root, 'specs/011-front-door/contracts/crawlers.schema.json');
// 015 adds one link kind (`substack`) to the cast contract.
const castSchemaPath = resolve(root, 'specs/015-card-and-prelaunch/contracts/cast.schema.json');
const spellsSchemaPath = resolve(root, 'specs/008-real-crawlers/contracts/spells.schema.json');
const dataDir = resolve(root, 'public/data');

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8')) as unknown;
}

const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);

const validateShow = ajv.compile(readJson(showSchemaPath) as object);
const validateEpisode = ajv.compile(readJson(episodeSchemaPath) as object);
const validateRegistry = ajv.compile(readJson(resolve(contracts, 'npcs.schema.json')) as object);
const validateSpellSchema = ajv.compile(readJson(spellsSchemaPath) as object);
const validateCrawlerSchema = ajv.compile(readJson(crawlersSchemaPath) as object);
const validateCastSchema = ajv.compile(readJson(castSchemaPath) as object);

const showRaw = readJson(resolve(dataDir, 'show.json'));

describe('public/data/show.json', () => {
  it('validates against contracts/show.schema.json', () => {
    const ok = validateShow(showRaw);
    expect(validateShow.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('passes the runtime guard', () => {
    expect(isShow(showRaw)).toBe(true);
  });

  it('lists every episode under a floor', () => {
    const show = showRaw as Show;
    expect(orderedEpisodeIds(show)).toEqual(show.episodes.map((e) => e.id));
  });

  /* ------------------------------------------- 011: the front door */

  it('carries the marketing copy the home page renders', () => {
    const show = showRaw as Show;
    expect(show.tagline).toBe('Came for the movie. Stayed for the show.');
    expect(show.pitch).toBeTruthy();
    expect(show.cadence).toBeTruthy();
    // No trailer has been cut yet, so `trailerYoutubeId` is deliberately absent
    // and the home page's hero falls back to the newest episode (011 §3.1).
    expect(show.trailerYoutubeId).toBeUndefined();
  });

  /*
   * 015: the show is pre-launch. Both episodes are named and neither is out, so
   * neither carries a video id or a date - an invented premiere would be a
   * promise. When one is released it gains `youtubeId`, `premiereAt` and
   * `hubLiveAt` together, and this test is the one to rewrite.
   */
  it('lists the two named episodes as upcoming: no video, no dates, a summary each', () => {
    const show = showRaw as Show;
    expect(show.episodes.map((episode) => episode.title)).toEqual([
      'Episode 1 - Lights, Camera, Action',
      'Episode 2 - Snack Attack',
    ]);
    for (const episode of show.episodes) {
      expect(hasVideo(episode), `ep${episode.id} has no video`).toBe(false);
      expect(episode.premiereAt, `ep${episode.id} premiereAt`).toBeUndefined();
      expect(episode.hubLiveAt, `ep${episode.id} hubLiveAt`).toBeUndefined();
      expect(episode.summary, `ep${episode.id} summary`).toBeTruthy();
    }
    expect(airedEpisodes(show, Date.now())).toEqual([]);
  });

  it('carries the contact address the cast cards print (015)', () => {
    expect((showRaw as Show).contactEmail).toBe('dungeoncrawlcast@gmail.com');
  });

  /*
   * TikTok / Bluesky / Instagram are on the author's fill-in list, not in the
   * file: the schema asks for a real URI, so a "TODO:" placeholder would not
   * validate. They are listed in the README instead (011 spec, "Author to fill").
   */
  it('carries all five real social links (author, 2026-09-25)', () => {
    const show = showRaw as Show;
    expect(show.links.youtube).toBe('https://www.youtube.com/@LightsCameraCrawl');
    expect(show.links.discord).toBe('https://discord.gg/9ezX89epYD');
    expect(show.links.tiktok).toBe('https://www.tiktok.com/@lightscameracrawl');
    expect(show.links.bluesky).toBe('https://bsky.app/profile/lightscameracrawl.bsky.social');
    expect(show.links.instagram).toBe('https://www.instagram.com/lightscameracrawl/');
    for (const url of Object.values(show.links)) expect(url).not.toMatch(/REPLACE_ME|TODO/);
  });
});

const show = showRaw as Show;

describe.each(show.episodes.map((meta) => [meta.id, meta] as const))(
  'public/data/ep%i.json',
  (id, meta) => {
    const path = resolve(root, `public${meta.dataUrl}`);

    it('exists at the dataUrl declared in show.json', () => {
      expect(existsSync(path)).toBe(true);
    });

    const raw = readJson(path);

    it('validates against contracts/episode.schema.json', () => {
      const ok = validateEpisode(raw);
      expect(validateEpisode.errors ?? []).toEqual([]);
      expect(ok).toBe(true);
    });

    it('reports the matching episodeId', () => {
      expect((raw as EpisodeData).episodeId).toBe(id);
    });

    it('is rich enough to exercise every story', () => {
      const episode = normalizeEpisode(raw);
      expect(episode.events.length).toBeGreaterThanOrEqual(25);
      // Raised from 60 in 003 revision 2: ep1 carries X.O.'s nine skills and
      // Veil's eleven hotlist marks on top of the v2 log.
      expect(episode.events.length).toBeLessThanOrEqual(80);

      const counts = new Map<string, number>();
      for (const event of episode.events) {
        const type = event.type === 'unknown' ? 'unknown' : event.type;
        counts.set(type, (counts.get(type) ?? 0) + 1);
      }
      const known = [
        'npc',
        'system_message',
        'achievement',
        'loot',
        'hp',
        'mana',
        'level_up',
        'rank',
        'map_reveal',
        'sponsor',
        'chapter',
        'status',
        'inventory',
        'note',
        'skill',
        'spell',
        'class',
        'hotlist',
        'equip',
        'unequip',
      ];
      for (const type of known) {
        expect(counts.get(type) ?? 0, `${type} appears at least twice`).toBeGreaterThanOrEqual(2);
      }
      expect(counts.get('unknown') ?? 0, 'forward-compatibility event present').toBe(1);
    });

    it('has ascending t values inside the episode duration', () => {
      const episode = normalizeEpisode(raw);
      const times = episode.events.map((event) => event.t);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(Math.min(...times)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...times)).toBeLessThanOrEqual(meta.durationSec);
    });

    it('references only real party ids (the unknown event aside)', () => {
      const episode = normalizeEpisode(raw);
      const ids = new Set(episode.initialState.party.map((crawler) => crawler.id));
      for (const event of episode.events) {
        if (event.type === 'unknown') continue;
        if ('actor' in event && event.actor !== undefined) {
          expect(ids, `actor ${event.actor} at t=${event.t}`).toContain(event.actor);
        }
      }
    });

    // 008: the invented sample party is gone. Every episode ships the same
    // crawlers read off the author's filled sheets, in rail order. 013: The
    // Writer left the show, so the party is the four who stayed.
    it('carries the four real crawlers', () => {
      const episode = normalizeEpisode(raw);
      expect(episode.initialState.party.map((crawler) => crawler.id)).toEqual([
        'mimi',
        'ronald',
        'xo',
        'veil',
      ]);
    });

    it('points every portrait at a file that exists', () => {
      const episode = normalizeEpisode(raw);
      for (const crawler of episode.initialState.party) {
        expect(existsSync(resolve(root, `public${crawler.portrait}`))).toBe(true);
      }
    });

    // The health bar is ten slots, always (author, 2026-09-25). Every sheet
    // opens on a full bar, and no reading anywhere in the episode can be more
    // than the ten slots there are - if a later edit pass writes hit points
    // into this field again, this is where it shows up.
    it('measures every health bar in HB slots: ten of them, full at t = 0', () => {
      const episode = normalizeEpisode(raw);
      for (const crawler of episode.initialState.party) {
        expect(crawler.hp, `${crawler.id} opens on a full ten-slot bar`).toEqual({
          current: 10,
          max: 10,
        });
      }
      for (const event of episode.events) {
        if (event.type !== 'hp') continue;
        expect(event.max, `hp event at t = ${event.t} is a ten-slot bar`).toBe(10);
        expect(event.current, `hp event at t = ${event.t} fits the bar`).toBeLessThanOrEqual(10);
        expect(event.current, `hp event at t = ${event.t} is not negative`).toBeGreaterThanOrEqual(0);
      }
    });

    // 009: every sheet now writes the mana box explicitly, and every one of them
    // agrees with the rule the state would have applied anyway - a full pool the
    // size of the crawler's INT.
    it('gives every crawler a full mana pool the size of their INT at t = 0', () => {
      const episode = normalizeEpisode(raw);
      const state = fromInitialState(episode.initialState);
      for (const crawler of episode.initialState.party) {
        const int = crawler.stats?.int;
        expect(int, `${crawler.id} has an INT to derive mana from`).toBeGreaterThan(0);
        expect(crawler.mana, `${crawler.id} writes mana explicitly`).toEqual({
          current: int,
          max: int,
        });
        const derived = state.party.find((entry) => entry.id === crawler.id);
        expect(derived?.mana, `${crawler.id} at t = 0`).toEqual({ current: int, max: int });
      }
    });

    it('gives every crawler starting gear, and art points at a real file', () => {
      const episode = normalizeEpisode(raw);
      const withArt = episode.initialState.party.filter((crawler) => crawler.art !== undefined);
      expect(withArt.length, 'at least two crawlers carry full-figure art').toBeGreaterThanOrEqual(2);
      for (const crawler of episode.initialState.party) {
        expect(crawler.gear, `${crawler.id} has starting gear`).toBeDefined();
        if (crawler.art !== undefined) {
          expect(existsSync(resolve(root, `public${crawler.art}`))).toBe(true);
        }
      }
    });
  },
);

/* --------------------------------------------- 007: the entity registry */

const registryRaw = readJson(resolve(root, `public${show.registryUrl ?? '/data/npcs.json'}`));

describe('public/data/npcs.json', () => {
  it('is the file show.json points at', () => {
    expect(show.registryUrl).toBe('/data/npcs.json');
    expect(existsSync(resolve(root, `public${show.registryUrl}`))).toBe(true);
  });

  it('validates against contracts/npcs.schema.json', () => {
    const ok = validateRegistry(registryRaw);
    expect(validateRegistry.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('passes the runtime guard with nothing dropped', () => {
    expect(isRegistry(registryRaw)).toBe(true);
    const registry = normalizeRegistry(registryRaw);
    expect(registry.entities).toHaveLength((registryRaw as Registry).entities.length);
  });

  it('covers every kind, with unique ids and facts to unlock', () => {
    const registry = normalizeRegistry(registryRaw);
    const byKind = new Map<string, number>();
    for (const entity of registry.entities) {
      byKind.set(entity.kind, (byKind.get(entity.kind) ?? 0) + 1);
      expect(entity.facts.length, `${entity.id} has facts`).toBeGreaterThanOrEqual(2);
      expect(entity.facts.length).toBeLessThanOrEqual(4);
    }
    expect(registry.entities.length).toBeGreaterThanOrEqual(8);
    expect(byKind.get('boss') ?? 0).toBeGreaterThanOrEqual(3);
    expect(byKind.get('vendor') ?? 0).toBeGreaterThanOrEqual(2);
    expect(byKind.get('ally') ?? 0).toBeGreaterThanOrEqual(3);

    const ids = registry.entities.map((entity) => entity.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('points every portrait at a file that exists', () => {
    const registry = normalizeRegistry(registryRaw);
    const withPortrait = registry.entities.filter((entity) => entity.portrait !== undefined);
    expect(withPortrait.length).toBeGreaterThanOrEqual(2);
    for (const entity of withPortrait) {
      expect(existsSync(resolve(root, `public${entity.portrait}`)), entity.id).toBe(true);
    }
  });

});

describe('npc events across the sample episodes', () => {
  const registry = normalizeRegistry(registryRaw);
  const ids = new Set(registry.entities.map((entity) => entity.id));

  /** Every `npc` event in every sample episode, tagged with its episode. */
  const npcEvents = show.episodes.flatMap((meta) => {
    const episode = normalizeEpisode(readJson(resolve(root, `public${meta.dataUrl}`)));
    return episode.events
      .filter((event) => event.type === 'npc')
      .map((event) => ({ episodeId: meta.id, event: event as NpcEvent }));
  });

  it('gives every episode at least four, covering every action', () => {
    for (const meta of show.episodes) {
      const mine = npcEvents.filter((entry) => entry.episodeId === meta.id);
      expect(mine.length, `ep${meta.id}`).toBeGreaterThanOrEqual(4);
      const actions = new Set(mine.map((entry) => entry.event.action));
      for (const action of ['met', 'seen', 'update', 'defeated']) {
        expect(actions, `ep${meta.id} covers ${action}`).toContain(action);
      }
      expect(
        mine.some((entry) => (entry.event.unlock ?? []).length > 0),
        `ep${meta.id} unlocks a fact`,
      ).toBe(true);
    }
  });

  it('names exactly one entity the registry has never heard of, in episode 1', () => {
    const unknown = npcEvents.filter((entry) => !ids.has(entry.event.id));
    expect(unknown.map((entry) => entry.event.id)).toEqual(['the-listener-below']);
    expect(unknown[0].episodeId).toBe(1);
  });

  it('unlocks only facts the named entity actually carries', () => {
    for (const { episodeId, event } of npcEvents) {
      for (const fact of event.unlock ?? []) {
        const entity = registry.entities.find((candidate) => candidate.id === event.id);
        expect(entity, `ep${episodeId} t=${event.t} entity ${event.id}`).toBeDefined();
        expect(
          entity?.facts.map((candidate) => candidate.id),
          `ep${episodeId} t=${event.t} fact ${fact}`,
        ).toContain(fact);
      }
    }
  });

  it('carries one entity across two episodes, and amends an earlier one later', () => {
    const episodesOf = (id: string) =>
      new Set(npcEvents.filter((entry) => entry.event.id === id).map((entry) => entry.episodeId));
    expect([...episodesOf('grull-rep')].sort()).toEqual([1, 2]);

    // Episode 2 releases a fact about an entity episode 1 introduced.
    const late = npcEvents.find(
      (entry) =>
        entry.episodeId === 2 &&
        entry.event.action === 'update' &&
        (entry.event.unlock ?? []).length > 0 &&
        episodesOf(entry.event.id).has(1),
    );
    expect(late?.event.id).toBe('the-hoarder');
    expect(late?.event.unlock).toEqual(['ledger']);
  });
});

/* ------------------------------------- 008 revision 4: the spell registry */

const spellsRaw = readJson(resolve(root, `public${show.spellsUrl ?? '/data/spells.json'}`));

describe('public/data/spells.json', () => {
  it('is the file show.json points at', () => {
    expect(show.spellsUrl).toBe('/data/spells.json');
    expect(existsSync(resolve(root, `public${show.spellsUrl}`))).toBe(true);
  });

  it('validates against contracts/spells.schema.json', () => {
    const ok = validateSpellSchema(spellsRaw);
    expect(validateSpellSchema.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('passes the runtime guard with nothing dropped', () => {
    expect(isSpellRegistry(spellsRaw)).toBe(true);
    const registry = validateSpells(spellsRaw);
    expect(registry.spells).toHaveLength((spellsRaw as SpellRegistry).spells.length);
  });

  /*
   * The chart's d100 column is the proof that the whole chapter is here: the
   * ranges must tile 1-100 with no gap and no overlap. A missing spell shows up
   * as a hole, a duplicated one as a collision.
   */
  it('covers the SPELLS CHART: 23 entries whose roll ranges tile 1-100', () => {
    const { spells } = validateSpells(spellsRaw);
    expect(spells).toHaveLength(23);

    const rolled = spells
      .filter((spell) => spell.roll !== undefined)
      .sort((a, b) => (a.roll as [number, number])[0] - (b.roll as [number, number])[0]);
    expect(rolled).toHaveLength(spells.length);

    let next = 1;
    for (const spell of rolled) {
      const [lo, hi] = spell.roll as [number, number];
      expect(lo, `${spell.id} starts where the previous entry ended`).toBe(next);
      next = hi + 1;
    }
    expect(next).toBe(101);
  });

  it('resolves every chart name and alias to exactly one spell', () => {
    const { spells } = validateSpells(spellsRaw);
    const labels = spells.flatMap((spell) => [spell.name, ...(spell.aliases ?? [])]);
    // Case-insensitive, because a sheet writes "Heal Others" and a chart "HEAL OTHERS".
    const byLabel = new Map<string, string[]>();
    for (const spell of spells) {
      for (const label of [spell.name, ...(spell.aliases ?? [])]) {
        const key = label.toLowerCase();
        byLabel.set(key, [...(byLabel.get(key) ?? []), spell.id]);
      }
    }
    expect(byLabel.size).toBe(labels.length);
    for (const [label, ids] of byLabel) {
      expect(ids, `${label} names one spell`).toHaveLength(1);
    }

    const ids = spells.map((spell) => spell.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  /*
   * The "all cases" check the author asked for: the model must have somewhere to
   * put every shape the book prints, so each optional field has to be exercised
   * by at least one real entry - including the empty UPGRADES block.
   */
  it('exercises every optional field of the model at least once', () => {
    const { spells } = validateSpells(spellsRaw);
    const some = (predicate: (spell: (typeof spells)[number]) => boolean) =>
      spells.filter(predicate).length;

    expect(some((s) => (s.aliases ?? []).length > 0), 'aliases').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.quote !== undefined), 'quote').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.interrupt === true), 'interrupt').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.areaOfEffect === true), 'areaOfEffect').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.damageType !== undefined), 'damageType').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.range !== undefined), 'range').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.duration !== undefined), 'duration').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.aiFavor !== undefined), 'aiFavor').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.limitations !== undefined), 'limitations').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.cooldown !== undefined), 'cooldown').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.baseDamage !== undefined), 'baseDamage').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.page !== undefined), 'page').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.upgrades.length === 0), 'an empty UPGRADES block').toBeGreaterThanOrEqual(
      1,
    );
    expect(some((s) => s.upgrades.length > 0), 'a filled UPGRADES block').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.kind === 'attack'), 'an attack spell').toBeGreaterThanOrEqual(1);
    expect(some((s) => s.kind === 'passive'), 'a passive spell').toBeGreaterThanOrEqual(1);
  });
});

describe('spell refs across the sample episodes', () => {
  const index = spellIndex(validateSpells(spellsRaw));

  it('points every sheet entry and every spell row at a spell the book carries', () => {
    let refs = 0;
    for (const meta of show.episodes) {
      const episode = normalizeEpisode(readJson(resolve(root, `public${meta.dataUrl}`)));
      for (const crawler of episode.initialState.party) {
        for (const entry of crawler.spells ?? []) {
          if (entry.ref === undefined) continue;
          refs += 1;
          expect(index.has(entry.ref), `ep${meta.id} ${crawler.id} spell ${entry.ref}`).toBe(true);
        }
        for (const entry of crawler.hotlist ?? []) {
          if (typeof entry === 'string' || entry.ref === undefined) continue;
          refs += 1;
          expect(index.has(entry.ref), `ep${meta.id} ${crawler.id} hotlist ${entry.ref}`).toBe(
            true,
          );
        }
      }
      for (const event of episode.events) {
        if (event.type !== 'spell' || event.ref === undefined) continue;
        refs += 1;
        expect(index.has(event.ref), `ep${meta.id} t=${event.t} ${event.ref}`).toBe(true);
      }
    }
    expect(refs, 'the samples actually use the registry').toBeGreaterThanOrEqual(12);
  });

  it('gives Mimi and Ronald the same Heal, straight from the book', () => {
    const episode = normalizeEpisode(readJson(resolve(root, 'public/data/ep1.json')));
    for (const id of ['mimi', 'ronald']) {
      const crawler = episode.initialState.party.find((entry) => entry.id === id);
      expect((crawler?.spells ?? [])[0], id).toEqual({ ref: 'heal', rank: 1 });
      expect(crawler?.hotlist?.[0], id).toEqual({ ref: 'heal' });

      const view = resolveSpell((crawler?.spells ?? [])[0], index);
      expect(view.name).toBe('Heal');
      expect(view.mana).toBe(2);
      expect(view.rank).toBe(1);
      expect(view.tags).toEqual(['Interrupt', 'Passive']);
      expect(view.description).toBe('Heal 2 HB slots.');
      // The sheets no longer restate the book's text on the crawler.
      expect((crawler?.spells ?? [])[0].desc).toBeUndefined();
    }
  });

  it('gives Mimi Frost Scar as a spell and a hotlist key, not a skill', () => {
    const episode = normalizeEpisode(readJson(resolve(root, 'public/data/ep1.json')));
    const mimi = episode.initialState.party.find((entry) => entry.id === 'mimi');
    expect(mimi?.spells).toContainEqual({ ref: 'frost-scar', rank: 3 });
    expect(mimi?.hotlist).toContainEqual({ ref: 'frost-scar' });
    expect(mimi?.skills?.some((skill) => skill.name === 'Frost Scar')).toBe(false);
    const view = resolveSpell({ ref: 'frost-scar', rank: 3 }, index);
    expect(view.mana).toBe(2);
    expect(view.tags).toEqual(['Attack', 'Ice']);
  });
});

/* --------------------------------------------- 011: the crawler roster */

const crawlersRaw = readJson(resolve(dataDir, 'crawlers.json'));

describe('public/data/crawlers.json', () => {
  it('validates against contracts/crawlers.schema.json', () => {
    const ok = validateCrawlerSchema(crawlersRaw);
    expect(validateCrawlerSchema.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('passes the runtime guard with nothing dropped', () => {
    const roster = validateCrawlers(crawlersRaw);
    expect(roster.crawlers).toHaveLength((crawlersRaw as CrawlerRoster).crawlers.length);
    expect(roster.crawlers).toHaveLength(4);
  });

  /*
   * The join that makes the live status line work: crawlers.json uses the hub
   * crawler ids, so `status.json` (keyed by the same ids) needs no mapping.
   */
  it('gives every crawler an id episode 1 already knows', () => {
    const roster = validateCrawlers(crawlersRaw);
    const party = normalizeEpisode(readJson(resolve(dataDir, 'ep1.json'))).initialState.party;
    const ids = new Set(party.map((crawler) => crawler.id));
    expect(roster.crawlers.map((crawler) => crawler.id)).toEqual([
      'mimi',
      'ronald',
      'xo',
      'veil',
    ]);
    for (const crawler of roster.crawlers) {
      expect(ids, `${crawler.id} is in ep1's party`).toContain(crawler.id);
    }
  });

  it('points every piece of art at a file that exists', () => {
    const roster = validateCrawlers(crawlersRaw);
    const withFull = roster.crawlers.filter((crawler) => crawler.art.full !== undefined);
    expect(withFull.map((crawler) => crawler.id)).toEqual(['mimi', 'ronald', 'xo', 'veil']);
    for (const crawler of roster.crawlers) {
      expect(existsSync(resolve(root, `public${crawler.art.bust}`)), crawler.id).toBe(true);
      if (crawler.art.full !== undefined) {
        expect(existsSync(resolve(root, `public${crawler.art.full}`)), crawler.id).toBe(true);
      }
    }
  });

  it('reuses the hub portrait as the bust and the hub art as the full figure', () => {
    const roster = validateCrawlers(crawlersRaw);
    const party = normalizeEpisode(readJson(resolve(dataDir, 'ep1.json'))).initialState.party;
    for (const crawler of roster.crawlers) {
      const hub = party.find((entry) => entry.id === crawler.id);
      expect(crawler.art.bust, crawler.id).toBe(hub?.portrait);
      expect(crawler.art.full, crawler.id).toBe(hub?.art);
      expect(crawler.characterName, crawler.id).toBe(hub?.name);
    }
  });

  /*
   * What the author has not written yet is *empty*, not a placeholder: the page
   * renders nothing where it would have gone, so "coming soon" never ships
   * (011 R2). The fields that are always true - archetype, character name,
   * handle - are filled for all four and carry no TODO marker.
   */
  it('leaves the unwritten fields empty rather than filling them with prose', () => {
    const roster = validateCrawlers(crawlersRaw);
    const byId = new Map(roster.crawlers.map((crawler) => [crawler.id, crawler]));
    expect(byId.get('ronald')?.name).toBe('The Stuntman');
    expect(byId.get('mimi')?.name).toBe('The Actress');
    for (const crawler of roster.crawlers) {
      for (const text of [crawler.name, crawler.characterName, crawler.handle, crawler.concept]) {
        expect(text, `${crawler.id} renders no TODO marker`).not.toMatch(/TODO/);
      }
      expect(crawler.handle).toMatch(/^Dungeon Crawler /);
    }
    // 012: the roster carries no condition at all - not even "alive".
    expect(JSON.stringify(crawlersRaw)).not.toMatch(/"status"/);
    // Archetype names from the author (2026-09-23).
    expect(byId.get('xo')?.name).toBe('The 1st AD');
    expect(byId.get('veil')?.name).toBe('The Psychic');

    // Only Ronald's concept is written; the rest render no paragraph at all.
    expect(byId.get('ronald')?.concept).not.toBe('');
    for (const id of ['mimi', 'xo', 'veil']) {
      expect(byId.get(id)?.concept, `${id} has no concept yet`).toBe('');
    }
    // Nobody's pockets are written yet, so nobody shows a pockets list.
    for (const crawler of roster.crawlers) {
      expect(crawler.pockets, `${crawler.id} has no pockets yet`).toEqual([]);
    }
    // 014 moved the two player.* lines to cast.json's own list.
    expect(roster.todo?.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(JSON.stringify(crawlersRaw)).not.toMatch(/"player/);
  });

  /** The one section that is fully authored: all four, verbatim (011 R2). */
  it('carries a real entry achievement for every crawler', () => {
    const roster = validateCrawlers(crawlersRaw);
    expect(roster.crawlers).toHaveLength(4);
    for (const crawler of roster.crawlers) {
      const entry = crawler.entryAchievement;
      expect(entry, `${crawler.id} has an entry achievement`).toBeDefined();
      expect(entry?.title).not.toBe('');
      expect(entry?.box).toBeDefined();
      expect(entry?.item).toBeDefined();
      expect(entry?.reward).toBeDefined();
      for (const text of [entry?.title, entry?.text, entry?.reward]) {
        expect(text, `${crawler.id} is transcribed, not stubbed`).not.toMatch(
          /coming soon|has not been|NEW ACHIEVEMENT|recieved/i,
        );
      }
    }
  });

  /** Nothing anywhere in the roster file says "coming soon" (011 R2). */
  it('ships no "coming soon" copy at all', () => {
    expect(JSON.stringify(crawlersRaw)).not.toMatch(/coming soon/i);
  });
});

/* ----------------------------------------------------- 014: the cast */

const castRaw = readJson(resolve(dataDir, 'cast.json'));

describe('public/data/cast.json', () => {
  it('validates against contracts/cast.schema.json', () => {
    const ok = validateCastSchema(castRaw);
    expect(validateCastSchema.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('passes the runtime guard with nothing dropped, in the authored order', () => {
    const { cast } = validateCast(castRaw);
    expect(cast.map((member) => member.id)).toEqual(['lulu', 'madio', 'danny', 'sarah', 'bastion']);
  });

  /*
   * The hub's party rail names each player from the episode file (FR-012
   * leaves that alone), so the two must agree: whoever cast.json says plays a
   * crawler is the name the hub already prints under them.
   */
  it('names the same player for each crawler as the hub party does', () => {
    const { cast } = validateCast(castRaw);
    const party = normalizeEpisode(readJson(resolve(dataDir, 'ep1.json'))).initialState.party;
    for (const crawler of validateCrawlers(crawlersRaw).crawlers) {
      const player = cast.find((member) => member.crawlerId === crawler.id);
      const hub = party.find((entry) => entry.id === crawler.id);
      expect(player?.name, crawler.id).toBe(hub?.player);
    }
  });
});

/* -------------------------------------- 012: the authored crawler dossier */

const contentDir = resolve(root, 'content/status');
const dossierContracts = resolve(root, 'specs/012-crawler-dossier/contracts');
const validateContentSchema = ajv.compile(
  readJson(resolve(dossierContracts, 'content.schema.json')) as object,
);
const validateDossierSchema = ajv.compile(
  readJson(resolve(dossierContracts, 'dossier.schema.json')) as object,
);

/*
 * The real clock, not a fixed one. This is the same question the build asks,
 * and it has to keep answering it every week as episodes unlock - a test frozen
 * at an authoring date would stop noticing the day episode 4 aired.
 */
const dossierNow = Date.now();
/*
 * 015: nothing has aired on the live show, which would make every assertion
 * below vacuous. So the dossier is proved against the show as it will be the
 * day both episodes are out: the same file, each episode given a video.
 */
const released: Show = {
  ...show,
  episodes: show.episodes.map((episode) => ({ ...episode, youtubeId: 'aaaaaaaaaaa' })),
};
const aired = airedEpisodes(released, dossierNow).map((episode) => episode.id);
const crawlerIds = validateCrawlers(crawlersRaw).crawlers.map((crawler) => crawler.id);

/**
 * Words a locked card, and therefore the whole shipped sample set, must not
 * contain: nobody in the samples has died, so any of these means the copy has
 * drifted into a register it is not allowed to use (spec, leak prevention).
 */
const FORBIDDEN = /deceased|death|final|killed|memorial/i;

describe('content/status/*.json', () => {
  it('has a file for every crawler in the roster', () => {
    for (const id of crawlerIds) {
      expect(existsSync(resolve(contentDir, `${id}.json`)), id).toBe(true);
    }
  });

  it('validates against contracts/content.schema.json', () => {
    for (const id of crawlerIds) {
      const ok = validateContentSchema(readJson(resolve(contentDir, `${id}.json`)));
      expect(validateContentSchema.errors ?? [], id).toEqual([]);
      expect(ok, id).toBe(true);
    }
  });

  /** The build's own lint, against the live show.json. An error here fails the build. */
  it('passes the lint with no errors', () => {
    for (const id of crawlerIds) {
      const parsed = parseAuthored(readJson(resolve(contentDir, `${id}.json`)), id);
      expect(parsed.errors, id).toEqual([]);
      const lint = lintUpdates(
        parsed.updates,
        aired,
        show.episodes.map((episode) => episode.id),
      );
      expect(lint.errors, id).toEqual([]);
    }
  });

  /*
   * The feature's invariant, proved on the shipped data: one card per aired
   * episode for everyone, whether the author wrote two cards (mimi), one
   * (xo) or none at all (veil).
   */
  it('compiles to exactly one card per aired episode, for all four', () => {
    for (const crawler of validateCrawlers(crawlersRaw).crawlers) {
      const parsed = parseAuthored(readJson(resolve(contentDir, `${crawler.id}.json`)), crawler.id);
      const file = compileDossier({
        crawler,
        show: released,
        authored: parsed.updates,
        levelAt: () => null,
        now: dossierNow,
      });
      expect(file.updates.map((update) => update.episode), crawler.id).toEqual(aired);
      const ok = validateDossierSchema(JSON.parse(JSON.stringify(file)));
      expect(validateDossierSchema.errors ?? [], crawler.id).toEqual([]);
      expect(ok, crawler.id).toBe(true);
    }
  });

  it('keeps every sample card in the present tense and out of the death register', () => {
    for (const id of crawlerIds) {
      const raw = readFileSync(resolve(contentDir, `${id}.json`), 'utf8');
      expect(raw, `${id} is all alive`).not.toMatch(FORBIDDEN);
      const parsed = parseAuthored(JSON.parse(raw) as unknown, id);
      for (const card of parsed.updates) {
        expect(card.condition, `${id} episode ${String(card.episode)}`).toBe('alive');
      }
    }
  });

  it('says the same thing about a quiet episode for everyone', () => {
    // The generated card is the whole point: identical but for the name.
    expect(quietTitle).not.toMatch(FORBIDDEN);
    expect(quietBody('Veil Ravencrest')).not.toMatch(FORBIDDEN);
    expect(quietBody('Veil Ravencrest')).toContain('Veil Ravencrest');
  });
});
