import { Card, Rank, Suit } from '@/types/card';

/**
 * デッキクラス
 * 52枚のトランプカードを管理
 */
export class Deck {
  private cards: Card[];
  private dealtCards: Card[];

  constructor() {
    this.cards = [];
    this.dealtCards = [];
    this.reset();
  }

  /**
   * デッキをリセットして52枚のカードを生成
   */
  reset(): void {
    this.cards = [];
    this.dealtCards = [];

    const suits = Object.values(Suit);
    const ranks = Object.values(Rank);

    for (const suit of suits) {
      for (const rank of ranks) {
        this.cards.push({ rank, suit });
      }
    }
  }

  /**
   * デッキをシャッフル
   */
  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  /**
   * 指定枚数のカードを配る
   */
  deal(count: number): Card[] {
    if (count > this.cards.length) {
      throw new Error(`デッキに十分なカードがありません。残り${this.cards.length}枚`);
    }

    const cards = this.cards.splice(0, count);
    this.dealtCards.push(...cards);
    return cards;
  }

  /**
   * 1枚のカードを配る
   */
  dealOne(): Card {
    return this.deal(1)[0];
  }

  /**
   * デッキに残っているカード枚数を取得
   */
  remainingCards(): number {
    return this.cards.length;
  }

  /**
   * 配られたカードをデッキに戻す
   */
  returnCards(cards: Card[]): void {
    this.cards.push(...cards);
    this.dealtCards = this.dealtCards.filter(
      (dealtCard) => !cards.some(
        (card) => card.rank === dealtCard.rank && card.suit === dealtCard.suit
      )
    );
  }

  /**
   * すべての配られたカードを取得
   */
  getDealtCards(): Card[] {
    return [...this.dealtCards];
  }

  /**
   * デッキのコピーを作成
   */
  clone(): Deck {
    const newDeck = new Deck();
    newDeck.cards = [...this.cards];
    newDeck.dealtCards = [...this.dealtCards];
    return newDeck;
  }
}

/**
 * カードを文字列に変換
 * 例: { rank: 'A', suit: 's' } -> "As"
 */
export function cardToString(card: Card): string {
  return `${card.rank}${card.suit}`;
}

/**
 * 文字列をカードに変換
 * 例: "As" -> { rank: 'A', suit: 's' }
 */
export function stringToCard(str: string): Card {
  if (str.length !== 2) {
    throw new Error(`無効なカード文字列: ${str}`);
  }

  const rank = str[0] as Rank;
  const suit = str[1] as Suit;

  if (!Object.values(Rank).includes(rank)) {
    throw new Error(`無効なランク: ${rank}`);
  }

  if (!Object.values(Suit).includes(suit)) {
    throw new Error(`無効なスート: ${suit}`);
  }

  return { rank, suit };
}

/**
 * 複数のカードを文字列に変換
 * 例: [As, Kh] -> "As Kh"
 */
export function cardsToString(cards: Card[]): string {
  return cards.map(cardToString).join(' ');
}

/**
 * 文字列を複数のカードに変換
 * 例: "As Kh" -> [{ rank: 'A', suit: 's' }, { rank: 'K', suit: 'h' }]
 */
export function stringToCards(str: string): Card[] {
  return str.split(' ').filter(s => s.length > 0).map(stringToCard);
}
