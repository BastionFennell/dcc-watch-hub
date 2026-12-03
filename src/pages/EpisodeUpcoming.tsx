import { Suspense } from 'react';
import { Link } from 'react-router';
import type { EpisodeMeta } from '../data/types';
import { HubHead } from '../site/pages/lazy';
import { copy } from '../copy';
import styles from './NotFoundPage.module.css';

/**
 * `/ep/:id` for an episode with no video yet (015 FR-1513): one System box, in
 * the 404's frame, and a way back. No stage, no feed and no episode data - the
 * page promises nothing it cannot show.
 */
export function EpisodeUpcoming({ episode }: { episode: EpisodeMeta }) {
  return (
    <section className={styles.page} data-testid="episode-upcoming">
      <Suspense fallback={null}>
        <HubHead kind="upcoming" episode={episode} />
      </Suspense>
      <div className={styles.box}>
        <span className={styles.tag}>{copy.systemTag}</span>
        <h1 className={styles.title}>{copy.upcomingTitle}</h1>
        <p className={styles.body}>{copy.upcomingBody(episode.title)}</p>
        <p className={styles.actions}>
          <Link className={styles.action} data-primary to="/watch">
            {copy.returnToArchive}
          </Link>
          <Link className={styles.action} to="/">
            {copy.notFoundHome}
          </Link>
        </p>
      </div>
    </section>
  );
}

export default EpisodeUpcoming;
