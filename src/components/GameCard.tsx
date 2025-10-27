import { GameConfig, GameType } from '@/types/game';
import { Link } from 'react-router-dom';

interface GameCardProps {
  game: GameConfig;
}

const gameTypeColors: Record<GameType, string> = {
  [GameType.HOLDEM]: 'bg-blue-600',
  [GameType.STUD]: 'bg-green-600',
  [GameType.DRAW]: 'bg-purple-600',
};

const gameTypeNames: Record<GameType, string> = {
  [GameType.HOLDEM]: 'ホールデム',
  [GameType.STUD]: 'スタッド',
  [GameType.DRAW]: 'ドロー',
};

export default function GameCard({ game }: GameCardProps) {
  return (
    <Link to={`/game/${game.id}`}>
      <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors cursor-pointer border border-gray-700">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-white">{game.displayName}</h3>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
              gameTypeColors[game.rules.type]
            }`}
          >
            {gameTypeNames[game.rules.type]}
          </span>
        </div>
        <p className="text-gray-400 text-sm mb-4">{game.description}</p>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-300">
            {game.betting.structure}
          </span>
          {game.isCustom && (
            <span className="text-xs px-2 py-1 bg-amber-600 rounded text-white">
              カスタム
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
