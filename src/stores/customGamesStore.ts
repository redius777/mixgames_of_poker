import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CustomGame } from '@/types/game';

interface CustomGamesStore {
  games: CustomGame[];

  addGame: (game: Omit<CustomGame, 'id' | 'createdAt' | 'updatedAt' | 'playCount'>) => void;
  updateGame: (id: string, updates: Partial<CustomGame>) => void;
  deleteGame: (id: string) => void;
  getGame: (id: string) => CustomGame | undefined;
  toggleFavorite: (id: string) => void;
  incrementPlayCount: (id: string) => void;
}

export const useCustomGamesStore = create<CustomGamesStore>()(
  persist(
    (set, get) => ({
      games: [],

      addGame: (game) => {
        const newGame: CustomGame = {
          ...game,
          id: `custom_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          playCount: 0,
        };

        set(state => ({
          games: [...state.games, newGame],
        }));
      },

      updateGame: (id, updates) => {
        set(state => ({
          games: state.games.map(game =>
            game.id === id
              ? { ...game, ...updates, updatedAt: new Date() }
              : game
          ),
        }));
      },

      deleteGame: (id) => {
        set(state => ({
          games: state.games.filter(game => game.id !== id),
        }));
      },

      getGame: (id) => {
        return get().games.find(game => game.id === id);
      },

      toggleFavorite: (id) => {
        set(state => ({
          games: state.games.map(game =>
            game.id === id
              ? { ...game, isFavorite: !game.isFavorite }
              : game
          ),
        }));
      },

      incrementPlayCount: (id) => {
        set(state => ({
          games: state.games.map(game =>
            game.id === id
              ? { ...game, playCount: game.playCount + 1 }
              : game
          ),
        }));
      },
    }),
    {
      name: 'custom-games-storage',
    }
  )
);
