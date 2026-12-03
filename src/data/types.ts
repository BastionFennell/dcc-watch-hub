/**
 * Static data contracts. Framework-free: this module is imported by the engine,
 * the app, and the authoring script alike (constitution: Author-Friendly Data Pipeline).
 *
 * Source of truth: dcc-watch-hub-spec.md Â§4 and
 * specs/001-watch-hub-v1/contracts/{show,episode}.schema.json
 */

/* ------------------------------------------------------------------ show */

export interface Floor {
  floor: number;
  label: string;
  episodes: number[];
}

export interface Season {
  season: number;
  floors: Floor[];
}

export interface EpisodeMeta {
  id: number;
  title: string;
  /** Empty means upcoming: named, not released (015, `hasVideo` in `show.ts`). */
  youtubeId: string;
  floor: number;
  durationSec: number;
  dataUrl: string;

  /* Front door fields (011). Every one is optional: a show.json written before
     this feature still loads, and the hub ignores all of them. */
  /** ISO 8601. When the episode went up on YouTube. */
  premiereAt?: string;
  /**
   * ISO 8601. When the System feed (`/ep/:id`) unlocks for this episode.
   * Absent means "live now", so the sample episodes keep working (011 spec).
   */
  hubLiveAt?: string;
  /** One spoiler-safe sentence, shown on `/`, `/watch` and in meta tags. */
  summary?: string;
  /** Share image; defaults to `/og/ep{id}.png` when absent. */
  ogImage?: string;
}

export interface ShowLinks {
  youtube: string;
  discord: string;
  /* 011: the social row on `/community`. Absent means the platform is not shown. */
  tiktok?: string;
  bluesky?: string;
  instagram?: string;
}

export interface Show {
  title: string;
  seasons: Season[];
  episodes: EpisodeMeta[];
  links: ShowLinks;
  /**
   * Optional show-level entity registry (007, FR-600). A leading slash, resolved
   * against `BASE_URL` at fetch time exactly like `EpisodeMeta.dataUrl`. Absent
   * means the show has no registry: no strip, no tab, no `/registry` link.
   */
  registryUrl?: string;
  /**
   * Optional show-level spell registry (008 revision 4). Same rules as
   * `registryUrl`: a leading slash, resolved against `BASE_URL`. Absent means
   * no crawler sheet can carry a `ref`, and every spell entry stands alone.
   */
  spellsUrl?: string;

  /* Front door fields (011). Optional, and unread by the hub. */
  /** The H1 of the home page. */
  tagline?: string;
  /** The paragraph under the tagline: what the show is, in two sentences. */
  pitch?: string;
  /** "New crawls every other week." Shown on `/` and `/community`. */
  cadence?: string;
  /** The hero embed on `/`; falls back to the newest episode when absent. */
  trailerYoutubeId?: string;
  /** The show's contact address, printed on the cast cards (015). Absent means no row. */
  contactEmail?: string;
}

/* ------------------------------------------------- front door (011) */

/** The System text the crawler entered the dungeon with. */
export interface CrawlerEntryAchievement {
  title: string;
  text: string;
  box?: string;
  item?: string;
  /**
   * The verbatim reward paragraph, as the System read it out - what the box
   * contains and what the item does. Rendered under the "Reward: {box} -> {item}"
   * payout line; absent for an achievement that paid out nothing quotable.
   */
  reward?: string;
}

/**
 * One row of `crawlers.json` (011). `id` is the hub crawler id (`mimi`, ...)
 * so the build-time `status.json` joins onto it without a mapping table.
 */
