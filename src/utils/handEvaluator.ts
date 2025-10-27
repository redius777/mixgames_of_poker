import { Card, Rank, Suit, RANK_VALUES } from '@/types/card';
import {
  HandRanking,
  HandResult,
  CompareResult,
  HAND_RANKING_NAMES,
} from '@/types/hand';

/**
 * ハンド評価クラス
 * ポーカーハンドの強さを評価する
 */
export class HandEvaluator {
  /**
   * 7枚のカードから最強の5枚を評価
   */
  evaluate(cards: Card[]): HandResult {
    if (cards.length < 5) {
      throw new Error('最低5枚のカードが必要です');
    }

    // 7枚から5枚の組み合わせを全て試す
    if (cards.length > 5) {
      return this.findBestHand(cards);
    }

    return this.evaluateFiveCards(cards);
  }

  /**
   * 7枚から最強の5枚を見つける
   */
  private findBestHand(cards: Card[]): HandResult {
    const combinations = this.generateCombinations(cards, 5);
    let bestHand: HandResult | null = null;

    for (const combo of combinations) {
      const hand = this.evaluateFiveCards(combo);
      if (!bestHand || this.compareHands(hand, bestHand) === CompareResult.WIN) {
        bestHand = hand;
      }
    }

    return bestHand!;
  }

  /**
   * 5枚のカードを評価
   */
  private evaluateFiveCards(cards: Card[]): HandResult {
    const sorted = this.sortCards([...cards]);

    // ロイヤルフラッシュとストレートフラッシュ
    const flush = this.isFlush(sorted);
    const straight = this.isStraight(sorted);

    if (flush && straight) {
      const highCard = sorted[0];
      if (highCard.rank === Rank.ACE) {
        return {
          ranking: HandRanking.ROYAL_FLUSH,
          cards: sorted,
          description: HAND_RANKING_NAMES[HandRanking.ROYAL_FLUSH],
        };
      }
      return {
        ranking: HandRanking.STRAIGHT_FLUSH,
        cards: sorted,
        description: `${this.rankToJapanese(highCard.rank)}ハイの${HAND_RANKING_NAMES[HandRanking.STRAIGHT_FLUSH]}`,
      };
    }

    // フォーカード
    const fourOfAKind = this.findNOfAKind(sorted, 4);
    if (fourOfAKind) {
      return {
        ranking: HandRanking.FOUR_OF_A_KIND,
        cards: sorted,
        description: `${this.rankToJapanese(fourOfAKind)}の${HAND_RANKING_NAMES[HandRanking.FOUR_OF_A_KIND]}`,
      };
    }

    // フルハウス
    const threeOfAKind = this.findNOfAKind(sorted, 3);
    const pair = this.findNOfAKind(sorted, 2);
    if (threeOfAKind && pair) {
      return {
        ranking: HandRanking.FULL_HOUSE,
        cards: sorted,
        description: `${this.rankToJapanese(threeOfAKind)}フルの${HAND_RANKING_NAMES[HandRanking.FULL_HOUSE]}`,
      };
    }

    // フラッシュ
    if (flush) {
      return {
        ranking: HandRanking.FLUSH,
        cards: sorted,
        description: `${this.rankToJapanese(sorted[0].rank)}ハイの${HAND_RANKING_NAMES[HandRanking.FLUSH]}`,
      };
    }

    // ストレート
    if (straight) {
      return {
        ranking: HandRanking.STRAIGHT,
        cards: sorted,
        description: `${this.rankToJapanese(sorted[0].rank)}ハイの${HAND_RANKING_NAMES[HandRanking.STRAIGHT]}`,
      };
    }

    // スリーカード
    if (threeOfAKind) {
      return {
        ranking: HandRanking.THREE_OF_A_KIND,
        cards: sorted,
        description: `${this.rankToJapanese(threeOfAKind)}の${HAND_RANKING_NAMES[HandRanking.THREE_OF_A_KIND]}`,
      };
    }

    // ツーペア
    const pairs = this.findAllPairs(sorted);
    if (pairs.length >= 2) {
      return {
        ranking: HandRanking.TWO_PAIR,
        cards: sorted,
        description: `${this.rankToJapanese(pairs[0])}と${this.rankToJapanese(pairs[1])}の${HAND_RANKING_NAMES[HandRanking.TWO_PAIR]}`,
      };
    }

    // ワンペア
    if (pair) {
      return {
        ranking: HandRanking.ONE_PAIR,
        cards: sorted,
        description: `${this.rankToJapanese(pair)}の${HAND_RANKING_NAMES[HandRanking.ONE_PAIR]}`,
      };
    }

    // ハイカード
    return {
      ranking: HandRanking.HIGH_CARD,
      cards: sorted,
      description: `${this.rankToJapanese(sorted[0].rank)}${HAND_RANKING_NAMES[HandRanking.HIGH_CARD]}`,
    };
  }

