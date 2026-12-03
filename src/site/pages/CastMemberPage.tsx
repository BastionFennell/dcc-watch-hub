/**
 * `/cast/:id` - one cast member's own page (015), and where the code on their
 * card lands.
 *
 * For whoever just scanned it: the person on the show's violet, their crawler
 * in the show's own art, their bio in their own words and their links; then
 * the show - what it is, how to reach it and where to follow it. No code here:
 * the reader already has the page. It scrolls, and that is fine.
 *
 * Everything on it is data. The person comes from `cast.json`, the show from
 * `show.json`. Empty renders nothing, as everywhere else on the front door: no
 * bio means no paragraphs, no address means no contact row.
 */
import { Link, useParams } from 'react-router';
import { useShow } from '../../data/ShowContext';
import { useCrawlers } from '../../data/CrawlersContext';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { Seo } from '../seo';
import { siteCopy } from '../copy';
import { asset } from '../media';
import { cardPath, castMemberPath } from '../cast';
import { backdropStyle } from '../backdrop';
import backdrop from '../backdrop.module.css';
import { trackOutbound } from '../analytics';
import { castRole } from '../castCard';
import { CastBand } from '../components/CastBand';
import { CastLinks } from '../components/CastLinks';
import { SiteFooter } from '../components/SiteFooter';
import { SocialRow } from '../components/SocialRow';
import page from './page.module.css';
import styles from './CastMemberPage.module.css';

export function CastMemberPage() {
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
  const role = castRole(member, profile);
  const email = show?.contactEmail;

  return (
    <div className={`${page.page} ${styles.page}`}>
      <Seo
        title={siteCopy.pageTitle(member.name)}
        description={siteCopy.cardDescription(member.name, role)}
        canonicalPath={castMemberPath(member.id)}
        ogImage={siteCopy.ogSiteImage}
        ogType="profile"
      />

      <article className={styles.card} data-testid="cast-member">
        <CastBand
          member={member}
          profile={profile}
          showTitle={show?.title ?? siteCopy.siteName}
        />

        <div className={styles.body}>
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
            <Link className={styles.moreLink} to="/cast">
              {siteCopy.cardMeetTheCast}
            </Link>
            <Link className={styles.moreLink} to="/">
              {siteCopy.cardAboutTheShow}
            </Link>
            {/* The way to the card itself: how a cast member finds theirs. */}
            <Link className={styles.moreLink} to={cardPath(member.id)}>
              {siteCopy.cardShowLink}
            </Link>
          </p>
        </div>
      </article>

      <SiteFooter />
    </div>
  );
}

export default CastMemberPage;
