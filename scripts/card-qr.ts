/**
 * The cast cards' QR codes, as pure functions (015 FR-1502, FR-1506).
 *
 * Each card shows a code that opens the card itself, so the person holding the
 * phone can hand their card to someone else's. The decisions live here; the
 * script beside this file (`build-card-qr.ts`) is paths and bytes.
 */
import QRCode from 'qrcode';
import { cardPath } from '../src/site/cast';

export interface CardQrTarget {
  /** The cast member's id; the file is `<id>.svg`. */
  id: string;
  /** The absolute URL the code encodes. */
  url: string;
}

/** One target per cast member with a usable id, in `cast.json` order. */
export function cardQrTargets(cast: unknown, canonicalBase: string): CardQrTarget[] {
  const members =
    typeof cast === 'object' && cast !== null && Array.isArray((cast as { cast?: unknown }).cast)
      ? ((cast as { cast: unknown[] }).cast)
      : [];
  const targets: CardQrTarget[] = [];
  for (const member of members) {
    const id = (member as { id?: unknown } | null)?.id;
    if (typeof id !== 'string' || id === '') continue;
    targets.push({ id, url: `${canonicalBase}${cardPath(id)}` });
  }
  return targets;
}

/**
 * The code as an SVG string: the canvas colour on white, medium error
 * correction, and the four-module quiet zone the standard asks for - a scanner
 * needs the light border as much as it needs the dark squares.
 */
export function cardQrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 4,
    color: { dark: '#131320', light: '#ffffff' },
  });
}