export interface CrawlerProfile {
  id: string;
  /** Archetype name: "The Stuntman". */
  name: string;
  characterName: string;
  handle: string;
  /** The character's pronouns as on the sheet ("she/they"); drives the dossier heading (012). */
  pronouns?: string;
  /*
   * No `player` field (014): a crawler says nothing about the person who plays
   * them. `cast.json` points the other way - a member names their crawler - so
   * the fact lives in one place and the two files cannot disagree.
   */
  concept: string;
  /** "What was in their pockets when the world ended", one item per line. */
  pockets: string[];
  entryAchievement?: CrawlerEntryAchievement;
  /** `lineup` is the trimmed full figure the home hero stands side by side. */
  art: { bust: string; full?: string; lineup?: string };
  /** The crawler's own colour behind their art, as a hex: `#a81f5c`. */
  backdrop?: string;
  og?: string;
  /*
   * No `status` field (012): a crawler's condition is not a property of the
   * roster. It lives in the dossier, inside the per-episode cards a reader has
   * chosen to reveal, because a pill on the hero is a spoiler that arrives
   * before anyone asked for it (constitution VIII, "absence is never a signal").
   */
}

/** The whole `crawlers.json` file. `todo` is the author's fill-in list. */
export interface CrawlerRoster {
  crawlers: CrawlerProfile[];
  todo?: string[];
}

/* ------------------------------------------------- the cast (014) */

/** The platforms a cast link may name: the show's five, two named link hubs, plus a generic hub/site. */
export const CAST_LINK_KINDS = [
  'youtube',
  'discord',
  'tiktok',
  'bluesky',
  'instagram',
  'linktree',
  'beacons',
  /* 015: a newsletter is not a link hub, and "Links" undersells it. */
  'substack',
  'links',
] as const;
export type CastLinkKind = (typeof CAST_LINK_KINDS)[number];

/** One of a cast member's links. Rendered in authored order; a kind may repeat. */
export interface CastLink {
  kind: CastLinkKind;
  url: string;
}

/** A real person on the show. Exactly one of `crawlerId` / `role` is set. */
export interface CastMember {
  /** A slug; the `/cast#id` anchor. Changing it breaks links people have shared. */
  id: string;
  name: string;
  /** Slash form: "she/they". */
  pronouns?: string;
  /** The crawler they play; the role line is derived from it. */
  crawlerId?: string;
  /** Authored, for someone who plays no crawler ("The System AI"). */
  role?: string;
  /** Paragraphs, in their own words. `[]` means not written yet, and renders nothing. */
  bio: string[];
  /** Leading-slash paths: a 480x480 card photo and a 96x96 crawler-page credit photo. */
  photo: { card: string; credit: string };
  /** Authored order; `[]` means none. */
  links: CastLink[];
}

/** The whole `cast.json` file. Array order is display order on `/cast`. */
export interface CastFile {
  cast: CastMember[];
  todo?: string[];
}

/** One crawler's live line, reduced from the newest published episode. */
export interface CrawlerStatus {
  level: number;
  hp: Hp;
  floor: number;
  lastEpisodeId: number;
}

/**
 * `dist/data/status.json`, generated at build time and never committed.
 * `episodeId` is `null` when no episode is past its `hubLiveAt` yet.
 */
export interface StatusFile {
  generatedAt: string;
  episodeId: number | null;
  crawlers: Record<string, CrawlerStatus>;
  /**
   * Precomputed by the build: crawler id -> the ids of every published episode
   * whose data names them, ascending. It fed the crawler page's "Appears in"
   * list until that was dropped (011 R2, 2026-09-25); no page reads it today,
   * and a status file written before 011 T1125 carries none.
   */
  appearances?: Record<string, number[]>;
}

/* ---------------------------------------------- the dossier (012) */

/**
 * A crawler's condition, as the System files it. Sticky: once a card reports
 * `deceased`, no later card may report `alive` (the build lint fails on it).
 * Death is authored, never inferred from an event log.
 */
export type CrawlerCondition = 'alive' | 'deceased';

export const CRAWLER_CONDITIONS = [
  'alive',
  'deceased',
] as const satisfies readonly CrawlerCondition[];

/**
 * `update` is a card with news in it; `quiet` is a card that says there is
 * none. Both are real cards: a crawler who dies in Episode 9 keeps getting one
 * per episode forever, so a short list can never be read as a death notice.
 */
