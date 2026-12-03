/**
 * The head of a cast member's card and of their page (015): the show's violet,
 * the way the Discord block wears it, with the person on it.
 *
 * The role is the one gold label - gold is a label or something to press, never
 * text on the canvas - and it is the line `/cast` prints: the character for a
 * player, the authored role for anyone else. The name is the page's `h1`.
 */
import type { CastMember, CrawlerProfile } from '../../data/types';
import { castRole } from '../castCard';
import { asset } from '../media';
import styles from './CastBand.module.css';

export interface CastBandProps {
  member: CastMember;
  /** The crawler this member plays, when they play one and the roster has it. */
  profile?: CrawlerProfile;
  /** The show's title, for the brand line. */
  showTitle: string;
  /** `large` is the card held up on a phone; the default heads the page. */
  size?: 'large';
}

export function CastBand({ member, profile, showTitle, size }: CastBandProps) {
  const role = castRole(member, profile);

  return (
    <header className={styles.band} data-size={size}>
      <p className={styles.brand}>
        <img src={asset('/img/dcc-mark.svg')} alt="" width={20} height={20} loading="eager" />
        <span>{showTitle}</span>
      </p>
      <div className={styles.who}>
        <img
          className={styles.photo}
          src={asset(member.photo.card)}
          alt=""
          width={480}
          height={480}
          /* The band is the first thing on either surface; never deferred. */
          loading="eager"
        />
        <div className={styles.whoText}>
          <h1 className={styles.name}>{member.name}</h1>
          {role === '' ? null : (
            /* The span is the gold: a role that wraps gets a strip per line
               instead of one slab with an orphan in it. */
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
  );
}

export default CastBand;
