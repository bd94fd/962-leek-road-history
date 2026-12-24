import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { filterPublicStories } from '../utils/publicVisibility';

describe('Real-data <App /> StoryReaderModal smoke test (openQuestions & matchedFilms)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('opens StoryReaderModal from live archive stories and renders real openQuestions and matchedFilms', async () => {
    const user = userEvent.setup();
    const publicStories = filterPublicStories(ENRICHED_LOCAL_STORIES, false);

    // Pick a real public story that has both openQuestions and both YouTube + archive matchedFilms
    const targetStory = publicStories.find(
      (story) =>
        (story.openQuestions?.length ?? 0) > 0 &&
        story.matchedFilms?.some((f) => f.kind === 'youtube') &&
        story.matchedFilms?.some((f) => f.kind === 'archive')
    );
    expect(
      targetStory,
      'expected at least one public story with openQuestions + youtube & archive films'
    ).toBeDefined();
    if (!targetStory) return;

    window.history.replaceState(
      null,
      '',
      `/#tab=explore&story=${encodeURIComponent(targetStory.id)}`
    );
    render(<App />);

    const dialog = await screen.findByRole('dialog', {}, { timeout: 5000 });
    expect(dialog.textContent).toContain(targetStory.title);

    const openQuestionsSection = await within(dialog).findByTestId(
      'story-open-questions',
      {},
      { timeout: 5000 }
    );
    expect(openQuestionsSection.textContent).toContain('Still Unresolved / Open Trail');
    for (const q of targetStory.openQuestions ?? []) {
      expect(openQuestionsSection.textContent).toContain(q.question);
    }

    const filmsSection = await within(dialog).findByTestId(
      'story-matched-films',
      {},
      { timeout: 5000 }
    );
    expect(filmsSection.textContent).toContain('Matched Archival Films');
    for (const film of targetStory.matchedFilms ?? []) {
      expect(filmsSection.textContent).toContain(film.title);
    }

    // Privacy-enhanced YouTube lite-embed: zero eager iframe before user click
    expect(within(filmsSection).queryByTestId('lite-youtube-iframe')).toBeNull();
    const ytTriggers = within(filmsSection).getAllByTestId('lite-youtube-trigger');
    expect(ytTriggers.length).toBeGreaterThanOrEqual(1);
    await user.click(ytTriggers[0]);

    const iframe = within(filmsSection).getByTestId('lite-youtube-iframe') as HTMLIFrameElement;
    expect(iframe.src).toContain('https://www.youtube-nocookie.com/embed/');
  });
});
