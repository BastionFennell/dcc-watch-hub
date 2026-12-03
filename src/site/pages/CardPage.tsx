/**
 * `/card/:id` - one cast member's virtual business card (015).
 *
 * Made to be held up on a phone: who this is, on the show's violet, then a code
 * that opens this same page on the phone pointed at it; then, for whoever
 * scanned it, the person in their own words and the show - what it is, how to
 * reach it and where to follow it. One narrow column at every width; a card
 * does not get wider because the screen did.
 *
 * Everything on it is data. The person comes from `cast.json` (the role line is
 * the one `/cast` prints), the show from `show.json`, and the code is a file
 * the build wrote for this id. Empty renders nothing, as everywhere else on
 * the front door: no address means no contact row, no links means no row.
 */
import { Link, useParams } from 'react-router';
import { useShow } from '../../data/ShowContext';
import { useCrawlers } from '../../data/CrawlersContext';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { Seo } from '../seo';
import { siteCopy } from '../copy';
import { asset } from '../media';
import { cardPath, cardQrImage, castAnchor } from '../cast';
import { backdropStyle } from '../backdrop';
import backdrop from '../backdrop.module.css';
import { trackOutbound } from '../analytics';
import { CastLinks } from '../components/CastLinks';
import { SiteFooter } from '../components/SiteFooter';
import { SocialRow } from '../components/SocialRow';
import page from './page.module.css';
import styles from './CardPage.module.css';

export function CardPage() {
  const { id = '' } = useParams();
  const { show } = useShow();
  const { cast, profiles, loading } = useCrawlers();
  const member = cast.find((each) => each.id === id);

  // The cast rides in the prerender payload; only a client-side arrival waits.
  if (member === undefined) {
    return loading || cast.length === 0 ? <div className={page.page} /> : <NotFoundPage />;
  }

  const profile =
    member.crawlerId === undefined
      ? undefined
      : profiles.find((each) => each.id === member.crawlerId);
  // The same line `/cast` prints: the character for a player, the authored role otherwise.
  const role = profile !== undefined ? siteCopy.castPlays(profile.characterName) : (member.role ?? '');
  const email = show?.contactEmail;

  return (
    <div className={`${page.page} ${styles.page}`}>
      <Seo
        title={siteCopy.pageTitle(member.name)}
        description={siteCopy.cardDescription(member.name, role)}
        canonicalPath={cardPath(member.id)}
        ogImage={siteCopy.ogSiteImage}
        ogType="profile"
      />

      <article className={styles.card} data-testid="card">
        {/*
         * The band: the show's violet, the way the Discord block wears it, with
         * the person on it. The role is the card's one gold label - gold is a
         * label or something to press, never text on the canvas.
         */}
        <header className={styles.band}>
          <p className={styles.brand}>
            <img src={asset('/img/dcc-mark.svg')} alt="" width={20} height={20} loading="eager" />
            <span>{show?.title ?? siteCopy.siteName}</span>
          </p>
          <div className={styles.who}>
            <img
              className={styles.photo}
              src={asset(member.photo.card)}
              alt=""
              width={480}
              height={480}
              /* The whole card is the first screen; nothing on it is deferred. */
              loading="eager"
            />
            <div className={styles.whoText}>
              <h1 className={styles.name}>{member.name}</h1>
              {role === '' ? null : (
                /* The span is the gold: a role that wraps gets a strip per
                   line instead of one slab with an orphan in it. */
                <p className={styles.role}>
                  <span>{role}</span>
                </p>
              )}
              {member.pronouns === undefined ? null : (
                <p className={styles.pronouns}>{member.pronouns}</p>
              )}
            </div>
          </div>
        </header>

        <div className={styles.body}>
          {/* No caption: a code on a card says what it is. The alt text names it. */}
          <div className={styles.qr}>
            <img
              className={styles.qrImage}
              src={asset(cardQrImage(member.id))}
              alt={siteCopy.cardQrAlt(member.name)}
              width={259}
              height={259}
              loading="eager"
            />
          </div>

          {/*
           * A player's crawler, in the show's own art: the bust on their
           * backdrop, as the roster draws it, and the way to their page. It
           * says who they are in the show and nothing about how they are doing
           * (constitution VIII). Someone who plays no crawler has no strip.
           */}
          {profile === undefined ? null : (
            <Link className={styles.crawler} to={`/crawlers/${profile.id}`}>
              <img
                className={`${styles.crawlerArt} ${backdrop.backdrop}`}
                style={backdropStyle(profile)}
                src={asset(profile.art.bust)}
                alt=""
                width={64}
                height={64}
                loading="eager"
              />
              <span className={styles.crawlerText}>
                <span className={styles.crawlerArchetype}>{profile.name}</span>
                <span className={styles.crawlerName}>{profile.characterName}</span>
              </span>
            </Link>
          )}

          {member.bio.length === 0 ? null : (
            <div className={styles.bio} data-testid="card-bio">
              {member.bio.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}

          {member.links.length === 0 ? null : (
            <CastLinks links={member.links} label={siteCopy.castLinksLabel(member.name)} />
          )}

          <section className={styles.showBlock} aria-labelledby="card-show">
            {/*
             * The band already names the show, so this section opens with what
             * the show *is* - the gold label the home page and /cast open with.
             */}
            <div className={styles.showHead}>
              <h2 className={page.eyebrow} id="card-show">
                {siteCopy.heroEyebrow}
              </h2>
              {show?.pitch === undefined || show.pitch === '' ? null : (
                <p className={styles.pitch}>{show.pitch}</p>
              )}
            </div>

            {email === undefined || email === '' ? null : (
              <div className={styles.block}>
                <h3 className={styles.label}>{siteCopy.cardContactLabel}</h3>
                <a
                  className={styles.email}
                  href={`mailto:${email}`}
                  onClick={() => trackOutbound('email')}
                >
                  {email}
                </a>
              </div>
            )}

            {show === null ? null : (
              <div className={styles.block}>
                <h3 className={styles.label}>{siteCopy.cardFollowLabel}</h3>
                <SocialRow links={show.links} />
              </div>
            )}
          </section>

          <p className={styles.more}>
            <Link className={styles.moreLink} to={castAnchor(member.id)}>
              {siteCopy.cardMeetTheCast}
            </Link>
            <Link className={styles.moreLink} to="/">
              {siteCopy.cardAboutTheShow}
            </Link>
          </p>
        </div>
      </article>

      <SiteFooter />
    </div>
  );
}

export default CardPage;
