import React, { useEffect, useState } from 'react';
import { LiveChart } from './components/LiveChart';
import { PredictionButtons } from './components/PredictionButtons';
import { BetStatus } from './components/BetStatus';
import { HistoryList } from './components/HistoryList';
import { BalanceDisplay } from './components/BalanceDisplay';
import { TopBar } from './components/TopBar';
import { GameSounds } from './components/GameSounds';
import { startPriceSimulation, stopPriceSimulation } from './utils/simulatePriceFeed';

function App() {
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    // Start the mock data feed
    startPriceSimulation();
    return () => stopPriceSimulation();
  }, []);

  return (
    <div className="w-full h-[100dvh] bg-game-dark flex flex-col text-white font-sans overflow-hidden relative selection:bg-game-accent selection:text-black">
      
      <GameSounds />

      {/* Background decorations */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,215,0,0.05),transparent_50%)] pointer-events-none" />
      
      {/* FIXED TOP BAR */}
      <div className="flex-none z-40">
        <TopBar onToggleHistory={() => setShowHistory(!showHistory)} />
      </div>

      {/* SCROLLABLE MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden relative scroll-smooth custom-scrollbar">
        
        {/* CHART SECTION */}
        <div className="h-[55vh] min-h-[350px] relative flex flex-col w-full pb-2">
          
          <div className="flex-1 w-full opacity-90">
            <LiveChart />
          </div>
          
          {/* Neon Divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#FFD700] to-transparent opacity-50 shadow-[0_0_15px_#FFD700]"></div>
        </div>

        {/* CONTROLS SECTION */}
        <div className="min-h-[50vh] bg-[#080f1e] relative flex flex-col z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          <div className="flex-1 flex flex-col justify-end py-6">
            
            {/* Balance Display moved here */}
            <div className="mb-2">
              <BalanceDisplay />
            </div>

            <BetStatus />
            <div className="mt-2">
               <PredictionButtons />
            </div>
          </div>
        </div>
      </div>

      {/* SIDE DRAWER HISTORY OVERLAY */}
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${showHistory ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setShowHistory(false)}
      />

      {/* Drawer Panel */}
      <div className={`fixed inset-y-0 right-0 w-[85%] max-w-sm bg-[#0a0f18] z-[70] shadow-2xl border-l border-white/10 transition-transform duration-300 transform ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
         <div className="flex flex-col h-full relative pt-14 pb-6">
            <button 
               onClick={() => setShowHistory(false)}
               className="absolute top-4 right-4 text-gray-400 hover:text-white p-2 z-10"
             >
               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
             </button>
             <div className="flex-1 overflow-hidden">
                <HistoryList />
             </div>
         </div>
      </div>

    </div>
  );
}

export default App;