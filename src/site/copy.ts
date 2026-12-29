/**
 * Marketing copy (011). Plain voice: the System speaks only inside a SystemBox,
 * and these strings are what a stranger reads on the way in.
 *
 * `src/copy.ts` stays the hub's voice; this file is the front door's, so a
 * change to one never disturbs the other. Wave B appends to the end of this
 * object, exactly as the hub's copy file is extended.
 */
import { metaCopy } from './meta';
import { copy } from '../copy';

export const siteCopy = {
  /*
   * The head's vocabulary, kept in its own module so the hub's entry chunk can
   * import those dozen strings without the rest of this file (see meta.ts).
   */
  ...metaCopy,

  // The header's nav labels, which live in the hub's copy file (see there).
  siteNavLabel: copy.siteNavLabel,
  navWatch: copy.navWatch,
  navCrawlers: copy.navCrawlers,
  navCast: copy.navCast,
  navCommunity: copy.navCommunity,

  // The gated call to action (011 §2.1). Before `hubLiveAt` the only place to
  // watch is YouTube; after it, the System feed opens.
  watchOnYouTube: 'Watch on YouTube',
  openSystemFeed: 'Watch in the Augmented Viewer',

  /* ------------------------------------------------ Wave B (011 §3, §4, §6) */

  // --- home hero
  heroEyebrow: 'A Dungeon Crawler Carl actual play',
  browseEveryEpisode: 'Browse every episode',
  /** Shown on an episode whose feed has not opened yet (011 §3.2). */
  countdownChip: (left: string) => `Augmented Viewer unlocks in ${left}`,
  /** An episode the show has named but not released (015): the row's only action. */
  comingSoonChip: 'Coming soon',

  // --- home sections
  latestEpisodeTitle: 'Latest episode',
  meetTheCrawlersTitle: 'Meet the crawlers',
  meetTheCrawlersLead: 'They were a film crew until the world ended.',
  newcomerTitle: 'New to Dungeon Crawler Carl?',
  newcomerBody:
    'It\'s a book series about an apocalyptic game show with a cat who takes it personally. You don\'t need to have read a word of it to watch this.',
  newcomerLink: 'Start with the primer on YouTube',
  discordTitle: 'Join the Discord',
  discordBody: 'Talk episodes, swap theories, and meet other crawlers.',
  discordCta: 'Open the Discord',

  // --- footer
  /*
   * The footer repeats the header's three links, so it needs a name of its own:
   * two landmarks with the same role and the same accessible name are one axe
   * violation (`landmark-unique`) and, worse, two identical stops in a screen
   * reader's landmark list.
   */
  footerNavLabel: 'Footer',
  footerDisclaimer: 'Not affiliated with Matt Dinniman or Renegade Game Studios.',
  footerRights: '© Lights, Camera, Crawl',

  // --- /watch
  watchTitle: 'Every episode',
  watchLead: 'The whole descent, filed by floor, from the first step down.',
  /** The archive reads oldest first, so it offers the other end (011 R3). */
  jumpToLatest: 'Jump to latest',
  backToTop: 'Back to top',
  /** Marks the newest row, in the row's own mono meta line. */
  latestChip: 'LATEST',
  /** A floor the party has not reached yet (011 §3.2). */
  emptyFloor: (floor: number) => `Floor ${floor} - the descent continues.`,
  floorLabel: (floor: number) => `Floor ${floor}`,
  episodeLabel: (id: number) => `Episode ${id}`,

  // --- /crawlers
  crawlersTitle: 'The crawlers',
  crawlersLead: 'The actress, the stuntman, the first AD and the psychic from one film crew are now contestants in the World Dungeon.',
  /*
   * 012 removed the status filter chips, the status pill and the live line.
   * Every word they used to print said something about a crawler's condition,
   * which is now the dossier's to say, per episode, only inside a card the
   * reader opened. Wave B's dossier strings land below.
   */

  // --- /crawlers/:id
  /*
   * The page's one section label, set in mono caps (011 R2). Short on purpose:
   * a signpost over a block of the crawler's own words, not a headline, and a
   * section whose data is empty prints neither the label nor a placeholder.
   * The entry achievement has none - its own kicker is the heading.
   */
  pocketsTitle: 'Pockets',
  /** The achievement's payout line. Rendered with whichever halves exist. */
  reward: (box: string, item: string) => `Reward: ${box} → ${item}`,
  rewardBox: (box: string) => `Reward: ${box}`,
  rewardItem: (item: string) => `Reward: ${item}`,
  /**
   * The System announcing the achievement, in the hub toast's voice but its own
   * words: the toast says a new one just landed, this one has been on the
   * record since the crawl began.
   */
  achievementKicker: 'Achievement unlocked',
  /** The hero's credit. The player's name is bright; the rest is not. */
  playedBy: 'Played by',
  /** The hero's one call to action, on both sides of the `hubLiveAt` gate. */
  startAtEpisodeOne: 'Start at Episode 1',
  prevCrawler: 'Previous crawler',
  nextCrawler: 'Next crawler',

  /* ------------------------------------------ the crawler dossier (012) */
  /*
   * Every word the panel says, in one group. The rule that shapes all of them:
   * a locked card must be able to say what it is without saying anything about
   * what is inside it, so nothing here is written per crawler, per condition or
   * per kind - `LOCKED` and "Reveal the Episode 9 status update" read exactly
   * the same over a quiet card, an update and a death.
   *
   * The quiet card's own words live in `src/site/dossier/quiet.ts`, because the
   * build script says them too and `scripts/**` may not import this file.
   */
  dossier: {
    /** Mono caps over the panel, in the voice of the thing filing the report. */
    eyebrow: 'SYSTEM FEED · CRAWLER DOSSIER',
    /** The h2, in the crawler's own pronoun (see `dossier/derive.ts`). */
    heading: (pronoun: 'he' | 'she' | 'they') =>
      pronoun === 'they' ? 'Where are they now?' : `Where is ${pronoun} now?`,
    /** The panel's band: whose file this is, and how far it runs. */
    fileRange: (first: number, last: number) =>
      first === last ? `EPISODE ${first}` : `EPISODES ${first}-${last}`,
    /** The banner, and the whole of it. The warning sign is the only glyph here. */
    bannerWarning: '⚠ SPOILERS · ONE CARD PER EPISODE',
    /** The strip's three cells. Their values come only from revealed cards. */
    levelLabel: 'LEVEL',
    conditionLabel: 'CONDITION',
    lastOnCameraLabel: 'LAST ON CAMERA',
    /*
     * The two conditions, as the strip prints them. They exist only in the
     * revealed state: an unrevealed cell is a grey pill labelled "Hidden", and
     * the word "Deceased" is never in the document until a reader opens the
     * card that says it.
     */
    alive: 'Alive',
    deceased: 'Deceased',
    /** The strip's third value: the newest revealed episode they were in. */
    lastOnCamera: (episode: number) => `Ep ${episode}`,
    /** What an unrevealed strip cell is called, since it has no text. */
    hiddenValue: 'Hidden',
    /** The row's tag column: the episode, then what kind of row this is. */
    episodeTag: (episode: number) => `EP ${episode}`,
    locked: 'LOCKED',
    reveal: 'REVEAL',
    update: 'UPDATE',
    quiet: 'QUIET',
    /**
     * A locked row's whole accessible name. Deliberately neutral: it names the
     * episode and the action and nothing else, so a screen reader hears the
     * same sentence over every card of every crawler.
     */
    revealAria: (episode: number) => `Reveal the Episode ${episode} status update`,
    /** The footer's count. Identical across crawlers, which is the point. */
    hidden: (count: number) => `${count} update${count === 1 ? '' : 's'} hidden`,
    /** The one bulk control, in its two states. */
    revealAll: 'Reveal all - I\'m caught up',
    hideAll: 'Hide everything again',
    /**
     * The launch state: a deploy with no aired episode yet. It says when the
     * first report lands rather than leaving an empty panel, because an empty
     * panel reads as a fault.
     */
    launch: 'The System files its first report after Episode 1.',
  } as const,

  // --- /community
  communityTitle: 'Keep up with the crawl',
  communityLead: 'Watch new episodes, follow the cast, and join the Lights, Camera, Crawl community.',
  /** The Discord card on /community (the home strip keeps `discordBody`). */
  communityDiscordBody:
    'Talk episodes, swap floor theories, share your favorite moments, and hang out with other crawlers between sessions.',
  followTitle: 'Follow the crawl',
  /** Landmark name for the heading-less closing paragraph. */
  supportAria: 'How to support the show',
  /** Closing paragraph on /community; it has no heading by design (author copy, 2026-09-25). */
  supportBody:
    'If you\'re having fun with the crawl, help us bring a few more people into the dungeon. Subscribe on YouTube, send your favorite episode to a friend, or come hang out with us in Discord. We\'re glad you\'re here.',

  // --- platforms (the social row shows only the ones show.json carries)
  platform: {
    youtube: 'YouTube',
    discord: 'Discord',
    tiktok: 'TikTok',
    bluesky: 'Bluesky',
    instagram: 'Instagram',
    /** Named link hubs a cast member may use (014). */
    linktree: 'Linktree',
    beacons: 'Beacons',
    /** A member's newsletter (015). */
    substack: 'Substack',
    /** Any other link hub or personal site (014): one pill, whatever is behind it. */
    links: 'Links',
  } as const,

  // --- media
  playTrailer: 'Play the trailer',
  playLabel: (title: string) => `Play ${title}`,

  // --- share images and per-page heads
  watchDescription: 'Every episode of Lights, Camera, Crawl, filed by floor.',
  crawlersDescription: 'The four crawlers of Lights, Camera, Crawl, and the players behind them.',
  /*
   * A crawler whose concept is not written yet still needs a description: the
   * archetype is the one line about them that is always true (011 R2).
   */
  crawlerDescription: (name: string, concept: string, archetype: string) =>
    concept === '' ? `${name} - ${archetype} on Lights, Camera, Crawl.` : `${name}. ${concept}`,
  communityDescription:
    'Discord, YouTube and everywhere else Lights, Camera, Crawl turns up, plus how often new crawls land.',

  /* ------------------------------------------------------ the cast (014) */
  /*
   * The page's own words. Bios are data (`cast.json`), not copy: these are only
   * the frame around them, in the site's plain voice - nobody here is being
   * announced, so the System says nothing on this page.
   */
  castTitle: 'The cast',
  castLead: 'The people behind the crawlers, and the voice of the System.',
  castDescription:
    'Meet the cast of Lights, Camera, Crawl: the four players behind the crawlers and the voice of the System.',
  /** A player's role line; the character's name and nothing about their fate. */
  castPlays: (characterName: string) => `Plays ${characterName}`,
  /** Names one card's link list, so five lists on one page are told apart. */
  castLinksLabel: (name: string) => `${name}'s links`,

  /* --------------------------------------------- the cast cards (015) */
  /*
   * `/card/:id`: one person's virtual business card, shown on their own phone
   * and scanned onto someone else's. Plain voice, and very little of it - the
   * name, the role, the pitch and the links are all data.
   */
  /** The code has no caption (author, 2026-12-03); this names it for a screen reader. */
  cardQrAlt: (name: string) => `QR code for ${name}'s Lights, Camera, Crawl page`,
  /** The card's head: it is a tool for the cast, so it says what it is. */
  cardTitle: (name: string) => `${name}'s card`,
  /** On a member's page: the way to the card they hold up. */
  cardShowLink: 'Show as a card',
  /** The label over the show's address; the address itself is the link text. */
  cardContactLabel: 'Contact the show',
  cardFollowLabel: 'Follow the show',
  cardMeetTheCast: 'Meet the cast',
  cardAboutTheShow: 'About the show',
  cardDescription: (name: string, role: string) =>
    role === '' ? `${name} on Lights, Camera, Crawl.` : `${name} - ${role} on Lights, Camera, Crawl.`,
} as const;
