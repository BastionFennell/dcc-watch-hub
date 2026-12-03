// @vitest-environment jsdom
/**
 * 015 FR-1513, FR-1514: before launch the hub is one notice. An upcoming
 * episode's page mounts no player and fetches no episode data, and the Codex
 * indexes nothing and says why.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from '../App';
import { copy } from '../copy';
import { makeCast, makeCrawlers, makeRegistry, makeShow, makeSpells, makeStatus } from '../test/fixtures';

const requested: string[] = [];

function json(body: unknown): Promise<Response> {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } }),
  );
}

/** `makeShow()` before launch: every episode named, none released. */
function upcomingShow() {
  const show = makeShow();
  for (const episode of show.episodes) episode.youtubeId = '';
  return show;
}

function renderApp(path: string, show = upcomingShow()) {
  vi.stubGlobal('fetch', (input: RequestInfo | URL) => {
    const url = String(input);
    requested.push(url);
    if (url.includes('show.json')) return json(show);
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

beforeEach(() => {
  requested.length = 0;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('/ep/:id for an upcoming episode', () => {
  it('is one System notice naming the episode, with a way back', async () => {
    renderApp('/ep/1');
    const notice = await screen.findByTestId('episode-upcoming');
    expect(notice).toHaveTextContent(copy.upcomingTitle);
    expect(notice).toHaveTextContent(copy.upcomingBody('Episode 1 - The World Dungeon'));
    expect(screen.getByRole('link', { name: copy.returnToArchive })).toHaveAttribute('href', '/watch');
  });

  it('mounts no stage and fetches no episode data', async () => {
    renderApp('/ep/1');
    await screen.findByTestId('episode-upcoming');
    expect(screen.queryByTestId('video-stage')).toBeNull();
    expect(document.querySelector('iframe')).toBeNull();
    expect(requested.some((url) => /ep\d+\.json/.test(url))).toBe(false);
  });

  it('still opens a released episode beside an upcoming one', async () => {
    const show = makeShow();
    show.episodes[1].youtubeId = '';
    renderApp('/ep/1', show);
    expect(await screen.findByTestId('video-stage')).toBeInTheDocument();
    expect(screen.queryByTestId('episode-upcoming')).toBeNull();
  });
});

describe('/codex before launch', () => {
  it('indexes nothing and says the Codex has not opened', async () => {
    renderApp('/codex');
    await waitFor(() =>
      expect(screen.getByTestId('registry-empty')).toHaveTextContent(copy.registryNotOpen),
    );
    expect(requested.some((url) => /ep\d+\.json/.test(url))).toBe(false);
  });
});
