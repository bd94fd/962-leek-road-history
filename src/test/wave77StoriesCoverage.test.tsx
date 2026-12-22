import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ExploreBelowFold from '../components/ExploreBelowFold';
import StoryReaderModal from '../components/StoryReaderModal';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';

describe('Wave 77 Stories Archive Coverage & "See all nearby photos" navigation', () => {
  it('renders all verified story cards with inline audio and story-year map actions', () => {
    const onOpenStory = vi.fn();

    render(
      <ExploreBelowFold
        selectedAdventure={null}
        setSelectedAdventure={vi.fn()}
        proximityFilter="all"
        setProximityFilter={vi.fn()}
        initialQuery={null}
        focusRequestNonce={0}
        initialAdventureId={null}
        isOnline={true}
        offlineTrailStatus={{
          savedTrailCount: 0,
          savingTrailId: null,
          offlineError: null,
          saveTrail: vi.fn(),
          isTrailSaved: () => false,
        }}
        getTrailCount={() => ({ spotted: 0, total: 5, completed: false })}
        isSpotted={() => false}
        onSelectTab={vi.fn()}
        isPreparingPrint={false}
        onOpenStory={onOpenStory}
        onJumpToMapLandmark={vi.fn()}
        onJumpToCompare={vi.fn()}
        onJumpToGalleryQuery={vi.fn()}
      />
    );

    const expectedPublicStoryCount = LOCAL_STORY_SUMMARIES.length - 1;
    const readButtons = screen.getAllByRole('button', { name: /Read story/i });
    expect(readButtons).toHaveLength(expectedPublicStoryCount);
    expect(readButtons.length).toBeGreaterThanOrEqual(23);

    const mapButtons = screen.getAllByTestId(/^story-card-map-/);
    expect(mapButtons).toHaveLength(expectedPublicStoryCount);
  });

  it('renders a "See all nearby photos" button inside StoryReaderModal and forwards story.galleryQuery', () => {
    const onJumpToGalleryQuery = vi.fn();
    const hanleyStory = ENRICHED_LOCAL_STORIES.find(
      (s) => s.id === 'hanley-park-and-joiners-square'
    );
    expect(hanleyStory).toBeDefined();
    if (!hanleyStory) return;

    render(
      <StoryReaderModal
        story={hanleyStory}
        stories={ENRICHED_LOCAL_STORIES}
        onClose={vi.fn()}
        onShowOnMap={vi.fn()}
        onJumpToCompare={vi.fn()}
        onJumpToGalleryQuery={onJumpToGalleryQuery}
        onSelectImage={vi.fn()}
      />
    );

    const modalNearbyBtn = screen.getByRole('button', { name: /See all nearby photos/i });
    fireEvent.click(modalNearbyBtn);

    expect(onJumpToGalleryQuery).toHaveBeenCalledTimes(1);
    expect(onJumpToGalleryQuery).toHaveBeenCalledWith(hanleyStory.galleryQuery);
  });
});
