/**
 * `/card/:id` - one cast member's virtual business card (015).
 *
 * Made to be held up on a phone: who this is, then a code that opens this same
 * page on the phone pointed at it, then the show - what it is, how to reach it
 * and where to follow it. One narrow column at every width; a card does not get
 * wider because the screen did.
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
        <p className={page.eyebrow}>{siteCopy.heroEyebrow}</p>

        <header className={styles.who}>
          <img
            className={styles.photo}
            src={asset(member.photo.credit)}
            alt=""
            width={96}
            height={96}
            /* The whole card is the first screen; nothing on it is deferred. */
            loading="eager"
          />
          <div className={styles.whoText}>
            <h1 className={styles.name}>{member.name}</h1>
            {role === '' ? null : <p className={styles.role}>{role}</p>}
            <p className={styles.show}>{show?.title ?? siteCopy.siteName}</p>
          </div>
        </header>

        <figure className={styles.qr}>
          <img
            className={styles.qrImage}
            src={asset(cardQrImage(member.id))}
            alt={siteCopy.cardQrAlt(member.name)}
            width={240}
            height={240}
            loading="eager"
          />
          <figcaption className={styles.qrCaption}>{siteCopy.cardScan}</figcaption>
        </figure>

        {show?.pitch === undefined || show.pitch === '' ? null : (
          <p className={styles.pitch}>{show.pitch}</p>
        )}

        {email === undefined || email === '' ? null : (
          <section className={styles.block} aria-labelledby="card-contact">
            <h2 className={styles.label} id="card-contact">
              {siteCopy.cardContactLabel}
            </h2>
            <a
              className={styles.email}
              href={`mailto:${email}`}
              onClick={() => trackOutbound('email')}
            >
              {email}
            </a>
          </section>
        )}

        {show === null ? null : (
          <section className={styles.block} aria-labelledby="card-follow">
            <h2 className={styles.label} id="card-follow">
              {siteCopy.cardFollowLabel}
            </h2>
            <SocialRow links={show.links} />
          </section>
        )}

        {member.links.length === 0 ? null : (
          <section className={styles.block} aria-labelledby="card-own">
            <h2 className={styles.label} id="card-own">
              {siteCopy.castLinksLabel(member.name)}
            </h2>
            <CastLinks links={member.links} label={siteCopy.castLinksLabel(member.name)} />
          </section>
        )}

        <p className={styles.more}>
          <Link className={styles.moreLink} to={castAnchor(member.id)}>
            {siteCopy.cardMeetTheCast}
          </Link>
          <Link className={styles.moreLink} to="/">
            {siteCopy.cardAboutTheShow}
          </Link>
        </p>
      </article>

      <SiteFooter />
    </div>
  );
}

export default CardPage;
