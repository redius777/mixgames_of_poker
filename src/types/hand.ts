import { Card } from './card';

// ハンドランキング（通常のハイハンド）
export enum HandRanking {
  ROYAL_FLUSH = 10,
  STRAIGHT_FLUSH = 9,
  FOUR_OF_A_KIND = 8,
  FULL_HOUSE = 7,
  FLUSH = 6,
  STRAIGHT = 5,
  THREE_OF_A_KIND = 4,
  TWO_PAIR = 3,
  ONE_PAIR = 2,
  HIGH_CARD = 1,
}

// ハンドランキングの表示名
export const HAND_RANKING_NAMES: Record<HandRanking, string> = {
  [HandRanking.ROYAL_FLUSH]: 'ロイヤルフラッシュ',
  [HandRanking.STRAIGHT_FLUSH]: 'ストレートフラッシュ',
  [HandRanking.FOUR_OF_A_KIND]: 'フォーカード',
  [HandRanking.FULL_HOUSE]: 'フルハウス',
  [HandRanking.FLUSH]: 'フラッシュ',
  [HandRanking.STRAIGHT]: 'ストレート',
  [HandRanking.THREE_OF_A_KIND]: 'スリーカード',
  [HandRanking.TWO_PAIR]: 'ツーペア',
  [HandRanking.ONE_PAIR]: 'ワンペア',
  [HandRanking.HIGH_CARD]: 'ハイカード',
};

// ハンド評価結果
export interface HandResult {
  ranking: HandRanking;
  cards: Card[]; // 最終的に使用する5枚のカード
  description: string; // 例: "エースハイのフラッシュ"
  kickers?: Card[]; // キッカー
}

// ロー評価結果（A-5, 2-7用）
export interface LowHandResult {
  value: number; // 低いほど強い
  cards: Card[]; // 使用する5枚のカード
  description: string;
}

// バデューシー評価結果
export interface BadugiHandResult {
  numberOfCards: number; // 1-4枚
  cards: Card[]; // 使用するカード
  description: string;
}

// ハンド比較結果
export enum CompareResult {
  WIN = 1,
  LOSE = -1,
  TIE = 0,
}
