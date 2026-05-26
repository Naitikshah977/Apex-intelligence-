export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  exchange: string;
  category: string;
  marketCap: string;
  volume: string;
  peRatio: number;
  divYield: number;
  roe: number;
  debtToEquity: number;
  revenueGrowth: number;
  instHolding: number;
  foreignHolding: number;
  aiSignal: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  aiScore: number;
  support: number;
  resistance: number;
  rsi: number;
  macd: string;
  history: { time: string; open: number; high: number; low: number; close: number; volume: number }[];
  description: string;
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  quarterlyResults: {
    quarter: string;
    revenue: number; // in Cr or Millions
    profit: number;
  }[];
}

export interface IndexData {
  name: string;
  value: number;
  change: number;
  changePercent: number;
  sparkline: number[];
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  url?: string;
  category: string;
}

export interface PortfolioItem {
  symbol: string;
  shares: number;
  buyPrice: number;
  currentPrice: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  groundingSources?: { title: string; uri: string }[];
}

export type Timeframe = '1m' | '5m' | '1h' | '1D' | '1W';
