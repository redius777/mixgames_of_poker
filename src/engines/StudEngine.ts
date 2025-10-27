import { BaseGameEngine } from './BaseGameEngine';
import { GameConfig, Player, Street } from '@/types/game';
import { Card, RANK_VALUES } from '@/types/card';
import { handEvaluator } from '@/utils/handEvaluator';

/**
 * スタッド系ゲームエンジン
 * Seven Card Stud, Razz, などに対応
 */
export class StudEngine extends BaseGameEngine {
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

    // ディーラーボタンを移動
    this.moveDealer();

    // アンティを投入
    this.postAntes();

    // サードストリートからスタート
    this.gameState.currentStreet = Street.THIRD_STREET;

    // 初期カードを配る
    this.dealCards();

    // ブリングインを決定
    this.determineBringIn();
  }

  /**
   * アンティを投入
   */
  private postAntes(): void {
    const ante = this.gameState.config.betting.ante || 0;
    if (ante === 0) return;

    for (const player of this.gameState.players) {
      if (player.isActive) {
        const anteAmount = Math.min(ante, player.chips);
        player.chips -= anteAmount;
        player.totalBet += anteAmount;
      }
    }

    this.updatePot();
  }

  /**
   * ブリングインを決定
   * 最も低いアップカードを持つプレイヤーがブリングイン
   */
  private determineBringIn(): void {
    const activePlayers = this.getActivePlayers();
    if (activePlayers.length === 0) return;

    // 各プレイヤーの最初のアップカードを比較
    let lowestPlayer = activePlayers[0];
    let lowestCard = this.getUpCards(lowestPlayer)[0];

    for (const player of activePlayers.slice(1)) {
      const upCard = this.getUpCards(player)[0];
      if (RANK_VALUES[upCard.rank] < RANK_VALUES[lowestCard.rank]) {
        lowestPlayer = player;
        lowestCard = upCard;
      }
    }

    // ブリングインを投入
    const bringIn = this.gameState.config.betting.bringIn || 0;
    if (bringIn > 0) {
      const bringInAmount = Math.min(bringIn, lowestPlayer.chips);
      lowestPlayer.chips -= bringInAmount;
      lowestPlayer.currentBet = bringInAmount;
      lowestPlayer.totalBet += bringInAmount;
      this.updatePot();
    }

    // アクティブプレイヤーをブリングインの次に設定
    const playerIndex = this.gameState.players.indexOf(lowestPlayer);
    this.gameState.activePlayerIndex = this.getNextActivePlayerIndex(playerIndex);
  }

  /**
   * カードを配る
   */
  dealCards(): void {
    const activePlayers = this.getActivePlayers();

    switch (this.gameState.currentStreet) {
      case Street.THIRD_STREET:
        // 2枚のダウンカード + 1枚のアップカード
        for (const player of activePlayers) {
          const downCards = this.deck.deal(2);
          const upCard = this.deck.dealOne();
          upCard.isFaceUp = true;

          player.cards = [...downCards, upCard];
        }
        break;

      case Street.FOURTH_STREET:
      case Street.FIFTH_STREET:
      case Street.SIXTH_STREET:
        // 1枚のアップカード
        for (const player of activePlayers) {
          const upCard = this.deck.dealOne();
          upCard.isFaceUp = true;
          player.cards.push(upCard);
        }
        break;

      case Street.SEVENTH_STREET:
        // 1枚のダウンカード
        for (const player of activePlayers) {
          const downCard = this.deck.dealOne();
          downCard.isFaceUp = false;
          player.cards.push(downCard);
        }
        break;
    }
  }

  /**
   * プレイヤーのアップカードを取得
   */
  private getUpCards(player: Player): Card[] {
    return player.cards.filter(card => card.isFaceUp);
  }

  /**
   * プレイヤーのダウンカードを取得
   */
  private getDownCards(player: Player): Card[] {
    return player.cards.filter(card => !card.isFaceUp);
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

    // カードを配る
    this.dealCards();

    // 最高のアップカードを持つプレイヤーから開始
    this.gameState.activePlayerIndex = this.findHighestUpCardPlayer();
  }

  /**
   * 最高のアップカードを持つプレイヤーを見つける
   */
  private findHighestUpCardPlayer(): number {
    const activePlayers = this.getActivePlayers();
    if (activePlayers.length === 0) return 0;

    let highestPlayer = activePlayers[0];
    let highestValue = this.evaluateUpCards(highestPlayer);

    for (const player of activePlayers.slice(1)) {
      const value = this.evaluateUpCards(player);
      if (value > highestValue) {
        highestPlayer = player;
        highestValue = value;
      }
    }

    return this.gameState.players.indexOf(highestPlayer);
  }

  /**
   * アップカードの強さを評価（簡易版）
   */
  private evaluateUpCards(player: Player): number {
    const upCards = this.getUpCards(player);
    return upCards.reduce((sum, card) => sum + RANK_VALUES[card.rank], 0);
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

    // ショーダウン - 全7枚のカードで手役を評価
    const playerHands = activePlayers.map(player => {
      const handResult = handEvaluator.evaluate(player.cards);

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