export type DossierKind = 'update' | 'quiet';

export const DOSSIER_KINDS = ['update', 'quiet'] as const satisfies readonly DossierKind[];

/**
 * One card as the author writes it in `content/status/<id>.json` (012).
 *
 * `floor` is absent on purpose - it comes from `show.json`, so the two can
 * never disagree - and `level: null` means "ask the hub reducer what this
 * crawler's level was at the end of that episode".
 */
export interface AuthoredUpdate {
  episode: number;
  kind: DossierKind;
  onCamera: boolean;
  /** <= 60 characters, present tense, System voice. */
  title: string;
  /** 1-3 sentences, present tense, System voice. */
  body: string;
  /** 0-3 short mono facts. */
  chips: string[];
  /** `null` derives the level from the reducer at the end of the episode. */
  level: number | null;
  condition: CrawlerCondition;
}

/** The whole authored file. An author with nothing to say ships `updates: []`. */
export interface AuthoredDossier {
  id: string;
  updates: AuthoredUpdate[];
}

/**
 * One compiled card, as it ships: every hole the author left is filled, so the
 * component never has to derive anything but the strip.
 */
export interface DossierCard {
  episode: number;
  floor: number;
  kind: DossierKind;
  onCamera: boolean;
  title: string;
  body: string;
  chips: string[];
  level: number;
  condition: CrawlerCondition;
}

/**
 * `public/data/dossier/<id>.json`, generated at build time and never committed:
 * exactly one card per *aired* episode, ascending. Cards for episodes past
 * their `hubLiveAt` are the only ones that exist here, so an unaired card
 * cannot leak through the bundle, the payload or a devtools tab.
 */
export interface DossierFile {
  id: string;
  generatedAt: string;
  updates: DossierCard[];
}

/**
 * The `<script id="__DCC__">` payload a prerendered page carries (011). `show`
 * and `crawlers` stay `unknown` because they go through the same validators the
 * fetched files do - an embedded blob is not more trusted than a fetched one.
 */
export interface Embedded {
  route: string;
  show: unknown;
  crawlers: unknown;
  status: StatusFile | null;
  /**
   * 012: the dossier for this route's crawler, on `/crawlers/:id` only. Absent
   * on every other route and on a payload written before 012.
   */
  dossier?: DossierFile | null;
  /**
   * 014: the raw `cast.json`, on every route. `unknown` for the same reason as
   * `crawlers`; absent on a payload written before 014, which then fetches.
   */
  cast?: unknown;
}

/* -------------------------------------------------------------- registry */

/**
 * The three kinds the author fixed (007 assumptions). Ordinary mobs are not
 * registry entities; `vendor` reads "Vendor / Guide" and `ally` "Ally / Faction".
 */
export type EntityKind = 'boss' | 'vendor' | 'ally';

export const ENTITY_KINDS = ['boss', 'vendor', 'ally'] as const satisfies readonly EntityKind[];

/** One unlockable line of an entity's file. `id` is what an `unlock` names. */
export interface EntityFact {
  id: string;
  text: string;
}

/** A registry entity (FR-600). `intro` is spoiler-free: it may show on first sight. */
export interface Entity {
  id: string;
  name: string;
  kind: EntityKind;
  portrait?: string;
  floor?: number;
  aliases?: string[];
  intro: string;
  facts: EntityFact[];
}

/** The whole `npcs.json` file: nothing but entities. */
export interface Registry {
  entities: Entity[];
}

/* -------------------------------------------------- spell registry (008 R4) */

/** An `Attack` needs a Spell Skill Check; a `Passive` simply happens. */
export type SpellKind = 'attack' | 'passive';

export const SPELL_KINDS = ['attack', 'passive'] as const satisfies readonly SpellKind[];

/** One UPGRADES line: "Rank 5: +1d4 base damage". */
export interface SpellUpgrade {
  rank: number;
  text: string;
}

