/**
 * `/card/:id` - the card a cast member holds up (015).
 *
 * One screen, made to be shown on a phone or kept as a screenshot of one: the
 * show's violet band with the person on it, and a code that opens their page
 * (`/cast/:id`) on the phone pointed at it. Nothing else - no navigation (the
 * app shell leaves the header off this route), no footer, no bio, nothing that
 * scrolls. Under the code is the address it encodes, readable, for the day a
 * camera will not cooperate.
 *
 * It is a tool for the cast rather than a page for visitors, so it is
 * `noindex` and stays out of the sitemap.
 */
import { Link, useParams } from 'react-router';
import { useShow } from '../../data/ShowContext';
import { useCrawlers } from '../../data/CrawlersContext';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { Seo } from '../seo';
import { siteCopy } from '../copy';
import { asset } from '../media';
import { cardPath, cardQrImage, castMemberPath } from '../cast';
import { castRole, spokenUrl } from '../castCard';
import { CastBand } from '../components/CastBand';
import styles from './CardPage.module.css';

export function CardPage() {
  const { id = '' } = useParams();
  const { show } = useShow();
  const { cast, profiles, loading } = useCrawlers();
  const member = cast.find((each) => each.id === id);

  // The cast rides in the prerender payload; only a client-side arrival waits.
  if (member === undefined) {
    return loading || cast.length === 0 ? <div className={styles.screen} /> : <NotFoundPage />;
  }

  const profile =
    member.crawlerId === undefined
      ? undefined
      : profiles.find((each) => each.id === member.crawlerId);
  const landing = castMemberPath(member.id);

  return (
    <div className={styles.screen}>
      <Seo
        title={siteCopy.pageTitle(siteCopy.cardTitle(member.name))}
        description={siteCopy.cardDescription(member.name, castRole(member, profile))}
        canonicalPath={cardPath(member.id)}
        ogImage={siteCopy.ogSiteImage}
        noindex
      />

      <article className={styles.card} data-testid="card">
        <CastBand
          member={member}
          profile={profile}
          showTitle={show?.title ?? siteCopy.siteName}
          size="large"
        />

        <div className={styles.code}>
          {/* No caption: a code on a card says what it is. The alt text names it. */}
          <div className={styles.qr}>
            <img
              className={styles.qrImage}
              src={asset(cardQrImage(member.id))}
              alt={siteCopy.cardQrAlt(member.name)}
              width={296}
              height={296}
              loading="eager"
            />
          </div>
          <Link className={styles.url} to={landing}>
            {spokenUrl(landing)}
          </Link>
        </div>
      </article>
    </div>
  );
}

export default CardPage;
