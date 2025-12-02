
import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { Direction } from '../types';

export const BetStatus: React.FC = () => {
  const activeBet = useGameStore((state) => state.player.activeBet);
  const currentPrice = useGameStore((state) => state.currentPrice);
  
  // Config state
  const betAmount = useGameStore((state) => state.betAmount);
  const setBetAmount = useGameStore((state) => state.setBetAmount);
  const leverage = useGameStore((state) => state.leverage);
  const setLeverage = useGameStore((state) => state.setLeverage);
  const balance = useGameStore((state) => state.player.balance);

  const [progress, setProgress] = useState(100);
  const [showLeverage, setShowLeverage] = useState(false);

  useEffect(() => {
    if (!activeBet) {
      setProgress(0);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const total = activeBet.endTime - activeBet.startTime;
      const left = activeBet.endTime - now;
      const p = Math.max(0, (left / total) * 100);
      setProgress(p);
    }, 16);

    return () => clearInterval(interval);
  }, [activeBet]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val)) {
      setBetAmount(Math.max(0, val));
    } else if (e.target.value === '') {
      setBetAmount(0);
    }
  };

  const adjustAmount = (delta: number) => {
    const newAmount = Math.max(10, betAmount + delta);
    if (newAmount <= balance) {
      setBetAmount(newAmount);
    }
  };

  // --- IDLE STATE: CONFIGURATION ---
  if (!activeBet) {
    const leverages = [5, 10, 20, 50, 100];
    
    // Calculations for summary
    const fee = betAmount * 0.0001; // 0.01% fee
    const profitRate = 0.95 + (leverage * 0.05);
    const potentialProfit = betAmount * profitRate;

    return (
      <div className="w-full max-w-md mx-auto px-4 mb-2">
        <div className="bg-game-panel/50 rounded-xl p-4 border border-white/5 backdrop-blur-sm shadow-xl">
          
          {/* Amount Selector (Input + Buttons) */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs text-gray-400 font-mono uppercase tracking-wider">Amount</span>
            
            <div className="flex items-center gap-2 bg-black/40 rounded-lg p-1 border border-white/10 shadow-inner">
              <button 
                onClick={() => adjustAmount(-10)}
                disabled={betAmount <= 10}
                className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 active:bg-white/20 rounded text-game-accent font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <svg width="12" height="2" viewBox="0 0 12 2" fill="currentColor"><rect width="12" height="2" rx="1"/></svg>
              </button>
              
              <div className="relative group">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-mono pointer-events-none">$</span>
                <input 
                  type="number"
                  value={betAmount === 0 ? '' : betAmount}
                  onChange={handleAmountChange}
                  className={`
                    w-28 bg-transparent text-right pr-2 py-2 text-xl font-mono font-bold focus:outline-none placeholder-gray-700
                    ${betAmount > balance ? 'text-red-500' : 'text-white'}
                  `}
                  placeholder="0"
                />
              </div>

              <button 
                onClick={() => adjustAmount(10)}
                disabled={betAmount >= balance}
                className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 active:bg-white/20 rounded text-game-accent font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M5 5V1a1 1 0 0 1 2 0v4h4a1 1 0 0 1 0 2H7v4a1 1 0 0 1-2 0V7H1a1 1 0 0 1 0-2h4z"/></svg>
              </button>
            </div>
          </div>
          
          {/* Insufficient Balance Warning */}
          {betAmount > balance && (
             <div className="text-right text-[10px] text-red-500 font-bold uppercase mb-2 animate-pulse">
               Insufficient Balance
             </div>
          )}

          {/* Leverage Selector (Collapsible) */}
          <div className="mb-5">
             <div 
               onClick={() => setShowLeverage(!showLeverage)}
               className="flex justify-between items-center cursor-pointer group bg-black/20 p-2 rounded-lg border border-white/5 hover:bg-black/30 transition-colors"
             >
                <span className="text-xs text-gray-400 font-mono uppercase tracking-wider group-hover:text-white transition-colors">Leverage</span>
                <div className="flex items-center gap-2">
                   <span className="text-purple-400 font-bold">{leverage}x</span>
                   <svg 
                     className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${showLeverage ? 'rotate-180' : ''}`} 
                     fill="none" viewBox="0 0 24 24" stroke="currentColor"
                   >
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                   </svg>
                </div>
             </div>
             
             {showLeverage && (
               <div className="flex gap-1 overflow-x-auto no-scrollbar mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
                  {leverages.map(lev => (
                   <button
                     key={lev}
                     onClick={() => { setLeverage(lev); setShowLeverage(false); }}
                     className={`
                       px-3 py-1.5 text-xs font-bold rounded-md transition-all font-mono flex-1
                       ${leverage === lev 
                         ? 'bg-purple-600 text-white shadow-[0_0_10px_#a855f7] border border-purple-400' 
                         : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-transparent'}
                     `}
                   >
                     {lev}x
                   </button>
                 ))}
               </div>
             )}
          </div>

          {/* NEW SUMMARY SECTION */}
          <div className="pt-4 border-t border-white/5 space-y-2">
            <div className="flex justify-between items-center text-sm font-mono">
              <span className="text-gray-500">Opening Fee</span>
              <span className="text-white">0.01% (${fee.toFixed(2)})</span>
            </div>
            
            <div className="flex justify-between items-center text-sm font-mono">
              <span className="text-gray-500">Est. Entry Price</span>
              <span className="text-white">${currentPrice.toFixed(3)}</span>
            </div>

            <div className="flex justify-between items-center text-sm font-mono">
              <span className="text-gray-500">Est. Payout</span>
              <span className="text-game-up font-bold">
                ${potentialProfit.toFixed(2)}
              </span>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // --- ACTIVE STATE: LIVE STATUS ---
  // Calculate if winning
  const isWinning = (activeBet.direction === Direction.UP && currentPrice > activeBet.entryPrice) ||
                    (activeBet.direction === Direction.DOWN && currentPrice < activeBet.entryPrice);

  const statusColor = isWinning ? 'text-game-up' : 'text-game-down';
  const barColor = isWinning ? 'bg-game-up' : 'bg-game-down';

  return (
    <div className="w-full max-w-md mx-auto px-6 mb-2 py-3">
      <div className="flex justify-between items-center mb-2 font-mono text-sm">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-500">ENTRY</span>
          <span className="text-white font-bold">${activeBet.entryPrice.toFixed(2)}</span>
        </div>
        
        <div className="flex flex-col items-center">
           <span className="text-[10px] text-gray-500 uppercase">Leverage</span>
           <span className="text-purple-400 font-bold">{activeBet.leverage}x</span>
        </div>

        <div className="flex flex-col items-end">
           <span className={`font-bold ${statusColor} tracking-widest text-lg drop-shadow-lg`}>
            {isWinning ? 'WINNING' : 'LOSING'}
          </span>
        </div>
      </div>
      
      <div className="h-4 w-full bg-gray-800 rounded-full overflow-hidden relative shadow-inner border border-gray-700">
        <div 
          className={`h-full absolute left-0 top-0 transition-all duration-75 ease-linear ${barColor}`}
          style={{ width: `${progress}%`, boxShadow: `0 0 15px ${isWinning ? '#00ff9d' : '#ff0055'}` }}
        />
      </div>
      
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-gray-500 font-mono">${activeBet.amount} BET</span>
        <span className="text-[10px] text-gray-500 font-mono">{(progress * 0.05).toFixed(1)}s</span>
      </div>
    </div>
  );
};
