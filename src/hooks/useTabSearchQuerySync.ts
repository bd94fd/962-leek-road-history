import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';

export interface UseTabSearchQuerySyncOptions {
  initialQuery?: string | null;
  focusRequestNonce?: number;
  onQueryChange?: (query: string) => void;
  onQuerySync?: (query: string) => void;
  onFocusRequest?: (query: string) => void;
  onUserQueryChange?: (query: string) => void;
}

export interface UseTabSearchQuerySyncResult {
  keyword: string;
  setKeyword: Dispatch<SetStateAction<string>>;
  searchInputRef: RefObject<HTMLInputElement | null>;
  handleKeywordChange: (next: string) => void;
}

/**
 * Syncs an external `initialQuery` into local filter input state, moves keyboard
 * focus to the filter input once per positive `focusRequestNonce`, and forwards
 * user edits to `onQueryChange`.
 */
export function useTabSearchQuerySync({
  initialQuery,
  focusRequestNonce = 0,
  onQueryChange,
  onQuerySync,
  onFocusRequest,
  onUserQueryChange,
}: UseTabSearchQuerySyncOptions): UseTabSearchQuerySyncResult {
  const [keyword, setKeyword] = useState(initialQuery ?? '');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastSyncedQueryRef = useRef<string>(initialQuery ?? '');
  const lastQueryFocusNonceRef = useRef(0);
  const onQuerySyncRef = useRef(onQuerySync);
  const onFocusRequestRef = useRef(onFocusRequest);

  onQuerySyncRef.current = onQuerySync;
  onFocusRequestRef.current = onFocusRequest;

  useEffect(() => {
    if (initialQuery !== undefined) {
      const next = initialQuery ?? '';
      setKeyword(next);
      if (next !== lastSyncedQueryRef.current) {
        lastSyncedQueryRef.current = next;
        onQuerySyncRef.current?.(next);
      }
      if (
        initialQuery != null &&
        focusRequestNonce > 0 &&
        lastQueryFocusNonceRef.current !== focusRequestNonce
      ) {
        lastQueryFocusNonceRef.current = focusRequestNonce;
        onFocusRequestRef.current?.(next);
        searchInputRef.current?.focus();
      }
    }
  }, [initialQuery, focusRequestNonce]);

  const handleKeywordChange = (next: string) => {
    setKeyword(next);
    onUserQueryChange?.(next);
    onQueryChange?.(next);
  };

  return {
    keyword,
    setKeyword,
    searchInputRef,
    handleKeywordChange,
  };
}