  /**
   * フラッシュ判定
   */
  private isFlush(cards: Card[]): boolean {
    return cards.every((card) => card.suit === cards[0].suit);
  }

  /**
   * ストレート判定
   */
  private isStraight(cards: Card[]): boolean {
    const values = cards.map((card) => RANK_VALUES[card.rank]);

    // 通常のストレート
    for (let i = 1; i < values.length; i++) {
      if (values[i] !== values[i - 1] - 1) {
        // A-2-3-4-5 のストレート（ホイール）をチェック
        if (
          cards[0].rank === Rank.ACE &&
          cards[1].rank === Rank.FIVE &&
          cards[2].rank === Rank.FOUR &&
          cards[3].rank === Rank.THREE &&
          cards[4].rank === Rank.TWO
        ) {
          return true;
        }
        return false;
      }
    }
    return true;
  }

  /**
   * N枚の同じランクを見つける
   */
  private findNOfAKind(cards: Card[], n: number): Rank | null {
    const rankCounts = new Map<Rank, number>();

    for (const card of cards) {
      rankCounts.set(card.rank, (rankCounts.get(card.rank) || 0) + 1);
    }

    for (const [rank, count] of rankCounts.entries()) {
      if (count === n) {
        return rank;
      }
    }

    return null;
  }

  /**
   * すべてのペアを見つける
   */
  private findAllPairs(cards: Card[]): Rank[] {
    const rankCounts = new Map<Rank, number>();
    const pairs: Rank[] = [];

    for (const card of cards) {
      rankCounts.set(card.rank, (rankCounts.get(card.rank) || 0) + 1);
    }

    for (const [rank, count] of rankCounts.entries()) {
      if (count === 2) {
        pairs.push(rank);
      }
    }

    // 強い順にソート
    return pairs.sort((a, b) => RANK_VALUES[b] - RANK_VALUES[a]);
  }

  /**
   * カードを強い順にソート
   */
  private sortCards(cards: Card[]): Card[] {
    return cards.sort((a, b) => RANK_VALUES[b.rank] - RANK_VALUES[a.rank]);
  }

  /**
   * 2つのハンドを比較
   */
  compareHands(hand1: HandResult, hand2: HandResult): CompareResult {
    // ランキングで比較
    if (hand1.ranking > hand2.ranking) return CompareResult.WIN;
    if (hand1.ranking < hand2.ranking) return CompareResult.LOSE;

    // 同じランキングの場合、カードを比較
    for (let i = 0; i < hand1.cards.length; i++) {
      const value1 = RANK_VALUES[hand1.cards[i].rank];
      const value2 = RANK_VALUES[hand2.cards[i].rank];

      if (value1 > value2) return CompareResult.WIN;
      if (value1 < value2) return CompareResult.LOSE;
    }

    return CompareResult.TIE;
  }

  /**
   * 組み合わせを生成
   */
  private generateCombinations(cards: Card[], k: number): Card[][] {
    const result: Card[][] = [];

    const combine = (start: number, combo: Card[]) => {
      if (combo.length === k) {
        result.push([...combo]);
        return;
      }

      for (let i = start; i < cards.length; i++) {
        combo.push(cards[i]);
        combine(i + 1, combo);
        combo.pop();
      }
    };

    combine(0, []);
    return result;
  }

  /**
   * ランクを日本語に変換
   */
  private rankToJapanese(rank: Rank): string {
    const map: Record<Rank, string> = {
      [Rank.ACE]: 'A',
      [Rank.KING]: 'K',
      [Rank.QUEEN]: 'Q',
      [Rank.JACK]: 'J',
      [Rank.TEN]: '10',
      [Rank.NINE]: '9',
      [Rank.EIGHT]: '8',
      [Rank.SEVEN]: '7',
      [Rank.SIX]: '6',
      [Rank.FIVE]: '5',
      [Rank.FOUR]: '4',
      [Rank.THREE]: '3',
      [Rank.TWO]: '2',
    };
    return map[rank];
  }
}

// シングルトンインスタンス
export const handEvaluator = new HandEvaluator();
