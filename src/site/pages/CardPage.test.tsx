// @vitest-environment jsdom
/**
 * `/card/:id` (015): one cast member's virtual business card - who they are,
 * a code that opens this page, the show's pitch, its address and its links.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import { CardPage } from './CardPage';
import { siteCopy } from '../copy';
import { copy } from '../../copy';
import { renderSite } from '../../test/renderSite';
import { makeCrawlers, makeShow } from '../../test/fixtures';
import type { Show } from '../../data/types';

const EMAIL = 'dungeoncrawlcast@gmail.com';

function renderCard(id: string, show: Show = { ...makeShow(), contactEmail: EMAIL }) {
  return renderSite(<CardPage />, { show, path: `/card/${id}`, routePath: '/card/:id' });
}

afterEach(cleanup);

describe('CardPage', () => {
  it('names the person, their role and the show', () => {
    renderCard('voice');
    const card = screen.getByTestId('card');
    expect(within(card).getByRole('heading', { level: 1 })).toHaveTextContent('Vera');
    expect(within(card).getByText('The System AI')).toBeInTheDocument();
    expect(within(card).getByText('she/her')).toBeInTheDocument();
    // Named once, on the band; the show's own section opens with what it is.
    expect(within(card).getAllByText('Dungeon Crawl Cast')).toHaveLength(1);
    expect(within(card).getByRole('heading', { level: 2 })).toHaveTextContent(siteCopy.heroEyebrow);
    expect(within(card).getByText(makeShow().pitch as string)).toBeInTheDocument();
  });

  it('gives a player the role line /cast prints: the character they play', () => {
    renderCard('danny');
    expect(screen.getByText(siteCopy.castPlays('Ronald Hudson'))).toBeInTheDocument();
  });

  it('shows a player\'s crawler in the show\'s art, linked to their page', () => {
    const { unmount } = renderCard('danny');
    const strip = screen.getByRole('link', { name: /Ronald Hudson/ });
    expect(strip).toHaveAttribute('href', '/crawlers/stuntman');
    expect(within(strip).getByText('The Stuntman')).toBeInTheDocument();
    expect(strip.querySelector('img')).toHaveAttribute('src', makeCrawlers().crawlers[0].art.bust);
    unmount();

    // The System AI plays nobody, so there is no strip to draw.
    renderCard('voice');
    expect(document.querySelector('a[href^="/crawlers/"]')).toBeNull();
  });

  it('shows the code the build wrote for this member, named for a screen reader', () => {
    renderCard('voice');
    const code = screen.getByRole('img', { name: siteCopy.cardQrAlt('Vera') });
    expect(code).toHaveAttribute('src', '/img/card-qr/voice.svg');
    expect(code).toHaveAttribute('loading', 'eager');
  });

  it('carries the member\'s bio in their own words, and nothing when it is not written', () => {
    const { unmount } = renderCard('danny');
    const bio = screen.getByTestId('card-bio');
    expect(within(bio).getByText('Two sentences about Danny.')).toBeInTheDocument();
    expect(within(bio).getByText('And a second paragraph.')).toBeInTheDocument();
    unmount();

    renderCard('voice');
    expect(screen.queryByTestId('card-bio')).toBeNull();
  });

  it('prints the show address as the link text of a mailto', () => {
    renderCard('voice');
    const link = screen.getByRole('link', { name: EMAIL });
    expect(link).toHaveAttribute('href', `mailto:${EMAIL}`);
  });

  it('has no contact row when the show carries no address', () => {
    renderCard('voice', makeShow());
    expect(screen.queryByText(siteCopy.cardContactLabel)).toBeNull();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('lists the show platforms, and the member\'s own links only when they have some', () => {
    const { unmount } = renderCard('danny');
    expect(screen.getByRole('link', { name: siteCopy.platform.youtube })).toHaveAttribute(
      'href',
      makeShow().links.youtube,
    );
    const own = screen.getByRole('list', { name: siteCopy.castLinksLabel('Danny') });
    expect(within(own).getAllByRole('link')).toHaveLength(2);
    unmount();

    renderCard('voice');
    expect(screen.queryByRole('list', { name: siteCopy.castLinksLabel('Vera') })).toBeNull();
  });

  it('links back to the member on /cast and to the front page', () => {
    renderCard('danny');
    expect(screen.getByRole('link', { name: siteCopy.cardMeetTheCast })).toHaveAttribute(
      'href',
      '/cast#danny',
    );
    expect(screen.getByRole('link', { name: siteCopy.cardAboutTheShow })).toHaveAttribute('href', '/');
  });

  it('carries its own head', () => {
    renderCard('voice');
    expect(document.title).toBe(siteCopy.pageTitle('Vera'));
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toContain(
      '/card/voice',
    );
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      siteCopy.cardDescription('Vera', 'The System AI'),
    );
  });

  it('is the 404 for somebody who is not in the cast', () => {
    renderCard('nobody');
    expect(screen.getByText(copy.notFoundTitle)).toBeInTheDocument();
    expect(screen.queryByTestId('card')).toBeNull();
  });
});
