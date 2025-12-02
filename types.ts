
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  NONE = 'NONE'
}

export type Market = 'BTC' | 'ETH' | 'SOL';

export interface Bet {
  id: string;
  market: Market;
  direction: Direction;
  entryPrice: number;
  amount: number;
  leverage: number;
  startTime: number;
  endTime: number;
  outcomePrice: number | null;
  result: 'WIN' | 'LOSS' | 'PENDING';
  payout: number;
}

export interface PlayerState {
  balance: number;
  activeBet: Bet | null;
  history: Bet[];
}

export interface Candle {
  time: number;
  value: number;
}
