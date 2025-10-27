# アーキテクチャ設計書

## システム全体構成

```
┌─────────────────────────────────────────────┐
│           User Interface Layer              │
│  (React Components + Tailwind CSS)          │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────┴───────────────────────────┐
│         Application Layer                   │
│  (State Management + Business Logic)        │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────┴───────────────────────────┐
│          Game Engine Layer                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │ Hold'em  │ │  Stud    │ │  Draw    │   │
│  │ Engine   │ │  Engine  │ │  Engine  │   │
│  └──────────┘ └──────────┘ └──────────┘   │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────┴───────────────────────────┐
│          Data Layer                         │
│  (IndexedDB + Local Storage)                │
└─────────────────────────────────────────────┘
```

## コアコンセプト

### 1. Game Type（ゲームタイプ）

3つの基本ゲームタイプを抽象化：

```typescript
enum GameType {
  HOLDEM = 'holdem',
  STUD = 'stud',
  DRAW = 'draw'
}
```

### 2. Game Engine（ゲームエンジン）

各ゲームタイプに対応するエンジンを実装：

- **HoldemEngine**: ホールカード + ボードカードの管理
- **StudEngine**: オープンカード + ダウンカードの管理
- **DrawEngine**: カード交換ロジックの管理

### 3. Game Configuration（ゲーム設定）

各ゲームは設定オブジェクトで定義：

```typescript
interface GameConfig {
  id: string;
  name: string;
  type: GameType;
  rules: GameRules;
  betting: BettingStructure;
  handEvaluation: HandEvaluationType;
}
```

### 4. Card & Deck（カードとデッキ）

共通のカードシステム：

```typescript
interface Card {
  rank: Rank; // A, K, Q, J, 10, 9, 8, 7, 6, 5, 4, 3, 2
  suit: Suit; // Spades, Hearts, Diamonds, Clubs
}

class Deck {
  shuffle(): void;
  deal(count: number): Card[];
  reset(): void;
}
```

## データモデル

### Player（プレイヤー）

```typescript
interface Player {
  id: string;
  name: string;
  chips: number;
  position: number;
  cards: Card[];
  isActive: boolean;
  hasFolded: boolean;
  currentBet: number;
}
```

### GameState（ゲーム状態）

```typescript
interface GameState {
  gameId: string;
  config: GameConfig;
  players: Player[];
  deck: Deck;
  pot: number;
  currentStreet: Street;
  dealerPosition: number;
  activePlayerIndex: number;
  boardCards?: Card[]; // Hold'em系のみ
  history: GameAction[];
}
```

### CustomGame（カスタムゲーム）

```typescript
interface CustomGame {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: Date;
  config: GameConfig;
  tags: string[];
  isFavorite: boolean;
}
```

## 主要コンポーネント構成

### Pages（ページ）

1. **HomePage**: ゲーム選択、カスタムゲーム一覧
2. **GamePlayPage**: 実際のゲームプレイ画面
3. **GameCreatorPage**: カスタムゲーム作成
4. **HistoryPage**: ゲーム履歴
5. **RulesPage**: ルール説明

### Components（コンポーネント）

#### Game Components
- `GameTable`: ポーカーテーブルの表示
- `PlayerPosition`: プレイヤーの座席
- `CardDisplay`: カード表示
- `BettingControls`: ベット操作
- `PotDisplay`: ポット表示

#### UI Components
- `GameCard`: ゲーム選択カード
- `GameList`: ゲーム一覧
- `GameFilter`: フィルター機能
- `Modal`: 汎用モーダル
- `Button`: 汎用ボタン

#### Creator Components
- `GameTypeSelector`: ゲームタイプ選択
- `RulesConfigurator`: ルール設定
- `BettingConfigurator`: ベッティング構造設定
- `HandEvaluationSelector`: ハンド評価方式選択

## 状態管理

Zustandを使用した状態管理：

### gameStore
```typescript
interface GameStore {
  currentGame: GameState | null;
  startGame: (config: GameConfig) => void;
  dealCards: () => void;
  placeBet: (playerId: string, amount: number) => void;
  fold: (playerId: string) => void;
  nextStreet: () => void;
  endGame: () => void;
}
```

### customGamesStore
```typescript
interface CustomGamesStore {
  games: CustomGame[];
  addGame: (game: CustomGame) => void;
  updateGame: (id: string, game: Partial<CustomGame>) => void;
  deleteGame: (id: string) => void;
  getGame: (id: string) => CustomGame | undefined;
}
```

### historyStore
```typescript
interface HistoryStore {
  games: GameHistory[];
  addGameToHistory: (game: GameState) => void;
  getHistory: () => GameHistory[];
  clearHistory: () => void;
}
```

## ゲームフロー

```
1. ゲーム選択/作成
   ↓
2. ゲーム初期化
   - プレイヤー設定
   - デッキシャッフル
   ↓
3. ベットラウンド開始
   ↓
4. カード配布
   ↓
5. アクション (Bet/Call/Raise/Fold)
   ↓
6. 次のストリートへ
   ↓
7. ショーダウン
   ↓
8. ウィナー決定
   ↓
9. 次のハンドまたは終了
```

## ハンド評価システム

ポーカーの手役評価は共通システムで実装：

```typescript
enum HandRanking {
  ROYAL_FLUSH,
  STRAIGHT_FLUSH,
  FOUR_OF_A_KIND,
  FULL_HOUSE,
  FLUSH,
  STRAIGHT,
  THREE_OF_A_KIND,
  TWO_PAIR,
  ONE_PAIR,
  HIGH_CARD
}

class HandEvaluator {
  evaluate(cards: Card[]): HandResult;
  compare(hand1: HandResult, hand2: HandResult): number;
}
```

### ロー評価（Razz、Badugiなど）

```typescript
class LowHandEvaluator extends HandEvaluator {
  evaluate(cards: Card[]): HandResult;
}
```

## 拡張性の考慮

### 新しいゲームタイプの追加

1. 新しいエンジンクラスを作成
2. `GameType` enumに追加
3. エンジンファクトリーに登録

```typescript
class GameEngineFactory {
  static create(type: GameType): GameEngine {
    switch(type) {
      case GameType.HOLDEM: return new HoldemEngine();
      case GameType.STUD: return new StudEngine();
      case GameType.DRAW: return new DrawEngine();
      // 新しいタイプを追加
    }
  }
}
```

## パフォーマンス最適化

- React.memo でコンポーネントのメモ化
- useMemo/useCallback でリレンダリング最適化
- Virtual Scrolling で大量のゲーム一覧表示
- IndexedDB でオフライン対応
- Lazy Loading で初期ロード高速化

## セキュリティ

- クライアントサイドのみの実装（まず第一段階）
- 将来的にサーバーサイド実装時：
  - JWT認証
  - ゲーム状態の検証
  - 不正行為の検出

## テスト戦略

- Unit Tests: ゲームエンジン、ハンド評価
- Integration Tests: 状態管理、ゲームフロー
- E2E Tests: ユーザーシナリオ
- Visual Regression Tests: UI コンポーネント
