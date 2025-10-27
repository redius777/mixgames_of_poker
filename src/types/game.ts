import { Card } from './card';

// ゲームタイプ
export enum GameType {
  HOLDEM = 'holdem',
  STUD = 'stud',
  DRAW = 'draw',
}

// ベッティング構造
export enum BettingStructure {
  NO_LIMIT = 'no-limit',
  POT_LIMIT = 'pot-limit',
  FIXED_LIMIT = 'fixed-limit',
}

// ハンド評価タイプ
export enum HandEvaluationType {
  HIGH = 'high',           // 通常のハイハンド
  LOW_ACE_TO_FIVE = 'low-a5',  // A-5 ロー（カリフォルニアロー）
  LOW_DEUCE_TO_SEVEN = 'low-27', // 2-7 ロー（カンザスシティロー）
  BADUGI = 'badugi',       // バデューシー
  HIGH_LOW = 'high-low',   // ハイロー
}

// ストリート（ベッティングラウンド）
export enum Street {
  PREFLOP = 'preflop',
  FLOP = 'flop',
  TURN = 'turn',
  RIVER = 'river',
  // スタッド系
  THIRD_STREET = '3rd-street',
  FOURTH_STREET = '4th-street',
  FIFTH_STREET = '5th-street',
  SIXTH_STREET = '6th-street',
  SEVENTH_STREET = '7th-street',
  // ドロー系
  FIRST_DRAW = '1st-draw',
  SECOND_DRAW = '2nd-draw',
  THIRD_DRAW = '3rd-draw',
}

// ゲームアクション
export enum GameAction {
  FOLD = 'fold',
  CHECK = 'check',
  CALL = 'call',
  BET = 'bet',
  RAISE = 'raise',
  ALL_IN = 'all-in',
  DRAW = 'draw', // ドロー系で使用
}

// プレイヤーアクション履歴
export interface PlayerAction {
  playerId: string;
  action: GameAction;
  amount?: number;
  timestamp: Date;
  street: Street;
  cardsDrawn?: number; // ドロー系で使用
}

// ゲームルール
export interface GameRules {
  type: GameType;
  numberOfPlayers: { min: number; max: number };
  holeCards?: number; // ホールデム系で使用
  boardCards?: number; // ホールデム系で使用
  upCards?: number; // スタッド系で使用
  downCards?: number; // スタッド系で使用
  numberOfDraws?: number; // ドロー系で使用
  maxCardsToDiscard?: number; // ドロー系で使用
  streets: Street[];
  handEvaluation: HandEvaluationType;
}

// ベッティングルール
export interface BettingRules {
  structure: BettingStructure;
  smallBlind?: number;
  bigBlind?: number;
  ante?: number;
  bringIn?: number;
  minBet?: number;
  maxBet?: number;
}

// ゲーム設定
export interface GameConfig {
  id: string;
  name: string;
  displayName: string;
  description: string;
  rules: GameRules;
  betting: BettingRules;
  isCustom?: boolean; // ユーザーが作成したカスタムゲームか
}

// プレイヤー
export interface Player {
  id: string;
  name: string;
  chips: number;
  position: number; // 座席位置
  cards: Card[];
  isActive: boolean; // ゲームに参加中か
  hasFolded: boolean; // フォールドしたか
  currentBet: number; // 現在のベット額
  totalBet: number; // このハンドでの総ベット額
  isDealer?: boolean; // ディーラーか
  isSmallBlind?: boolean;
  isBigBlind?: boolean;
}

// ポット
export interface Pot {
  amount: number;
  eligiblePlayers: string[]; // 参加可能なプレイヤーID
}

// ゲーム状態
export interface GameState {
  gameId: string;
  config: GameConfig;
  players: Player[];
  deck: Card[];
  pots: Pot[];
  currentStreet: Street;
  dealerPosition: number;
  activePlayerIndex: number;
  boardCards?: Card[]; // ホールデム系のコミュニティカード
  history: PlayerAction[];
  isFinished: boolean;
  winners?: {
    playerId: string;
    amount: number;
    hand?: string;
  }[];
}

// カスタムゲーム
export interface CustomGame {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  config: GameConfig;
  tags: string[];
  isFavorite: boolean;
  playCount: number;
}

// ゲーム履歴
export interface GameHistory {
  id: string;
  gameConfigId: string;
  gameName: string;
  startTime: Date;
  endTime: Date;
  players: {
    id: string;
    name: string;
    startingChips: number;
    endingChips: number;
  }[];
  winner?: string;
  handsPlayed: number;
}