/**
 * One row of the book's Spell Skills chapter (008 revision 4), transcribed as
 * the show's shared definition so a crawler sheet can point at it instead of
 * restating it. Every field but `id`, `name`, `kind`, `manaCost`,
 * `description` and `upgrades` is optional, because the book leaves them out.
 */
export interface SpellDef {
  id: string;
  name: string;
  /** Parenthesised alternatives on the headline ("Astral Hand, Astral Claw"). */
  aliases?: string[];
  /** The System's flavour line under the headline. */
  quote?: string;
  kind: SpellKind;
  /** "Interrupt" on the type line: the Spell can be cast out of turn. */
  interrupt?: boolean;
  /** Bludgeoning, Necrotic, Fire, Ice, Electric, Force, Sonic, ... */
  damageType?: string;
  areaOfEffect?: boolean;
  /** 0 is the book's "Mana Cost: None" (Protective Shell). */
  manaCost: number;
  range?: string;
  duration?: string;
  aiFavor?: number;
  limitations?: string;
  cooldown?: string;
  description: string;
  baseDamage?: string;
  /** Empty when the book says "None". */
  upgrades: SpellUpgrade[];
  /** The SPELLS CHART's d100 range, inclusive. */
  roll?: [number, number];
  page?: number;
}

/** The whole `spells.json` file: nothing but spell definitions. */
export interface SpellRegistry {
  spells: SpellDef[];
}

/* --------------------------------------------------------------- episode */

/** `[row, col]` into the floor grid. */
export type Cell = [number, number];

/**
 * A health bar, measured in HB *slots* - never in hit points.
 *
 * The DCC sheet prints the health bar as a ten-slot strip (10%..100%), and the
 * rules count in slots: a heal reads "2 HB slots", not "12 hit points". So
 * `max` is 10 for every crawler and `current` is how many of those ten slots
 * are still lit (author, 2026-09-25). The field stays a plain number rather
 * than a literal 10 - a future floor is free to hand somebody a longer bar, and
 * every selector already scales into ten segments - but `validate.ts` warns on
 * any sheet whose `max` is not 10, because that is nearly always the old
 * mistake of writing hit points into a slot count.
 *
 * `mana` reuses this shape (009) and is *not* in slots: a pool is counted
 * one-for-one, so its `max` is the crawler's INT.
 */
export interface Hp {
  current: number;
  max: number;
}

/** One row of the sheet's SKILLS section (v2, FR-113; `desc` added by 008 R2). */
export interface SkillEntry {
  name: string;
  rank?: number;
  /** The sheet's Notes column, shown in the tile's tooltip (008 R2). */
  desc?: string;
}

/**
 * One Hotlist mark (008 revision 2). The sheet writes a short name, sometimes a
 * count, and sometimes a paragraph explaining it; a plain string is still legal
 * everywhere and means `{ name }`.
 */
export interface HotlistEntry {
  /** Absent only when `ref` names a registry spell that supplies the name. */
  name?: string;
  /** A `SpellDef.id` (008 revision 4): the mark is a spell the book carries. */
  ref?: string;
  qty?: number;
  desc?: string;
}

/** One carried item (008 revision 2). Same shape, same string shorthand. */
export interface InventoryEntry {
  name: string;
  qty?: number;
  desc?: string;
}

/**
 * One inscribed spell (008 revision 2): the sheet's name, its rank, what it
 * costs to cast, and the full text the record shows in a tooltip.
 */
export interface SpellEntry {
  /** Absent only when `ref` names a registry spell that supplies the name. */
  name?: string;
  /**
   * A `SpellDef.id` (008 revision 4). The entry then inherits the book's name,
   * mana cost and text; `mana` and `desc` below stay explicit overrides, for
   * homebrew and scroll-only spells the registry has no row for.
   */
  ref?: string;
  rank?: number;
  mana?: number;
  desc?: string;
}

/**
 * The sheet's gear slots (003 revision 2, R2-FR-220). `accessory` is the one
 * slot that holds a list; every other slot holds at most one item.
 */
