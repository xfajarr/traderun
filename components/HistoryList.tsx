import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { Direction } from '../types';

export const HistoryList: React.FC = () => {
  const history = useGameStore((state) => state.player.history);

  if (history.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-600 font-mono text-sm px-4 text-center">
        No betting activity yet.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative px-4">
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .history-item-enter {
          animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div className="flex justify-between items-center mb-6 px-2">
        <h3 className="text-game-accent font-bold uppercase tracking-widest text-lg">Recent Activity</h3>
        <span className="text-xs text-gray-500 font-mono bg-white/5 px-2 py-1 rounded">{history.length} BETS</span>
      </div>
      
      <div className="overflow-y-auto flex-1 pr-2 space-y-2 custom-scrollbar pb-10">
        {history.map((bet, index) => (
          <div 
            key={bet.id}
            style={{ animationDelay: `${index * 50}ms` }}
            className={`
              history-item-enter
              flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5
              hover:bg-white/10 transition-colors
            `}
          >
            {/* Left: Direction & Time */}
            <div className="flex items-center gap-4">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold shadow-lg
                ${bet.direction === Direction.UP ? 'bg-game-up text-black' : 'bg-game-down text-white'}
              `}>
                {bet.direction === Direction.UP ? '▲' : '▼'}
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 font-mono">
                  {new Date(bet.endTime).toLocaleTimeString()}
                </span>
                <span className="text-sm font-bold text-gray-300">
                   @ {bet.entryPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Right: Result */}
            <div className="text-right">
              <div className={`font-black text-lg ${bet.result === 'WIN' ? 'text-game-up drop-shadow-sm' : 'text-game-down'}`}>
                {bet.result === 'WIN' ? `+$${bet.payout.toFixed(0)}` : `-$${bet.amount}`}
              </div>
              <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">
                {bet.result}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};