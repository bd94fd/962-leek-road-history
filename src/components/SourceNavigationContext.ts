import { createContext } from 'react';

export const SourceNavigationContext = createContext<((sourceId: string) => void) | null>(null);
