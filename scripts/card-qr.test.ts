/**
 * The cast cards' QR targets and images (015 FR-1502, FR-1506).
 */
import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import { cardQrSvg, cardQrTargets } from './card-qr';

const BASE = 'https://lightscameracrawl.com';

describe('cardQrTargets', () => {
  it('is one member-page URL per cast member, in file order', () => {
    const cast = { cast: [{ id: 'lulu' }, { id: 'bastion' }] };
    expect(cardQrTargets(cast, BASE)).toEqual([
      { id: 'lulu', url: 'https://lightscameracrawl.com/cast/lulu' },
      { id: 'bastion', url: 'https://lightscameracrawl.com/cast/bastion' },
    ]);
  });

  it('hangs the pages off a deploy base when there is one', () => {
    expect(cardQrTargets({ cast: [{ id: 'madio' }] }, `${BASE}/hub`)[0]?.url).toBe(
      'https://lightscameracrawl.com/hub/cast/madio',
    );
  });

  it('skips a member with no usable id, and survives no cast at all', () => {
    expect(cardQrTargets({ cast: [{ name: 'no id' }, { id: '' }, null] }, BASE)).toEqual([]);
    expect(cardQrTargets(null, BASE)).toEqual([]);
    expect(cardQrTargets({}, BASE)).toEqual([]);
  });
});

describe('cardQrSvg', () => {
  it('is an SVG of exactly the code for that URL, dark on white with a quiet zone', async () => {
    const url = `${BASE}/cast/bastion`;
    const svg = await cardQrSvg(url);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('#ffffff');
    expect(svg).toContain('#131320');
    // The same matrix the encoder gives for this URL at this correction level,
    // plus four light modules on every side.
    const modules = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules.size;
    expect(svg).toContain(`viewBox="0 0 ${modules + 8} ${modules + 8}"`);
  });

  it('differs between two cards', async () => {
    expect(await cardQrSvg(`${BASE}/cast/lulu`)).not.toBe(await cardQrSvg(`${BASE}/cast/madio`));
  });
});
