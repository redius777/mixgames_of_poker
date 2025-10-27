import {
  GameConfig,
  GameType,
  BettingStructure,
  HandEvaluationType,
  Street,
} from '@/types/game';

/**
 * プリセットゲーム定義
 */
export const PRESET_GAMES: GameConfig[] = [
  // ホールデム系
  {
    id: 'texas-holdem',
    name: 'texas-holdem',
    displayName: 'テキサスホールデム',
    description: '最も人気のあるポーカーゲーム。2枚のホールカードと5枚のコミュニティカードを使用',
    rules: {
      type: GameType.HOLDEM,
      numberOfPlayers: { min: 2, max: 9 },
      holeCards: 2,
      boardCards: 5,
      streets: [Street.PREFLOP, Street.FLOP, Street.TURN, Street.RIVER],
      handEvaluation: HandEvaluationType.HIGH,
    },
    betting: {
      structure: BettingStructure.NO_LIMIT,
      smallBlind: 10,
      bigBlind: 20,
    },
  },
  {
    id: 'omaha',
    name: 'omaha',
    displayName: 'オマハ',
    description: '4枚のホールカードを使用。必ず2枚のホールカードと3枚のボードカードでハンドを作る',
    rules: {
      type: GameType.HOLDEM,
      numberOfPlayers: { min: 2, max: 9 },
      holeCards: 4,
      boardCards: 5,
      streets: [Street.PREFLOP, Street.FLOP, Street.TURN, Street.RIVER],
      handEvaluation: HandEvaluationType.HIGH,
    },
    betting: {
      structure: BettingStructure.POT_LIMIT,
      smallBlind: 10,
      bigBlind: 20,
    },
  },

  // スタッド系
  {
    id: 'seven-card-stud',
    name: 'seven-card-stud',
    displayName: 'セブンカードスタッド',
    description: '7枚のカードから最高の5枚を選ぶ。一部のカードは表向き、一部は裏向き',
    rules: {
      type: GameType.STUD,
      numberOfPlayers: { min: 2, max: 8 },
      upCards: 4,
      downCards: 3,
      streets: [
        Street.THIRD_STREET,
        Street.FOURTH_STREET,
        Street.FIFTH_STREET,
        Street.SIXTH_STREET,
        Street.SEVENTH_STREET,
      ],
      handEvaluation: HandEvaluationType.HIGH,
    },
    betting: {
      structure: BettingStructure.FIXED_LIMIT,
      ante: 5,
      bringIn: 10,
      minBet: 20,
      maxBet: 40,
    },
  },
  {
    id: 'razz',
    name: 'razz',
    displayName: 'ラズ',
    description: 'セブンカードスタッドのローボール版。最も低いハンドが勝利',
    rules: {
      type: GameType.STUD,
      numberOfPlayers: { min: 2, max: 8 },
      upCards: 4,
      downCards: 3,
      streets: [
        Street.THIRD_STREET,
        Street.FOURTH_STREET,
        Street.FIFTH_STREET,
        Street.SIXTH_STREET,
        Street.SEVENTH_STREET,
      ],
      handEvaluation: HandEvaluationType.LOW_ACE_TO_FIVE,
    },
    betting: {
      structure: BettingStructure.FIXED_LIMIT,
      ante: 5,
      bringIn: 10,
      minBet: 20,
      maxBet: 40,
    },
  },

  // ドロー系
  {
    id: '2-7-triple-draw',
    name: '2-7-triple-draw',
    displayName: '2-7トリプルドロー',
    description: '最も低いハンドが勝利。3回のドローラウンド。ストレートとフラッシュは不利',
    rules: {
      type: GameType.DRAW,
      numberOfPlayers: { min: 2, max: 6 },
      holeCards: 5,
      numberOfDraws: 3,
      maxCardsToDiscard: 5,
      streets: [Street.FIRST_DRAW, Street.SECOND_DRAW, Street.THIRD_DRAW],
      handEvaluation: HandEvaluationType.LOW_DEUCE_TO_SEVEN,
    },
    betting: {
      structure: BettingStructure.NO_LIMIT,
      smallBlind: 10,
      bigBlind: 20,
    },
  },
  {
    id: 'badugi',
    name: 'badugi',
    displayName: 'バデューシー',
    description: '4枚のカードで全て異なるスートと異なるランクを目指す。3回のドローラウンド',
    rules: {
      type: GameType.DRAW,
      numberOfPlayers: { min: 2, max: 6 },
      holeCards: 4,
      numberOfDraws: 3,
      maxCardsToDiscard: 4,
      streets: [Street.FIRST_DRAW, Street.SECOND_DRAW, Street.THIRD_DRAW],
      handEvaluation: HandEvaluationType.BADUGI,
    },
    betting: {
      structure: BettingStructure.NO_LIMIT,
      smallBlind: 10,
      bigBlind: 20,
    },
  },
  {
    id: 'five-card-draw',
    name: 'five-card-draw',
    displayName: 'ファイブカードドロー',
    description: 'クラシックなドローポーカー。1回のドローラウンド',
    rules: {
      type: GameType.DRAW,
      numberOfPlayers: { min: 2, max: 6 },
      holeCards: 5,
      numberOfDraws: 1,
      maxCardsToDiscard: 5,
      streets: [Street.FIRST_DRAW],
      handEvaluation: HandEvaluationType.HIGH,
    },
    betting: {
      structure: BettingStructure.NO_LIMIT,
      smallBlind: 10,
      bigBlind: 20,
    },
  },
];

/**
 * ゲームIDでゲーム設定を取得
 */
export function getGameById(id: string): GameConfig | undefined {
  return PRESET_GAMES.find(game => game.id === id);
}

/**
 * ゲームタイプでフィルター
 */
export function getGamesByType(type: GameType): GameConfig[] {
  return PRESET_GAMES.filter(game => game.rules.type === type);
}
