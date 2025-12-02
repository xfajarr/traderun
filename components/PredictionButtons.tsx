
import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { Direction } from '../types';

export const PredictionButtons: React.FC = () => {
  const placeBet = useGameStore((state) => state.placeBet);
  const activeBet = useGameStore((state) => state.player.activeBet);
  const hasActiveBet = !!activeBet;

  const handleBet = (dir: Direction) => {
    if (hasActiveBet) return;
    placeBet(dir);
    if (navigator.vibrate) navigator.vibrate(50);
  };

  return (
    <div className="flex gap-4 w-full max-w-md mx-auto px-4 h-full pb-6 items-end">
      
      {/* UP BUTTON */}
      <button
        onClick={() => handleBet(Direction.UP)}
        disabled={hasActiveBet}
        className={`
          flex-1 h-32 rounded-3xl relative overflow-hidden transition-all duration-200
          flex flex-col items-center justify-center group
          border-b-8 shadow-[0_10px_0_rgb(0,204,125)] active:shadow-none active:translate-y-[10px] active:border-b-0
          ${hasActiveBet ? 'opacity-50 grayscale cursor-not-allowed border-gray-700 shadow-none translate-y-2' : 'hover:scale-[1.02] cursor-pointer bg-game-up border-[#00cc7d]'}
        `}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
        <span className="text-5xl mb-1 relative z-10 drop-shadow-md filter transition-transform duration-300 group-hover:-translate-y-1">▲</span>
        <span className="font-black text-game-dark uppercase tracking-wider text-2xl relative z-10">UP</span>
        {!hasActiveBet && (
           <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-[-100%] transition-transform duration-500" />
        )}
      </button>

      {/* DOWN BUTTON */}
      <button
        onClick={() => handleBet(Direction.DOWN)}
        disabled={hasActiveBet}
        className={`
          flex-1 h-32 rounded-3xl relative overflow-hidden transition-all duration-200
          flex flex-col items-center justify-center group
          border-b-8 shadow-[0_10px_0_rgb(204,0,68)] active:shadow-none active:translate-y-[10px] active:border-b-0
          ${hasActiveBet ? 'opacity-50 grayscale cursor-not-allowed border-gray-700 shadow-none translate-y-2' : 'hover:scale-[1.02] cursor-pointer bg-game-down border-[#cc0044]'}
        `}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
        <span className="text-5xl mb-1 relative z-10 drop-shadow-md filter transition-transform duration-300 group-hover:translate-y-1">▼</span>
        <span className="font-black text-white uppercase tracking-wider text-2xl relative z-10">DOWN</span>
        {!hasActiveBet && (
           <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-[-100%] transition-transform duration-500" />
        )}
      </button>
    </div>
  );
};
