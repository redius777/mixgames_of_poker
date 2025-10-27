# はじめに

ポーカーミックスゲームアプリへようこそ！このガイドでは、アプリの起動方法と基本的な使い方を説明します。

## 環境要件

- Node.js 18.x 以上
- npm 9.x 以上

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 開発サーバーの起動

```bash
npm run dev
```

ブラウザが自動的に開き、http://localhost:3000 でアプリにアクセスできます。

### 3. プロダクションビルド

```bash
npm run build
```

ビルドされたファイルは `dist/` ディレクトリに生成されます。

### 4. プレビュー

```bash
npm run preview
```

プロダクションビルドのプレビューが起動します。

## アプリの構造

### 主要なディレクトリ

```
src/
├── components/     # Reactコンポーネント
├── engines/        # ゲームエンジン（ホールデム、スタッド、ドロー）
├── types/          # TypeScript型定義
├── stores/         # Zustand状態管理
├── utils/          # ユーティリティ関数
├── hooks/          # カスタムフック
├── pages/          # ページコンポーネント
└── data/           # プリセットゲームデータ
```

## 現在実装されている機能

### ✅ 完成済み

- **プロジェクト構造**: React + TypeScript + Vite
- **型定義**: カード、ゲーム、ハンドの完全な型システム
- **ゲームエンジン**:
  - HoldemEngine: テキサスホールデム、オマハ
  - StudEngine: セブンカードスタッド、ラズ
  - DrawEngine: 2-7トリプルドロー、バデューシー、ファイブカードドロー
- **状態管理**: Zustand による集中型ストア
- **UI基盤**: Tailwind CSSによるスタイリング
- **プリセットゲーム**: 7種類のポーカーゲーム

### 🚧 今後の実装予定

- **ゲームプレイ画面**: 実際にポーカーをプレイできるUI
- **カスタムゲーム作成**: ユーザー独自のルール設定
- **ゲーム履歴**: プレイ履歴の保存と閲覧
- **マルチプレイヤー対応**: 複数人でのプレイ
- **アニメーション**: カード配布やベットのアニメーション
- **サウンドエフェクト**: ゲームの臨場感を高める音響効果

## プリセットゲーム一覧

### ホールデム系
1. **テキサスホールデム** - 2枚のホールカード + 5枚のコミュニティカード
2. **オマハ** - 4枚のホールカード（必ず2枚使用）

### スタッド系
3. **セブンカードスタッド** - 7枚のカードから最高の5枚
4. **ラズ** - 最も低いハンドが勝利

### ドロー系
5. **2-7トリプルドロー** - 最低ハンド狙い、3回のドロー
6. **バデューシー** - 4枚で異なるスート・ランク
7. **ファイブカードドロー** - クラシックドローポーカー

## 開発について

### 新しいゲームの追加

1. `src/data/games.ts` にゲーム設定を追加
2. 必要に応じて新しいエンジンを作成
3. UIコンポーネントを実装

### ゲームエンジンの拡張

各ゲームエンジンは `BaseGameEngine` を継承しています：

```typescript
export abstract class BaseGameEngine {
  abstract startNewHand(): void;
  abstract dealCards(): void;
  abstract nextStreet(): void;
  protected abstract determineWinners(): Winner[];
}
```

### 状態管理

Zustandストアを使用：

```typescript
import { useGameStore } from '@/stores';

// ゲームを開始
const { startGame } = useGameStore();
startGame(gameConfig, players);
```

## トラブルシューティング

### ビルドエラー

```bash
# キャッシュをクリア
rm -rf node_modules package-lock.json
npm install
```

### 開発サーバーが起動しない

- ポート3000が使用されていないか確認
- Node.jsのバージョンを確認（18.x以上）

## 貢献について

このプロジェクトへの貢献を歓迎します！

1. このリポジトリをフォーク
2. 新しいブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## ライセンス

MIT License

## サポート

質問や問題があれば、GitHubのIssuesでお知らせください。
