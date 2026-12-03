// @vitest-environment jsdom
/**
 * 015: the card a cast member holds up is the only route with no site header,
 * so a screenshot of it is the card. Their page, one route over, keeps it.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import { copy } from './copy';
import { makeCast, makeCrawlers, makeRegistry, makeShow, makeSpells, makeStatus } from './test/fixtures';

function json(body: unknown): Promise<Response> {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } }),
  );
}

function renderApp(path: string) {
  vi.stubGlobal('fetch', (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes('show.json')) return json(makeShow());
    if (url.includes('cast.json')) return json(makeCast());
    if (url.includes('crawlers.json')) return json(makeCrawlers());
    if (url.includes('status.json')) return json(makeStatus());
    if (url.includes('npcs.json')) return json(makeRegistry());
    if (url.includes('spells.json')) return json(makeSpells());
    return Promise.resolve(new Response('not found', { status: 404 }));
  });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('the app shell on the cast routes (015)', () => {
  it('draws no site header or navigation on /card/:id', async () => {
    renderApp('/card/voice');
    expect(await screen.findByTestId('card')).toBeInTheDocument();
    // The band inside the card is a <header> too; the site's own carries `data-surface`.
    expect(document.querySelector('header[data-surface]')).toBeNull();
    expect(screen.queryByRole('navigation', { name: copy.siteNavLabel })).toBeNull();
  });

  it('keeps the header on /cast/:id', async () => {
    renderApp('/cast/voice');
    expect(await screen.findByTestId('cast-member')).toBeInTheDocument();
    expect(document.querySelector('header[data-surface]')).not.toBeNull();
    expect(screen.getByRole('navigation', { name: copy.siteNavLabel })).toBeInTheDocument();
  });
});
