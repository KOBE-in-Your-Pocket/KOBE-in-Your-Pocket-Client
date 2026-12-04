import { create } from 'zustand';

export type SpotSortOrder = 'all' | 'ranking';

type SpotSortState = {
  sortOrder: SpotSortOrder;
  setSortOrder: (order: SpotSortOrder) => void;
};

export const useSpotSortStore = create<SpotSortState>((set) => ({
  sortOrder: 'all',
  setSortOrder: (order) => set({ sortOrder: order }),
}));
