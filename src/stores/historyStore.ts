import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GameHistory } from '@/types/game';

interface HistoryStore {
  history: GameHistory[];

  addToHistory: (game: GameHistory) => void;
  getHistory: () => GameHistory[];
  clearHistory: () => void;
  deleteHistoryItem: (id: string) => void;
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set, get) => ({
      history: [],

      addToHistory: (game) => {
        set(state => ({
          history: [game, ...state.history].slice(0, 100), // 最新100件まで保存
        }));
      },

      getHistory: () => {
        return get().history;
      },

      clearHistory: () => {
        set({ history: [] });
      },

      deleteHistoryItem: (id) => {
        set(state => ({
          history: state.history.filter(item => item.id !== id),
        }));
      },
    }),
    {
      name: 'game-history-storage',
    }
  )
);
