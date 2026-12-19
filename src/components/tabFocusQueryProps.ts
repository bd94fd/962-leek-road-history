/**
 * Shared focus-handoff and tab search query props used across all archival tabs
 * (`OverviewTab`, `TerraceTab`, `ResidentsTab`, `PricesTab`, `ChecklistTab`,
 * `SourcesTab`, `HistoricMapTab`, `TimelineTab`).
 */
export interface TabFocusQueryProps {
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}
