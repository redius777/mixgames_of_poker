import { BaseGameEngine } from './BaseGameEngine';
import { GameConfig, Player, Street } from '@/types/game';
import { handEvaluator } from '@/utils/handEvaluator';

/**
 * ホールデム系ゲームエンジン
 * Texas Hold'em, Omaha, などに対応
 */
export class HoldemEngine extends BaseGameEngine {
  constructor(config: GameConfig, players: Player[]) {
    super(config, players);
  }

  /**
   * 新しいハンドを開始
   */
  startNewHand(): void {
    // デッキをリセットしてシャッフル
    this.deck.reset();
    this.deck.shuffle();

    // プレイヤーの状態をリセット
    this.gameState.players.forEach(player => {
      player.cards = [];
      player.hasFolded = false;
      player.isActive = player.chips > 0;
      player.currentBet = 0;
      player.totalBet = 0;
    });

    // ボードカードをクリア
    this.gameState.boardCards = [];

    // ディーラーボタンを移動
    this.moveDealer();

    // ブラインドを投入
    this.postBlinds();

    // プリフロップからスタート
    this.gameState.currentStreet = Street.PREFLOP;

    // ホールカードを配る
    this.dealCards();

    // アクティブプレイヤーをBTNの次に設定
    this.gameState.activePlayerIndex = this.getNextActivePlayerIndex(
      this.gameState.dealerPosition
    );
  }

  /**
   * ブラインドを投入
   */
  private postBlinds(): void {
    const { smallBlind, bigBlind } = this.gameState.config.betting;
    if (!smallBlind || !bigBlind) return;

    const players = this.gameState.players;
    const dealerPos = this.gameState.dealerPosition;

    // スモールブラインド
    const sbPos = (dealerPos + 1) % players.length;
    const sbPlayer = players[sbPos];
    if (sbPlayer && sbPlayer.isActive) {
      const sbAmount = Math.min(smallBlind, sbPlayer.chips);
      sbPlayer.chips -= sbAmount;
      sbPlayer.currentBet = sbAmount;
      sbPlayer.totalBet = sbAmount;
      sbPlayer.isSmallBlind = true;
    }

    // ビッグブラインド
    const bbPos = (dealerPos + 2) % players.length;
    const bbPlayer = players[bbPos];
    if (bbPlayer && bbPlayer.isActive) {
      const bbAmount = Math.min(bigBlind, bbPlayer.chips);
      bbPlayer.chips -= bbAmount;
      bbPlayer.currentBet = bbAmount;
      bbPlayer.totalBet = bbAmount;
      bbPlayer.isBigBlind = true;
    }

    this.updatePot();
  }

  /**
   * カードを配る
   */
  dealCards(): void {
    const holeCards = this.gameState.config.rules.holeCards || 2;

    // 各プレイヤーにホールカードを配る
    for (const player of this.gameState.players) {
      if (player.isActive) {
        player.cards = this.deck.deal(holeCards);
      }
    }
  }

  /**
   * 次のストリートに進む
   */
  nextStreet(): void {
    // 現在のベットをポットに追加してリセット
    this.gameState.players.forEach(player => {
      player.currentBet = 0;
    });

    const streets = this.gameState.config.rules.streets;
    const currentIndex = streets.indexOf(this.gameState.currentStreet);

    if (currentIndex === -1 || currentIndex >= streets.length - 1) {
      // 最終ストリート終了 -> ショーダウン
      this.finishGame();
      return;
    }

    // 次のストリートに進む
    this.gameState.currentStreet = streets[currentIndex + 1];

    // コミュニティカードを配る
    this.dealCommunityCards();

    // アクティブプレイヤーをディーラーの次に設定
    this.gameState.activePlayerIndex = this.getNextActivePlayerIndex(
      this.gameState.dealerPosition
    );
  }

  /**
   * コミュニティカードを配る
   */
  private dealCommunityCards(): void {
    if (!this.gameState.boardCards) {
      this.gameState.boardCards = [];
    }

    switch (this.gameState.currentStreet) {
      case Street.FLOP:
        // バーンカード + フロップ3枚
        this.deck.dealOne(); // burn
        this.gameState.boardCards.push(...this.deck.deal(3));
        break;

      case Street.TURN:
        // バーンカード + ターン1枚
        this.deck.dealOne(); // burn
        this.gameState.boardCards.push(this.deck.dealOne());
        break;

      case Street.RIVER:
        // バーンカード + リバー1枚
        this.deck.dealOne(); // burn
        this.gameState.boardCards.push(this.deck.dealOne());
        break;
    }
  }

  /**
   * 勝者を決定
   */
  protected determineWinners(): { playerId: string; amount: number; hand?: string }[] {
    const activePlayers = this.getActivePlayers();

    // フォールドで1人だけ残った場合
    if (activePlayers.length === 1) {
      const winner = activePlayers[0];
      return [{
        playerId: winner.id,
        amount: this.gameState.pots[0].amount,
        hand: '勝利（他全員フォールド）',
      }];
    }

    // ショーダウン - 手役を評価
    const playerHands = activePlayers.map(player => {
      const allCards = [...player.cards, ...(this.gameState.boardCards || [])];
      const handResult = handEvaluator.evaluate(allCards);

      return {
        player,
        handResult,
      };
    });

    // 最強のハンドを見つける
    playerHands.sort((a, b) =>
      handEvaluator.compareHands(b.handResult, a.handResult)
    );

    // 同じ強さのハンドを持つプレイヤーを見つける（チョップ）
    const bestHand = playerHands[0].handResult;
    const winners = playerHands.filter(
      ph => handEvaluator.compareHands(ph.handResult, bestHand) === 0
    );

    // ポットを分割
    const potAmount = this.gameState.pots[0].amount;
    const amountPerWinner = Math.floor(potAmount / winners.length);

    return winners.map(w => ({
      playerId: w.player.id,
      amount: amountPerWinner,
      hand: w.handResult.description,
    }));
  }
}
