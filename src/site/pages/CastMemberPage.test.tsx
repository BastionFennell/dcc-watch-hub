// @vitest-environment jsdom
/**
 * `/cast/:id` (015): one cast member's own page, where their card's code lands -
 * who they are, their crawler, their bio, the show's pitch, address and links.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, screen, within } from '@testing-library/react';
import { CastMemberPage } from './CastMemberPage';
import { siteCopy } from '../copy';
import { copy } from '../../copy';
import { renderSite } from '../../test/renderSite';
import { makeCrawlers, makeShow } from '../../test/fixtures';
import type { Show } from '../../data/types';

const EMAIL = 'dungeoncrawlcast@gmail.com';

function renderMember(id: string, show: Show = { ...makeShow(), contactEmail: EMAIL }) {
  return renderSite(<CastMemberPage />, { show, path: `/cast/${id}`, routePath: '/cast/:id' });
}

afterEach(cleanup);

describe('CastMemberPage', () => {
  it('names the person, their role and the show', () => {
    renderMember('voice');
    const card = screen.getByTestId('cast-member');
    expect(within(card).getByRole('heading', { level: 1 })).toHaveTextContent('Vera');
    expect(within(card).getByText('The System AI')).toBeInTheDocument();
    expect(within(card).getByText('she/her')).toBeInTheDocument();
    // Named once, on the band; the show's own section opens with what it is.
    expect(within(card).getAllByText('Lights, Camera, Crawl')).toHaveLength(1);
    expect(within(card).getByRole('heading', { level: 2 })).toHaveTextContent(siteCopy.heroEyebrow);
    expect(within(card).getByText(makeShow().pitch as string)).toBeInTheDocument();
  });

  it('gives a player the role line /cast prints: the character they play', () => {
    renderMember('danny');
    expect(screen.getByText(siteCopy.castPlays('Ronald Hudson'))).toBeInTheDocument();
  });

  it('shows a player\'s crawler in the show\'s art, linked to their page', () => {
    const { unmount } = renderMember('danny');
    const strip = screen.getByRole('link', { name: /Ronald Hudson/ });
    expect(strip).toHaveAttribute('href', '/crawlers/stuntman');
    expect(within(strip).getByText('The Stuntman')).toBeInTheDocument();
    expect(strip.querySelector('img')).toHaveAttribute('src', makeCrawlers().crawlers[0].art.bust);
    unmount();

    // The System AI plays nobody, so there is no strip to draw.
    renderMember('voice');
    expect(document.querySelector('a[href^="/crawlers/"]')).toBeNull();
  });

  it('carries no code: whoever is reading it already has the page', () => {
    renderMember('voice');
    expect(document.querySelector('img[src*="card-qr"]')).toBeNull();
  });

  it('carries the member\'s bio in their own words, and nothing when it is not written', () => {
    const { unmount } = renderMember('danny');
    const bio = screen.getByTestId('card-bio');
    expect(within(bio).getByText('Two sentences about Danny.')).toBeInTheDocument();
    expect(within(bio).getByText('And a second paragraph.')).toBeInTheDocument();
    unmount();

    renderMember('voice');
    expect(screen.queryByTestId('card-bio')).toBeNull();
  });

  it('prints the show address as the link text of a mailto', () => {
    renderMember('voice');
    const link = screen.getByRole('link', { name: EMAIL });
    expect(link).toHaveAttribute('href', `mailto:${EMAIL}`);
  });

  it('has no contact row when the show carries no address', () => {
    renderMember('voice', makeShow());
    expect(screen.queryByText(siteCopy.cardContactLabel)).toBeNull();
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
  });

  it('lists the show platforms, and the member\'s own links only when they have some', () => {
    const { unmount } = renderMember('danny');
    expect(screen.getByRole('link', { name: siteCopy.platform.youtube })).toHaveAttribute(
      'href',
      makeShow().links.youtube,
    );
    const own = screen.getByRole('list', { name: siteCopy.castLinksLabel('Danny') });
    expect(within(own).getAllByRole('link')).toHaveLength(2);
    unmount();

    renderMember('voice');
    expect(screen.queryByRole('list', { name: siteCopy.castLinksLabel('Vera') })).toBeNull();
  });

  it('links to the cast, the front page and the member\'s own card', () => {
    renderMember('danny');
    expect(screen.getByRole('link', { name: siteCopy.cardMeetTheCast })).toHaveAttribute('href', '/cast');
    expect(screen.getByRole('link', { name: siteCopy.cardAboutTheShow })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: siteCopy.cardShowLink })).toHaveAttribute(
      'href',
      '/card/danny',
    );
  });

  it('carries its own head', () => {
    renderMember('voice');
    expect(document.title).toBe(siteCopy.pageTitle('Vera'));
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toContain(
      '/cast/voice',
    );
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      siteCopy.cardDescription('Vera', 'The System AI'),
    );
  });

  it('is the 404 for somebody who is not in the cast', () => {
    renderMember('nobody');
    expect(screen.getByText(copy.notFoundTitle)).toBeInTheDocument();
    expect(screen.queryByTestId('cast-member')).toBeNull();
  });
});
