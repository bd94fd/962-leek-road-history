import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ExploreBelowFold from '../components/ExploreBelowFold';
import StoryReaderModal from '../components/StoryReaderModal';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';

describe('Wave 77 Stories Archive Coverage & "See all nearby photos" navigation', () => {
  it('renders all 23 verified story cards with a "See all nearby photos" button wired to each story galleryQuery', () => {
    const onJumpToGalleryQuery = vi.fn();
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
        onJumpToCompare={vi.fn()}
        onJumpToGalleryQuery={onJumpToGalleryQuery}
      />
    );

    const nearbyButtons = screen.getAllByRole('button', { name: /See all nearby photos/i });
    expect(nearbyButtons).toHaveLength(LOCAL_STORY_SUMMARIES.length);
    expect(nearbyButtons.length).toBeGreaterThanOrEqual(23);

    // Click the button on Milton's story card and verify it passes the Milton query without opening the story modal
    const miltonStory = LOCAL_STORY_SUMMARIES.find(
      (s) => s.id === 'milton-canal-wharves-and-station'
    );
    expect(miltonStory).toBeDefined();
    const miltonBtn = screen.getByRole('button', {
      name: new RegExp(`See all nearby photos for ${miltonStory?.title}`, 'i'),
    });
    fireEvent.click(miltonBtn);

    expect(onJumpToGalleryQuery).toHaveBeenCalledTimes(1);
    expect(onJumpToGalleryQuery).toHaveBeenCalledWith(miltonStory?.galleryQuery);
    expect(onOpenStory).not.toHaveBeenCalled();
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
