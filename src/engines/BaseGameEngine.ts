import { GameState, GameConfig, Player, Street, GameAction, PlayerAction } from '@/types/game';
import { Card } from '@/types/card';
import { Deck } from '@/utils/deck';

/**
 * ゲームエンジンの基底クラス
 * 全てのゲームタイプに共通する機能を提供
 */
export abstract class BaseGameEngine {
  protected gameState: GameState;
  protected deck: Deck;

  constructor(config: GameConfig, players: Player[]) {
    this.deck = new Deck();
    this.gameState = this.initializeGameState(config, players);
  }

  /**
   * ゲーム状態を初期化
   */
  protected initializeGameState(config: GameConfig, players: Player[]): GameState {
    return {
      gameId: this.generateGameId(),
      config,
      players: players.map((p, index) => ({
        ...p,
        position: index,
        cards: [],
        isActive: true,
        hasFolded: false,
        currentBet: 0,
        totalBet: 0,
      })),
      deck: [],
      pots: [{ amount: 0, eligiblePlayers: players.map(p => p.id) }],
      currentStreet: config.rules.streets[0],
      dealerPosition: 0,
      activePlayerIndex: 0,
      history: [],
      isFinished: false,
    };
  }

  /**
   * ゲームIDを生成
   */
  protected generateGameId(): string {
    return `game_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  /**
   * 新しいハンドを開始
   */
  abstract startNewHand(): void;

  /**
   * カードを配る
   */
  abstract dealCards(): void;

  /**
   * プレイヤーのアクションを処理
   */
  processBet(playerId: string, amount: number): void {
    const player = this.findPlayer(playerId);
    if (!player) {
      throw new Error('プレイヤーが見つかりません');
    }

    if (player.chips < amount) {
      throw new Error('チップが足りません');
    }

    player.chips -= amount;
    player.currentBet += amount;
    player.totalBet += amount;

    this.addToHistory({
      playerId,
      action: GameAction.BET,
      amount,
      timestamp: new Date(),
      street: this.gameState.currentStreet,
    });

    this.updatePot();
  }

  /**
   * フォールドを処理
   */
  fold(playerId: string): void {
    const player = this.findPlayer(playerId);
    if (!player) {
      throw new Error('プレイヤーが見つかりません');
    }

    player.hasFolded = true;
    player.isActive = false;

    this.addToHistory({
      playerId,
      action: GameAction.FOLD,
      timestamp: new Date(),
      street: this.gameState.currentStreet,
    });

    // 残りのプレイヤーが1人の場合、ゲーム終了
    if (this.getActivePlayers().length === 1) {
      this.finishGame();
    }
  }

  /**
   * チェックを処理
   */
  check(playerId: string): void {
    const player = this.findPlayer(playerId);
    if (!player) {
      throw new Error('プレイヤーが見つかりません');
    }

    this.addToHistory({
      playerId,
      action: GameAction.CHECK,
      timestamp: new Date(),
      street: this.gameState.currentStreet,
    });
  }

  /**
   * 次のストリートに進む
   */
  abstract nextStreet(): void;

  /**
   * ゲームを終了
   */
  protected finishGame(): void {
    this.gameState.isFinished = true;
    const winners = this.determineWinners();
    this.gameState.winners = winners;
    this.distributeWinnings(winners);
  }

  /**
   * 勝者を決定
   */
  protected abstract determineWinners(): { playerId: string; amount: number; hand?: string }[];

  /**
   * 賞金を分配
   */
  protected distributeWinnings(winners: { playerId: string; amount: number }[]): void {
    for (const winner of winners) {
      const player = this.findPlayer(winner.playerId);
      if (player) {
        player.chips += winner.amount;
      }
    }
  }

  /**
   * プレイヤーを検索
   */
  protected findPlayer(playerId: string): Player | undefined {
    return this.gameState.players.find(p => p.id === playerId);
  }

  /**
   * アクティブなプレイヤーを取得
   */
  protected getActivePlayers(): Player[] {
    return this.gameState.players.filter(p => p.isActive && !p.hasFolded);
  }

  /**
   * ポットを更新
   */
  protected updatePot(): void {
    const totalBets = this.gameState.players.reduce((sum, p) => sum + p.currentBet, 0);
    this.gameState.pots[0].amount = totalBets;
  }

  /**
   * 履歴に追加
   */
  protected addToHistory(action: PlayerAction): void {
    this.gameState.history.push(action);
  }

  /**
   * 現在のゲーム状態を取得
   */
  getGameState(): GameState {
    return { ...this.gameState };
  }

  /**
   * ディーラーボタンを移動
   */
  protected moveDealer(): void {
    this.gameState.dealerPosition =
      (this.gameState.dealerPosition + 1) % this.gameState.players.length;
  }

  /**
   * 次のアクティブプレイヤーのインデックスを取得
   */
  protected getNextActivePlayerIndex(currentIndex: number): number {
    const players = this.gameState.players;
    let nextIndex = (currentIndex + 1) % players.length;

    while (!players[nextIndex].isActive || players[nextIndex].hasFolded) {
      nextIndex = (nextIndex + 1) % players.length;
      if (nextIndex === currentIndex) {
        return currentIndex; // 全員フォールドの場合
      }
    }

    return nextIndex;
  }
}
