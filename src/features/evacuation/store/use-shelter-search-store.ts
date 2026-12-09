import { create } from 'zustand';

type ShelterSearchState = {
  keyword: string;
  setKeyword: (keyword: string) => void;
};

/**
 * 避難所モードの検索バーのキーワードを保持する store（#861）。
 * 観光の useSpotSearchStore とは別インスタンスなので、モードを切り替えてもそれぞれのキーワードが残る。
 */
export const useShelterSearchStore = create<ShelterSearchState>((set) => ({
  keyword: '',
  setKeyword: (keyword) => set({ keyword }),
}));
