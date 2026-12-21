import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useRef,
} from 'react';

export interface AccessibleTabItem<T extends string> {
  id: T;
  label: string;
  fullTitle?: string;
}

interface AccessibleTabListProps<T extends string> {
  items: readonly AccessibleTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel: string;
  idPrefix: string;
  panelIdPrefix?: string;
  className?: string;
  tabRefs?: RefObject<Partial<Record<T, HTMLButtonElement | null>>>;
  getTabClassName: (active: boolean) => string;
  renderTabContent: (item: AccessibleTabItem<T>, active: boolean) => ReactNode;
}

export function AccessibleTabList<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
  idPrefix,
  panelIdPrefix,
  className,
  tabRefs,
  getTabClassName,
  renderTabContent,
}: AccessibleTabListProps<T>) {
  const internalRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});
  const refs = tabRefs ?? internalRefs;

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % items.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = items.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextId = items[nextIndex].id;
        onSelect(nextId);
        refs.current[nextId]?.focus();
      }
    },
    [items, onSelect, refs]
  );

  const hasActiveItem = items.some((item) => item.id === activeId);

  return (
    <div role="tablist" aria-label={ariaLabel} className={className}>
      {items.map((item, index) => {
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[item.id] = el;
            }}
            id={`${idPrefix}${item.id}`}
            role="tab"
            type="button"
            title={item.fullTitle}
            aria-selected={active}
            aria-controls={active && panelIdPrefix ? `${panelIdPrefix}${item.id}` : undefined}
            tabIndex={active || (!hasActiveItem && index === 0) ? 0 : -1}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={getTabClassName(active)}
          >
            {renderTabContent(item, active)}
          </button>
        );
      })}
    </div>
  );
}
