import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { EmptyState } from '@/components/EmptyState';
import { ErrorView } from '@/components/ErrorView';
import { LoadingView } from '@/components/LoadingView';
import { getItem, setItem } from '@/lib/storage';

import { pickSelectedChild, type Child } from '../api';
import { useMyChildren } from '../hooks';

const STORAGE_KEY = 'rbvrr.selectedChildId';

type SelectedChildState = {
  children: Child[];
  selected: Child;
  select: (childId: string) => void;
};

const SelectedChildContext = createContext<SelectedChildState | null>(null);

// Loads the parent's children and keeps track of which one the parent is looking at.
// Every parent screen reads the selected child from here.
export function ChildProvider({ children: content }: { children: ReactNode }) {
  const kids = useMyChildren();
  const [rememberedId, setRememberedId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    getItem(STORAGE_KEY).then(setRememberedId);
  }, []);

  if (kids.isPending || rememberedId === undefined) return <LoadingView />;
  if (kids.isError) {
    return <ErrorView message="Could not load your children." onRetry={() => kids.refetch()} />;
  }

  const selected = pickSelectedChild(kids.data, rememberedId);
  if (!selected) {
    return (
      <EmptyState
        icon="account-question-outline"
        message="No children are linked to your account yet. Please contact the school office."
      />
    );
  }

  const select = (childId: string) => {
    setRememberedId(childId);
    setItem(STORAGE_KEY, childId);
  };

  return (
    <SelectedChildContext.Provider value={{ children: kids.data, selected, select }}>
      {content}
    </SelectedChildContext.Provider>
  );
}

export function useSelectedChild(): SelectedChildState {
  const state = useContext(SelectedChildContext);
  if (!state) throw new Error('useSelectedChild must be used inside <ChildProvider>');
  return state;
}