export type GearSlot = 'head' | 'torso' | 'arms' | 'hands' | 'legs' | 'feet' | 'accessory';

export const GEAR_SLOTS = [
  'head',
  'torso',
  'arms',
  'hands',
  'legs',
  'feet',
  'accessory',
] as const satisfies readonly GearSlot[];

/** A crawler's starting gear. Every field is optional; absent means empty. */
export interface Gear {
  head?: string;
  torso?: string;
  arms?: string;
  hands?: string;
  legs?: string;
  feet?: string;
  accessories?: string[];
}

/** The sheet's five stats. All five are present or the block is absent (v2, FR-113). */
export interface CrawlerStats {
  str: number;
  int: number;
  con: number;
  dex: number;
  cha: number;
}

export interface Crawler {
  id: string;
  name: string;
  handle: string;
  player: string;
  level: number;
  hp: Hp;
  portrait: string;
  class: string | null;
  /** Strings are the v1 shorthand for `{ name }` (008 R2). */
  inventory: (string | InventoryEntry)[];
  rank: number | null;

  /* Optional sheet fields (v2, FR-113). Absent in every v1 file. */
  race?: string;
  pronouns?: string;
  crawlerNumber?: string | number;
  stats?: CrawlerStats;
  /**
   * Mana (009). Absent means the rule applies: max = `stats.int`, current = max
   * (see `fromInitialState`), so a sheet that never wrote a mana box still gets
   * one. Present, it wins verbatim - a sheet is allowed to disagree with the rule.
   */
  mana?: Hp;
  hotlist?: (string | HotlistEntry)[];
  skills?: SkillEntry[];
  /** The sheet's spell list (008 revision 2); absent means none inscribed. */
  spells?: SpellEntry[];

  /* Optional gear and art (003 revision 2, R2-FR-220/224). */
  /** Gear worn at t = 0; `equip`/`unequip` events move it from there. */
  gear?: Gear;
  /** Full-figure illustration path. The bust `portrait` stays for the rail. */
  art?: string;
}

export interface Grid {
  cols: number;
  rows: number;
}

export interface MapState {
  floor: number;
  grid: Grid;
  revealed: Cell[];
}

export interface InitialState {
  party: Crawler[];
  map: MapState;
}

export interface EpisodeData {
  episodeId: number;
  initialState: InitialState;
  events: AnyEvent[];
}

/* ----------------------------------------------------------------- events */

interface EventBase {
  /** Seconds into the final edited video. Never negative. */
  t: number;
}

export interface SystemMessageEvent extends EventBase {
  type: 'system_message';
  text: string;
}

export interface AchievementEvent extends EventBase {
  type: 'achievement';
  actor: string;
  title: string;
  desc?: string;
}

export interface LootEvent extends EventBase {
  type: 'loot';
  actor: string;
  item: string;
  source?: string;
}

export interface HpEvent extends EventBase {
  type: 'hp';
  actor: string;
  current: number;
  max: number;
}

/**
 * A mana reading (009), the `hp` event's shape with an optional `max`: a dip
 * that leaves the pool alone omits it and the reducer keeps the standing max.
 */
export interface ManaEvent extends EventBase {
  type: 'mana';
  actor: string;
  current: number;
  max?: number;
}

export interface LevelUpEvent extends EventBase {
  type: 'level_up';
  actor: string;
  level: number;
}

/**
 * One crawler's standing on the leaderboard. DCC has individual rank only -
 * there is no party rank (003 revision 2, T334; supersedes v1/v2 FR-141).
 */
export interface RankEvent extends EventBase {
  type: 'rank';
  actor: string;
  rank: number;
}

export interface MapRevealEvent extends EventBase {
  type: 'map_reveal';
  cells: Cell[];
  label?: string;
}

export interface SponsorEvent extends EventBase {
  type: 'sponsor';
  text: string;
  durationSec: number;
}

export type ChapterKind = 'boss' | 'loot' | 'achievement' | 'levelup' | 'story';

