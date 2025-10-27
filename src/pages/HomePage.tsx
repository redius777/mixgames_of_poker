import { useState } from 'react';
import GameCard from '@/components/GameCard';
import { PRESET_GAMES } from '@/data/games';
import { GameType } from '@/types/game';

export default function HomePage() {
  const [selectedType, setSelectedType] = useState<GameType | 'all'>('all');

  const filteredGames =
    selectedType === 'all'
      ? PRESET_GAMES
      : PRESET_GAMES.filter(game => game.rules.type === selectedType);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* ヘッダー */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-white mb-2">Poker Mix Games</h1>
          <p className="text-gray-400">100種類以上のポーカーゲームをプレイ</p>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        {/* フィルター */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">ゲームタイプで絞り込み</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedType === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              すべて
            </button>
            <button
              onClick={() => setSelectedType(GameType.HOLDEM)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedType === GameType.HOLDEM
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              ホールデム系
            </button>
            <button
              onClick={() => setSelectedType(GameType.STUD)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedType === GameType.STUD
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              スタッド系
            </button>
            <button
              onClick={() => setSelectedType(GameType.DRAW)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedType === GameType.DRAW
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              ドロー系
            </button>
          </div>
        </div>

        {/* ゲーム一覧 */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-white mb-4">
            ゲーム一覧 ({filteredGames.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map(game => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </div>

        {/* カスタムゲーム作成ボタン */}
        <div className="mt-12 text-center">
          <div className="bg-gray-800 rounded-lg p-8 border border-gray-700">
            <h3 className="text-2xl font-bold text-white mb-3">
              オリジナルゲームを作成
            </h3>
            <p className="text-gray-400 mb-6">
              既存のゲームタイプを組み合わせて、あなただけのポーカーゲームを作成できます
            </p>
            <button className="btn-primary text-lg px-8 py-3">
              カスタムゲームを作成
            </button>
          </div>
        </div>

        {/* フッター */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>Poker Mix Games - ポーカーミックスゲームアプリ</p>
          <p className="mt-2">v0.1.0</p>
        </footer>
      </main>
    </div>
  );
}
