export type StoryThemeFilterId = 'all' | 'canal' | 'industry' | 'pottery' | 'village' | 'corridor';
export type StoryThemeId = Exclude<StoryThemeFilterId, 'all'>;

export interface StoryThemeDefinition {
  id: StoryThemeFilterId;
  label: string;
}

export const STORY_THEMES: readonly StoryThemeDefinition[] = [
  { id: 'all', label: 'All themes' },
  { id: 'canal', label: 'Caldon Canal & Trent' },
  { id: 'industry', label: 'Railways, Coal & Foundry' },
  { id: 'pottery', label: 'Potbanks & Ceramics' },
  { id: 'village', label: 'Bucknall Village & Abbey' },
  { id: 'corridor', label: 'Leek Road & Wartime' },
];

export const VALID_STORY_THEME_IDS: readonly StoryThemeFilterId[] = STORY_THEMES.map(
  (theme) => theme.id
);
