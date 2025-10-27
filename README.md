# Poker Mix Games App

ポーカーミックスゲームアプリ - 世界中の100種類以上のポーカーバリエーションをプレイできるWebアプリケーション

## 概要

このアプリは、様々な種類のポーカーゲームをプレイし、カスタムミックスゲームを作成できるプラットフォームです。

## 対応ゲームタイプ

### 1. ホールデム系 (Hold'em)
- テキサスホールデム (Texas Hold'em)
- オマハ (Omaha)
- ポットリミットオマハ (Pot Limit Omaha)
- など

### 2. スタッド系 (Stud)
- セブンカードスタッド (Seven Card Stud)
- ラズ (Razz)
- スタッドハイロー (Stud Hi-Lo)
- など

### 3. ドロー系 (Draw)
- バデューシー (Badugi)
- 2-7トリプルドロー (2-7 Triple Draw)
- ファイブカードドロー (Five Card Draw)
- など

## 主要機能

- 既存のポーカーゲームをプレイ
- カスタムゲームルールの作成
- ミックスゲームの組み合わせ作成
- ゲーム履歴の管理
- 作成したゲームの保存・共有

## 技術スタック

- **フロントエンド**: React 18 + TypeScript
- **ビルドツール**: Vite
- **スタイリング**: Tailwind CSS
- **状態管理**: Zustand
- **ローカルストレージ**: IndexedDB (Dexie.js)

## セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev

# ビルド
npm run build

# プレビュー
npm run preview
```

## プロジェクト構造

```
mixgames_of_poker/
├── src/
│   ├── components/       # Reactコンポーネント
│   ├── engines/          # ゲームエンジン（各タイプ別）
│   ├── types/            # TypeScript型定義
│   ├── stores/           # 状態管理
│   ├── utils/            # ユーティリティ関数
│   ├── hooks/            # カスタムフック
│   └── pages/            # ページコンポーネント
├── public/               # 静的アセット
└── docs/                 # ドキュメント
```

## ライセンス

MIT