export interface ChapterEvent extends EventBase {
  type: 'chapter';
  label: string;
  kind: string;
}

export interface StatusEvent extends EventBase {
  type: 'status';
  actor: string;
  add: string[];
  remove: string[];
}

export interface InventoryEvent extends EventBase {
  type: 'inventory';
  actor: string;
  add: string[];
  remove: string[];
}

export interface NoteEvent extends EventBase {
  type: 'note';
  text: string;
}

/* --- v2 events (FR-112). Old files simply do not carry them. --- */

/** Adds a skill, or updates its rank when one is given. */
export interface SkillEvent extends EventBase {
  type: 'skill';
  actor: string;
  name: string;
  rank?: number;
  desc?: string;
}

/**
 * Adds a spell, or amends it when rank, mana cost or text is given (008 R2).
 * Upserts by name, exactly like `skill`.
 */
export interface SpellEvent extends EventBase {
  type: 'spell';
  actor: string;
  /** Absent only when `ref` names a registry spell (008 revision 4). */
  name?: string;
  /** A `SpellDef.id`; the upsert key is `ref ?? name`. */
  ref?: string;
  rank?: number;
  mana?: number;
  desc?: string;
}

export interface ClassEvent extends EventBase {
  type: 'class';
  actor: string;
  class: string;
}

export interface HotlistEvent extends EventBase {
  type: 'hotlist';
  actor: string;
  add: string[];
  remove: string[];
}

/* --- 003 revision 2 events (R2-FR-220). --- */

/** Wears `item` in `slot`; `accessory` appends to the accessory list. */
export interface EquipEvent extends EventBase {
  type: 'equip';
  actor: string;
  slot: GearSlot;
  item: string;
}

/** Clears `slot`; for `accessory`, removes `item` or the last accessory. */
export interface UnequipEvent extends EventBase {
  type: 'unequip';
  actor: string;
  slot: GearSlot;
  item?: string;
}

/* --- 007 events (FR-601). Old files simply do not carry them. --- */

/** What the System filed about an entity at this moment (research R2). */
export type NpcAction = 'met' | 'seen' | 'update' | 'defeated';

export const NPC_ACTIONS = [
  'met',
  'seen',
  'update',
  'defeated',
] as const satisfies readonly NpcAction[];

/**
 * One beat about a registry entity. `id` points at `Registry.entities[].id`;
 * an id the registry does not carry still renders in the feed under its raw id
 * (spec US1 scenario 5). `unlock` names facts on that entity.
 */
export interface NpcEvent extends EventBase {
  type: 'npc';
  id: string;
  action: NpcAction;
  note?: string;
  unlock?: string[];
  /** The crawler the beat belongs to, when it belongs to one. */
  actor?: string;
}

/** A well-formed event of a type this version understands. */
export type Event =
  | SystemMessageEvent
  | AchievementEvent
  | LootEvent
  | HpEvent
  | ManaEvent
  | LevelUpEvent
  | RankEvent
  | MapRevealEvent
  | SponsorEvent
  | ChapterEvent
  | StatusEvent
  | InventoryEvent
  | NoteEvent
  | SkillEvent
  | SpellEvent
  | ClassEvent
  | HotlistEvent
  | EquipEvent
  | UnequipEvent
  | NpcEvent;

/**
 * Anything the reducer, feed, toast, and timeline must ignore without crashing:
 * a future schema's event type, or a known type missing required fields (FR-006).
 */
export interface UnknownEvent extends EventBase {
  type: 'unknown';
  raw: unknown;
}

export type AnyEvent = Event | UnknownEvent;

export type EventType = Event['type'];

export const KNOWN_EVENT_TYPES = [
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
  'npc',
] as const satisfies readonly EventType[];

export const CHAPTER_KINDS = ['boss', 'loot', 'achievement', 'levelup', 'story'] as const;

export function isKnownEvent(event: AnyEvent): event is Event {
  return event.type !== 'unknown';
}
