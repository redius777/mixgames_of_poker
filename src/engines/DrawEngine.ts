import { BaseGameEngine } from './BaseGameEngine';
import { GameConfig, Player, Street, GameAction } from '@/types/game';
import { Card } from '@/types/card';
import { handEvaluator } from '@/utils/handEvaluator';

/**
 * ドロー系ゲームエンジン
 * 2-7 Triple Draw, Badugi, Five Card Draw などに対応
 */
export class DrawEngine extends BaseGameEngine {
  private currentDrawRound: number = 0;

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

    // ブラインドを投入
    this.postBlinds();

    // ドローラウンドをリセット
    this.currentDrawRound = 0;

    // 最初のストリート
    this.gameState.currentStreet = Street.FIRST_DRAW;

    // カードを配る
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
    const holeCards = this.gameState.config.rules.holeCards || 5;

    // 各プレイヤーにカードを配る
    for (const player of this.gameState.players) {
      if (player.isActive) {
        player.cards = this.deck.deal(holeCards);
      }
    }
  }

  /**
   * カードをドロー（交換）
   */
  drawCards(playerId: string, discardIndices: number[]): void {
    const player = this.findPlayer(playerId);
    if (!player) {
      throw new Error('プレイヤーが見つかりません');
    }

    const maxDiscard = this.gameState.config.rules.maxCardsToDiscard || 5;
    if (discardIndices.length > maxDiscard) {
      throw new Error(`最大${maxDiscard}枚までしか交換できません`);
    }

    // カードを捨てる
    const discardedCards: Card[] = [];
    for (const index of discardIndices.sort((a, b) => b - a)) {
      if (index >= 0 && index < player.cards.length) {
        discardedCards.push(player.cards.splice(index, 1)[0]);
      }
    }

    // 新しいカードを配る
    const newCards = this.deck.deal(discardedCards.length);
    player.cards.push(...newCards);

    // 履歴に追加
    this.addToHistory({
      playerId,
      action: GameAction.DRAW,
      timestamp: new Date(),
      street: this.gameState.currentStreet,
      cardsDrawn: discardedCards.length,
    });
  }

  /**
   * スタンド（カードを交換しない）
   */
  stand(playerId: string): void {
    this.addToHistory({
      playerId,
      action: GameAction.CHECK,
      timestamp: new Date(),
      street: this.gameState.currentStreet,
      cardsDrawn: 0,
    });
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
    this.currentDrawRound++;

    // アクティブプレイヤーをディーラーの次に設定
    this.gameState.activePlayerIndex = this.getNextActivePlayerIndex(
      this.gameState.dealerPosition
    );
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
    // TODO: Badugi や 2-7 の特殊な評価に対応する
    const playerHands = activePlayers.map(player => {
      const handResult = handEvaluator.evaluate(player.cards);

      return {
        player,
        handResult,
      };
    });

    // 最強のハンドを見つける
    // 注意: 2-7 Triple Draw などでは「最も弱い」ハンドが勝つ
    // 現時点では通常のハイハンド評価を使用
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
