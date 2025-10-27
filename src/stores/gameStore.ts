import { create } from 'zustand';
import { GameState, GameConfig, Player } from '@/types/game';
import { BaseGameEngine, HoldemEngine, StudEngine, DrawEngine } from '@/engines';

interface GameStore {
  currentGame: GameState | null;
  gameEngine: BaseGameEngine | null;

  // アクション
  startGame: (config: GameConfig, players: Player[]) => void;
  placeBet: (playerId: string, amount: number) => void;
  fold: (playerId: string) => void;
  check: (playerId: string) => void;
  call: (playerId: string) => void;
  raise: (playerId: string, amount: number) => void;
  nextStreet: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  currentGame: null,
  gameEngine: null,

  startGame: (config: GameConfig, players: Player[]) => {
    // ゲームタイプに応じたエンジンを作成
    let engine: BaseGameEngine;

    switch (config.rules.type) {
      case 'holdem':
        engine = new HoldemEngine(config, players);
        break;
      case 'stud':
        engine = new StudEngine(config, players);
        break;
      case 'draw':
        engine = new DrawEngine(config, players);
        break;
      default:
        throw new Error(`Unknown game type: ${config.rules.type}`);
    }

    // 新しいハンドを開始
    engine.startNewHand();

    set({
      gameEngine: engine,
      currentGame: engine.getGameState(),
    });
  },

  placeBet: (playerId: string, amount: number) => {
    const { gameEngine } = get();
    if (!gameEngine) return;

    gameEngine.processBet(playerId, amount);
    set({ currentGame: gameEngine.getGameState() });
  },

  fold: (playerId: string) => {
    const { gameEngine } = get();
    if (!gameEngine) return;

    gameEngine.fold(playerId);
    set({ currentGame: gameEngine.getGameState() });
  },

  check: (playerId: string) => {
    const { gameEngine } = get();
    if (!gameEngine) return;

    gameEngine.check(playerId);
    set({ currentGame: gameEngine.getGameState() });
  },

  call: (playerId: string) => {
    const { gameEngine, currentGame } = get();
    if (!gameEngine || !currentGame) return;

    // 現在の最高ベット額を計算
    const maxBet = Math.max(...currentGame.players.map(p => p.currentBet));
    const player = currentGame.players.find(p => p.id === playerId);

    if (player) {
      const callAmount = maxBet - player.currentBet;
      gameEngine.processBet(playerId, callAmount);
      set({ currentGame: gameEngine.getGameState() });
    }
  },

  raise: (playerId: string, amount: number) => {
    const { gameEngine, currentGame } = get();
    if (!gameEngine || !currentGame) return;

    const maxBet = Math.max(...currentGame.players.map(p => p.currentBet));
    const player = currentGame.players.find(p => p.id === playerId);

    if (player) {
      const totalAmount = maxBet - player.currentBet + amount;
      gameEngine.processBet(playerId, totalAmount);
      set({ currentGame: gameEngine.getGameState() });
    }
  },

  nextStreet: () => {
    const { gameEngine } = get();
    if (!gameEngine) return;

    gameEngine.nextStreet();
    set({ currentGame: gameEngine.getGameState() });
  },

  resetGame: () => {
    set({ currentGame: null, gameEngine: null });
  },
}));
