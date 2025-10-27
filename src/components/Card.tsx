import { Card as CardType, SUIT_SYMBOLS, Suit } from '@/types/card';
import { cardToString } from '@/utils/deck';

interface CardProps {
  card: CardType;
  faceDown?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function Card({ card, faceDown = false, size = 'md', className = '' }: CardProps) {
  const sizeClasses = {
    sm: 'w-12 h-16',
    md: 'w-16 h-24',
    lg: 'w-20 h-28',
  };

  const isRed = card.suit === Suit.HEARTS || card.suit === Suit.DIAMONDS;

  if (faceDown) {
    return (
      <div className={`poker-card poker-card-back ${sizeClasses[size]} ${className}`}>
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-white text-2xl font-bold opacity-30">?</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`poker-card ${sizeClasses[size]} ${className}`}>
      <div className="absolute top-1 left-1 flex flex-col items-center">
        <span className={`text-lg font-bold ${isRed ? 'card-suit-red' : 'card-suit-black'}`}>
          {card.rank}
        </span>
        <span className={`text-sm ${isRed ? 'card-suit-red' : 'card-suit-black'}`}>
          {SUIT_SYMBOLS[card.suit]}
        </span>
      </div>
      <div className="absolute bottom-1 right-1 flex flex-col items-center rotate-180">
        <span className={`text-lg font-bold ${isRed ? 'card-suit-red' : 'card-suit-black'}`}>
          {card.rank}
        </span>
        <span className={`text-sm ${isRed ? 'card-suit-red' : 'card-suit-black'}`}>
          {SUIT_SYMBOLS[card.suit]}
        </span>
      </div>
      <div className="w-full h-full flex items-center justify-center">
        <span className={`text-4xl ${isRed ? 'card-suit-red' : 'card-suit-black'}`}>
          {SUIT_SYMBOLS[card.suit]}
        </span>
      </div>
    </div>
  );
}
