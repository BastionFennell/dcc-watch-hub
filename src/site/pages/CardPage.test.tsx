// @vitest-environment jsdom
/**
 * `/card/:id` (015): the card a cast member holds up - the band, a code that
 * opens their page, the address it carries, and nothing else.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import { CardPage } from './CardPage';
import { siteCopy } from '../copy';
import { copy } from '../../copy';
import { spokenUrl } from '../castCard';
import { renderSite } from '../../test/renderSite';
import { makeShow } from '../../test/fixtures';

function renderCard(id: string) {
  const show = { ...makeShow(), contactEmail: 'dungeoncrawlcast@gmail.com' };
  return renderSite(<CardPage />, { show, path: `/card/${id}`, routePath: '/card/:id' });
}

afterEach(cleanup);

describe('CardPage', () => {
  it('names the person, their role and the show on the band', () => {
    renderCard('voice');
    const card = screen.getByTestId('card');
    expect(within(card).getByRole('heading', { level: 1 })).toHaveTextContent('Vera');
    expect(within(card).getByText('The System AI')).toBeInTheDocument();
    expect(within(card).getByText('she/her')).toBeInTheDocument();
    expect(within(card).getByText('Lights, Camera, Crawl')).toBeInTheDocument();
  });

  it('gives a player the character they play', () => {
    renderCard('danny');
    expect(screen.getByText(siteCopy.castPlays('Ronald Hudson'))).toBeInTheDocument();
  });

  it('shows the code the build wrote for this member, with no caption', () => {
    renderCard('voice');
    const code = screen.getByRole('img', { name: siteCopy.cardQrAlt('Vera') });
    expect(code).toHaveAttribute('src', '/img/card-qr/voice.svg');
    expect(code).toHaveAttribute('loading', 'eager');
    expect(screen.queryByText(/scan/i)).toBeNull();
  });

  it('prints the address the code carries, as a link to the member\'s page', () => {
    renderCard('voice');
    const link = screen.getByRole('link', { name: 'lightscameracrawl.com/cast/voice' });
    expect(link).toHaveAttribute('href', '/cast/voice');
    expect(spokenUrl('/cast/voice')).toBe('lightscameracrawl.com/cast/voice');
  });

  it('is one screen: no bio, no contact row, no platforms, no footer', () => {
    renderCard('danny');
    expect(screen.queryByText('Two sentences about Danny.')).toBeNull();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.queryByRole('link', { name: siteCopy.platform.youtube })).toBeNull();
    expect(screen.queryByText(siteCopy.footerDisclaimer)).toBeNull();
    // The one link on the card is the address under the code.
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('is a tool for the cast, not a page for search: noindex, its own canonical', () => {
    renderCard('voice');
    expect(document.title).toBe(siteCopy.pageTitle(siteCopy.cardTitle('Vera')));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toContain(
      '/card/voice',
    );
  });

  it('is the 404 for somebody who is not in the cast', () => {
    renderCard('nobody');
    expect(screen.getByText(copy.notFoundTitle)).toBeInTheDocument();
    expect(screen.queryByTestId('card')).toBeNull();
  });
});
