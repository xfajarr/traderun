
import { create } from 'zustand';
import { Direction, PlayerState, Bet, Candle, Market } from '../types';

interface GameStore {
  // Market Data
  selectedMarket: Market;
  currentPrice: number;
  startPrice: number; // For calculating 24h change
  priceHistory: Candle[];
  
  // Bet Config
  betAmount: number;
  leverage: number;

  // Game State
  player: PlayerState;
  
  // Actions
  setMarket: (market: Market) => void;
  setBetAmount: (amount: number) => void;
  setLeverage: (leverage: number) => void;
  addPriceTick: (price: number) => void;
  placeBet: (direction: Direction) => void;
}

const BET_DURATION_MS = 5000; // 5 seconds per bet
const BASE_PROFIT_RATE = 0.95; // 95% profit on win normally

const MARKET_PRICES: Record<Market, number> = {
  BTC: 95400.00,
  ETH: 3250.00,
  SOL: 130.52 // Updated to match image approx
};

export const useGameStore = create<GameStore>((set, get) => ({
  selectedMarket: 'SOL',
  currentPrice: MARKET_PRICES['SOL'],
  startPrice: MARKET_PRICES['SOL'] * 0.966, // Simulate a +3.4% start
  priceHistory: [],
  
  betAmount: 100,
  leverage: 10,

  player: {
    balance: 5000,
    activeBet: null,
    history: []
  },

  setMarket: (market: Market) => {
    const basePrice = MARKET_PRICES[market];
    // Randomize start price slightly to simulate different day changes
    const randomChange = 1 + (Math.random() * 0.1 - 0.05); // +/- 5%
    
    set({ 
      selectedMarket: market,
      currentPrice: basePrice,
      startPrice: basePrice / randomChange
    });
  },

  setBetAmount: (amount: number) => set({ betAmount: amount }),
  setLeverage: (leverage: number) => set({ leverage }),

  addPriceTick: (price: number) => {
    const now = Date.now();
    const state = get();
    const { player } = state;

    let nextPlayerState = player;

    // Check Active Bet Resolution
    if (player.activeBet && player.activeBet.result === 'PENDING') {
      if (now >= player.activeBet.endTime) {
        // Resolve Bet
        const entry = player.activeBet.entryPrice;
        const dir = player.activeBet.direction;
        const isWin = (dir === Direction.UP && price > entry) || 
                      (dir === Direction.DOWN && price < entry);
        
        const leverageBonus = state.player.activeBet.leverage * 0.05; 
        const effectiveRate = BASE_PROFIT_RATE + leverageBonus;

        const result = isWin ? 'WIN' : 'LOSS';
        const profit = isWin ? player.activeBet.amount * effectiveRate : 0;
        const totalReturn = isWin ? player.activeBet.amount + profit : 0;
        
        const resolvedBet: Bet = {
          ...player.activeBet,
          outcomePrice: price,
          result,
          payout: profit
        };

        nextPlayerState = {
          balance: player.balance + totalReturn,
          activeBet: null,
          history: [resolvedBet, ...player.history]
        };
      }
    }

    set({ 
      currentPrice: price, 
      player: nextPlayerState 
    });
  },

  placeBet: (direction: Direction) => {
    const state = get();
    
    if (state.player.activeBet) return;
    if (state.player.balance < state.betAmount) return;

    const now = Date.now();
    const newBet: Bet = {
      id: crypto.randomUUID(),
      market: state.selectedMarket,
      direction,
      entryPrice: state.currentPrice,
      amount: state.betAmount,
      leverage: state.leverage,
      startTime: now,
      endTime: now + BET_DURATION_MS,
      outcomePrice: null,
      result: 'PENDING',
      payout: 0
    };

    set({
      player: {
        ...state.player,
        balance: state.player.balance - state.betAmount,
        activeBet: newBet
      }
    });
  }
}));
