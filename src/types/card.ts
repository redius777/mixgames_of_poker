// カードのランク（強さ）
export enum Rank {
  TWO = '2',
  THREE = '3',
  FOUR = '4',
  FIVE = '5',
  SIX = '6',
  SEVEN = '7',
  EIGHT = '8',
  NINE = '9',
  TEN = 'T',
  JACK = 'J',
  QUEEN = 'Q',
  KING = 'K',
  ACE = 'A',
}

// カードのスート（柄）
export enum Suit {
  SPADES = 's',    // スペード
  HEARTS = 'h',    // ハート
  DIAMONDS = 'd',  // ダイヤ
  CLUBS = 'c',     // クラブ
}

// カード
export interface Card {
  rank: Rank;
  suit: Suit;
  isFaceUp?: boolean; // スタッド系で使用
}

// ランクの数値変換
export const RANK_VALUES: Record<Rank, number> = {
  [Rank.TWO]: 2,
  [Rank.THREE]: 3,
  [Rank.FOUR]: 4,
  [Rank.FIVE]: 5,
  [Rank.SIX]: 6,
  [Rank.SEVEN]: 7,
  [Rank.EIGHT]: 8,
  [Rank.NINE]: 9,
  [Rank.TEN]: 10,
  [Rank.JACK]: 11,
  [Rank.QUEEN]: 12,
  [Rank.KING]: 13,
  [Rank.ACE]: 14,
};

// スートの表示名
export const SUIT_NAMES: Record<Suit, string> = {
  [Suit.SPADES]: 'スペード',
  [Suit.HEARTS]: 'ハート',
  [Suit.DIAMONDS]: 'ダイヤ',
  [Suit.CLUBS]: 'クラブ',
};

// スートの記号
export const SUIT_SYMBOLS: Record<Suit, string> = {
  [Suit.SPADES]: '♠',
  [Suit.HEARTS]: '♥',
  [Suit.DIAMONDS]: '♦',
  [Suit.CLUBS]: '♣',
};
