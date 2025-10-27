import { useParams, Link } from 'react-router-dom';
import { getGameById } from '@/data/games';

export default function GamePlayPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const game = gameId ? getGameById(gameId) : undefined;

  if (!game) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white mb-4">ゲームが見つかりません</h1>
          <Link to="/" className="btn-primary">
            ホームに戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* ヘッダー */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-gray-400 hover:text-white transition-colors">
            ← ホームに戻る
          </Link>
          <h1 className="text-2xl font-bold text-white">{game.displayName}</h1>
          <div className="w-24"></div>
        </div>
      </header>

      {/* ゲームエリア */}
      <main className="container mx-auto px-4 py-8">
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {game.displayName}
          </h2>
          <p className="text-gray-400 mb-8">{game.description}</p>

          {/* 準備中のメッセージ */}
          <div className="max-w-md mx-auto bg-gray-700 rounded-lg p-6">
            <p className="text-white mb-4">
              ゲームプレイ機能は現在開発中です
            </p>
            <div className="space-y-2 text-left text-sm text-gray-300">
              <p>• ゲームタイプ: {game.rules.type}</p>
              <p>• ベッティング構造: {game.betting.structure}</p>
              <p>• プレイヤー数: {game.rules.numberOfPlayers.min}-{game.rules.numberOfPlayers.max}人</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
