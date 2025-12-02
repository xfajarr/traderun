
import React, { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export const BalanceDisplay: React.FC = () => {
  const balance = useGameStore((state) => state.player.balance);
  const prevBalance = useRef(balance);
  const [animClass, setAnimClass] = useState('text-white');

  useEffect(() => {
    if (balance > prevBalance.current) {
      // Win/Increase: Green Flash + Scale
      setAnimClass('text-[#00ff9d] scale-110 drop-shadow-[0_0_15px_rgba(0,255,157,0.6)]');
    } else if (balance < prevBalance.current) {
      // Bet Placed/Decrease: Red Flash + Scale
      setAnimClass('text-[#ff0055] scale-105 drop-shadow-[0_0_10px_rgba(255,0,85,0.4)]');
    }

    const timer = setTimeout(() => {
      setAnimClass('text-white');
    }, 600);

    prevBalance.current = balance;
    return () => clearTimeout(timer);
  }, [balance]);
  
  return (
    <div className="flex flex-col items-center justify-center py-4 transition-all duration-300">
      <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Total Balance</div>
      <div className={`text-3xl font-mono font-black transition-all duration-300 ${animClass}`}>
        ${balance.toLocaleString()}
      </div>
    </div>
  );
};
