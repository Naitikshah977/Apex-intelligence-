import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  PlusCircle, MinusCircle, Star, Search, RefreshCw, BarChart2, Shield, Lock, 
  Settings2, Flame, Map, Eye, EyeOff, LayoutGrid, Award, DollarSign, ArrowUpRight, 
  ArrowDownRight, TrendingUp, HelpCircle, Activity, Globe, Compass, Grid, Laptop
} from 'lucide-react';
import { Stock, IndexData, NewsItem, PortfolioItem } from './types';
import { STOCKS_DATA, INITIAL_INDICES, INITIAL_NEWS } from './data/stocks';
import StockChart from './components/StockChart';
import AiCabinet from './components/AiCabinet';
import EconomicCalendar from './components/EconomicCalendar';
import OptionChain from './components/OptionChain';
import BiometricVerify from './components/BiometricVerify';
import SentimentAnalysisEngine from './components/SentimentAnalysisEngine';

export default function App() {
  // Navigation & Core States
  const [selectedStock, setSelectedStock] = useState<Stock>(STOCKS_DATA[0]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [indices, setIndices] = useState<IndexData[]>(INITIAL_INDICES);
  const [news, setNews] = useState<NewsItem[]>(INITIAL_NEWS);

  // Time stamp state
  const [localTime, setLocalTime] = useState<string>(new Date().toISOString());

  // Watchlist (stored locally in client session storage)
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('apex_watchlist');
    return saved ? JSON.parse(saved) : ['HDFCBANK', 'IREDA', 'NVDA', 'BTC'];
  });

  // Simulator Portfolio states
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('apex_portfolio');
    return saved ? JSON.parse(saved) : [
      { symbol: 'HDFCBANK', shares: 50, buyPrice: 1490.00, currentPrice: 1512.45 },
      { symbol: 'IREDA', shares: 200, buyPrice: 185.00, currentPrice: 218.40 }
    ];
  });

  // Simulator buy/sell inputs
  const [buyQuantity, setBuyQuantity] = useState<number>(10);
  const [purchaseAlert, setPurchaseAlert] = useState<string | null>(null);

  // Modular Layout custom widget toggles
  const [visibleWidgets, setVisibleWidgets] = useState({
    worldMap: true,
    calendar: true,
    derivatives: true,
    portfolio: true,
    news: true,
  });

  // Biometric state (locks high-level features until clearance)
  const [isBiometricVerified, setIsBiometricVerified] = useState<boolean>(() => {
    const saved = localStorage.getItem('apex_biometrics_cleared');
    return saved === 'true';
  });

  // Real-time stock ticks simulation
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate price ticks for Nifty / BSE / Global Stocks
      STOCKS_DATA.forEach((st) => {
        const volatility = st.category === 'Crypto Assets' ? 0.008 : 0.0025;
        const tick = (Math.random() - 0.495) * st.price * volatility;
        st.price = Number((st.price + tick).toFixed(2));
        st.change = st.price - st.history[0].open;
        st.changePercent = (st.change / st.history[0].open) * 100;
        
        // Randomly update rsi slightly
        st.rsi = Math.min(95, Math.max(5, st.rsi + (Math.random() - 0.5) * 1.5));
      });

      // Update active indices
      setIndices((prev) => 
        prev.map((idx) => {
          const volatility = idx.name.includes('BTC') || idx.name.includes('ETH') ? 0.006 : 0.0015;
          const tick = (Math.random() - 0.495) * idx.value * volatility;
          const value = Number((idx.value + tick).toFixed(2));
          const change = value - (idx.value / (1 + idx.changePercent / 100));
          const changePercent = (change / (idx.value - change)) * 100;
          return {
            ...idx,
            value,
            change,
            changePercent,
            sparkline: [...idx.sparkline.slice(1), value]
          };
        })
      );

      // Trigger re-render by creating shallow clone of active stock
      setSelectedStock((prev) => {
        const found = STOCKS_DATA.find((s) => s.symbol === prev.symbol);
        return found ? { ...found } : prev;
      });

      // Update time clock
      setLocalTime(new Date().toISOString());
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  // Save changes locally
  useEffect(() => {
    localStorage.setItem('apex_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('apex_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  // Compute categories
  const categories = useMemo(() => {
    const cats = new Set(STOCKS_DATA.map((s) => s.category));
    return ['ALL', 'WATCHLIST', ...Array.from(cats)];
  }, [watchlist]);

  // Filter stocks based on category selector and query string
  const filteredStocks = useMemo(() => {
    return STOCKS_DATA.filter((st) => {
      const matchSearch = 
        st.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
        st.name.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (activeCategory === 'ALL') return matchSearch;
      if (activeCategory === 'WATCHLIST') return watchlist.includes(st.symbol) && matchSearch;
      return st.category === activeCategory && matchSearch;
    });
  }, [activeCategory, searchQuery, watchlist]);

  // Handle buy transaction orders
  const handleSimulateDeal = (side: 'BUY' | 'SELL') => {
    if (buyQuantity <= 0) return;

    if (side === 'BUY') {
      const existing = portfolio.find((item) => item.symbol === selectedStock.symbol);
      let updated: PortfolioItem[];
      if (existing) {
        const totalCost = (existing.shares * existing.buyPrice) + (buyQuantity * selectedStock.price);
        const nextShares = existing.shares + buyQuantity;
        updated = portfolio.map((item) => 
          item.symbol === selectedStock.symbol 
            ? { ...item, shares: nextShares, buyPrice: Number((totalCost / nextShares).toFixed(2)), currentPrice: selectedStock.price }
            : item
        );
      } else {
        updated = [...portfolio, { symbol: selectedStock.symbol, shares: buyQuantity, buyPrice: selectedStock.price, currentPrice: selectedStock.price }];
      }
      setPortfolio(updated);
      setPurchaseAlert(`📈 BUY EXECUTED: Added ${buyQuantity} shares of ${selectedStock.symbol} at ₹${selectedStock.price.toFixed(2)}`);
    } else {
      const existing = portfolio.find((item) => item.symbol === selectedStock.symbol);
      if (!existing || existing.shares < buyQuantity) {
        setPurchaseAlert(`⚠️ ERROR: Insufficient shares in asset ledger to liquidate ${buyQuantity} qty.`);
        setTimeout(() => setPurchaseAlert(null), 3000);
        return;
      }
      
      const remainingShares = existing.shares - buyQuantity;
      let updated: PortfolioItem[];
      if (remainingShares === 0) {
        updated = portfolio.filter((item) => item.symbol !== selectedStock.symbol);
      } else {
        updated = portfolio.map((item) => 
          item.symbol === selectedStock.symbol
            ? { ...item, shares: remainingShares, currentPrice: selectedStock.price }
            : item
        );
      }
      setPortfolio(updated);
      const gain = (selectedStock.price - existing.buyPrice) * buyQuantity;
      setPurchaseAlert(`📉 LIQUIDATION EXECUTED: Sold ${buyQuantity} shares of ${selectedStock.symbol}. Net P/L realization: ${gain >= 0 ? '+' : ''}₹${gain.toFixed(2)}`);
    }

    setTimeout(() => {
      setPurchaseAlert(null);
    }, 4500);
  };

  // Portfolio general valuation stats
  const portfolioStats = useMemo(() => {
    let costBasis = 0;
    let currentValue = 0;

    portfolio.forEach((p) => {
      const liveData = STOCKS_DATA.find((s) => s.symbol === p.symbol);
      const livePrice = liveData ? liveData.price : p.currentPrice;
      costBasis += p.shares * p.buyPrice;
      currentValue += p.shares * livePrice;
    });

    const netProfit = currentValue - costBasis;
    const profitPercent = costBasis > 0 ? (netProfit / costBasis) * 100 : 0;

    return {
      totalCost: costBasis,
      totalValue: currentValue,
      profit: netProfit,
      pct: profitPercent
    };
  }, [portfolio, localTime]); // Recalculate on price tick updates

  // Global Market fear & greed indices logic
  const fearAndGreedVal = 74; // Greed state
  const globalSentimentBullish = 68; // 68% Bullish sentiment index

  const toggleWatchlist = (symbol: string) => {
    if (watchlist.includes(symbol)) {
      setWatchlist(watchlist.filter((s) => s !== symbol));
    } else {
      setWatchlist([...watchlist, symbol]);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col font-sans relative select-none">
      
      {/* GLOBAL SCROLLING TICKER */}
      <div className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 py-1.5 overflow-hidden relative">
        <div className="flex animate-marquee whitespace-nowrap space-x-12 px-4 text-xs font-mono">
          <div className="flex items-center space-x-6 shrink-0">
            {indices.map((idx, i) => (
              <div key={i} className="inline-flex items-center space-x-2">
                <span className="text-[11px] text-slate-400 font-bold tracking-wider">{idx.name}</span>
                <span className="text-white font-semibold">{idx.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                <span className={`inline-flex items-center font-bold font-mono text-[10px] ${idx.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {idx.change >= 0 ? '▲' : '▼'} {idx.changePercent.toFixed(2)}%
                </span>
                <span className="text-slate-800">|</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CORE GLASS HEADER */}
      <header className="glass-panel border-b border-slate-800 px-6 py-4 flex flex-wrap justify-between items-center z-30 sticky top-0 bg-[#020617]/90 backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="relative w-8 h-8 rounded bg-sky-500/10 border border-sky-500/30 flex items-center justify-center font-bold text-sky-400">
              Ω
            </div>
            <div>
              <h1 className="text-sm font-space font-extrabold tracking-wider text-white flex items-center space-x-1 uppercase">
                <span>APEX</span>
                <span className="text-sky-400">INTELLIGENCE</span>
              </h1>
              <span className="text-[10px] font-mono text-sky-500/70 block px-0.5 leading-none">BLOOMBERG AI OS v4.11</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-3 bg-slate-900/60 rounded px-2.5 py-1 text-[10px] font-mono text-slate-400 border border-slate-800">
            <div className="flex items-center space-x-1 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-emerald-500 font-bold uppercase">LIVE DATA CONNECTED</span>
            </div>
            <span className="text-white">UTC {localTime.slice(11, 19)}</span>
          </div>
        </div>

        {/* CUSTOM SCREEN CONFIGURATION MODULE */}
        <div className="flex items-center space-x-3 mt-2 sm:mt-0">
          
          {/* Layout Quick Customizer dropdown */}
          <div className="dropdown relative group">
            <button className="flex items-center space-x-1 text-slate-300 hover:text-sky-400 bg-slate-900/60 px-2.5 py-1.5 rounded border border-slate-800 text-xs font-mono transition-all">
              <Settings2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">COCKPIT ENGINE</span>
            </button>
            <div className="dropdown-menu absolute right-0 top-full mt-2 w-52 bg-slate-950/95 border border-slate-800 rounded p-3 hidden group-hover:block z-40 shadow-2xl glass-panel">
              <span className="text-[10px] uppercase font-mono text-slate-500 block border-b border-slate-800 pb-1 mb-2">Display Widgets</span>
              <div className="space-y-2 text-xs">
                {Object.entries(visibleWidgets).map(([k, v]) => (
                  <label key={k} className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-400 capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                    <input
                      type="checkbox"
                      checked={v}
                      onChange={() => setVisibleWidgets(p => ({ ...p, [k]: !v }))}
                      className="rounded accent-sky-500"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Biometrics Clearance Button */}
          <button 
            onClick={() => {
              if (isBiometricVerified) {
                setIsBiometricVerified(false);
                localStorage.removeItem('apex_biometrics_cleared');
              } else {
                setIsBiometricVerified(true);
                localStorage.setItem('apex_biometrics_cleared', 'true');
              }
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-mono transition-all border ${
              isBiometricVerified 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-450 hover:bg-rose-500/25'
            }`}
          >
            {isBiometricVerified ? <Shield className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3.5 h-3.5 shrink-0" />}
            <span>CLEARANCE: {isBiometricVerified ? 'VERIFIED' : 'RESTRICTED'}</span>
          </button>
        </div>
      </header>

      {/* 2. CINEMATIC HERO WORLD NETWORK NODES */}
      {visibleWidgets.worldMap && (
        <div className="w-full bg-[#020617] border-b border-slate-800 relative py-6 px-6 overflow-hidden glow-bg-radial" id="market-globe-matrix-canvas">
          <button 
            onClick={() => setVisibleWidgets(p => ({ ...p, worldMap: false }))}
            className="absolute top-2 right-4 text-slate-500 hover:text-white font-mono text-xs"
          >
            [HIDE GRIDMAP]
          </button>
          
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            <div className="lg:col-span-4 space-y-3">
              <span className="text-xs font-mono font-extrabold text-sky-400 uppercase tracking-widest block">Next Generation AI-Powered Global Stock Intelligence Platform</span>
              <h2 className="text-2xl sm:text-3xl font-space font-extrabold tracking-tight text-white leading-tight">
                Global Edge Finance. <br />Powered by <span className="text-sky-400 bg-sky-950/20 px-1.5 rounded">BloombergGPT</span>
              </h2>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                Seamless cloud synchronization monitoring the entire spectrum of indices spanning BSE, NSE, NYSE, NASDAQ, and LSE with sub-millisecond network core updates.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button onClick={() => {
                  const btc = STOCKS_DATA.find(s => s.symbol === 'BTC');
                  if (btc) setSelectedStock(btc);
                }} className="px-3 py-2 bg-sky-500/10 hover:bg-sky-500/25 border border-sky-500/30 rounded text-xs font-mono text-sky-300 transition-all flex items-center space-x-1">
                  <span>Explore Markets</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
                <a href="#ai-bloomberggpt-panel" className="px-3 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 rounded text-xs font-mono text-slate-300 transition-all">
                  Start AI Analysis
                </a>
              </div>
            </div>

            {/* Glowing Map Coordinate nodes */}
            <div className="lg:col-span-8 bg-slate-950/40 relative h-40 sm:h-48 border border-slate-800 rounded p-4 matrix-grid flex flex-col justify-between">
              
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                <span>COORD MESH: 34.0522° N, 118.2437° W</span>
                <span className="text-sky-400/80">ACTIVE GLOBE SECTOR MONITOR</span>
              </div>

              {/* Glowing animated visual simulation nodes */}
              <div className="relative w-full h-24 my-auto">
                {/* Node New York */}
                <div className="absolute left-[20%] top-[40%] group cursor-pointer text-center">
                  <span className="absolute -inset-1.5 bg-sky-500 rounded-full animate-ping opacity-45" />
                  <span className="w-2.5 h-2.5 bg-sky-400 rounded-full block border border-white" />
                  <span className="text-[8px] font-mono text-slate-400 block mt-1 leading-none">NYSE (+1.1%)</span>
                </div>

                {/* Node London */}
                <div className="absolute left-[45%] top-[25%] group cursor-pointer text-center">
                  <span className="absolute -inset-1.5 bg-sky-500 rounded-full animate-ping opacity-45" />
                  <span className="w-2.5 h-2.5 bg-sky-400 rounded-full block border border-white" />
                  <span className="text-[8px] font-mono text-slate-400 block mt-1 leading-none">LSE (+0.6%)</span>
                </div>

                {/* Node Mumbai NSE */}
                <div className="absolute left-[70%] top-[60%] group cursor-pointer text-center">
                  <span className="absolute -inset-2 bg-emerald-500 rounded-full animate-ping opacity-60" />
                  <span className="w-3 h-3 bg-emerald-400 rounded-full block border border-white" />
                  <span className="text-[8px] font-mono text-slate-400 block mt-1 leading-none font-bold">NSE / BSE (+1.6%)</span>
                </div>

                {/* Node Tokyo */}
                <div className="absolute left-[88%] top-[35%] group cursor-pointer text-center">
                  <span className="absolute -inset-1.5 bg-sky-500 rounded-full animate-ping opacity-45" />
                  <span className="w-2.5 h-2.5 bg-sky-400 rounded-full block border border-white" />
                  <span className="text-[8px] font-mono text-slate-400 block mt-1 leading-none">TSE (+1.0%)</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 border-t border-slate-800 pt-1">
                <span className="flex items-center space-x-1.5"><Globe className="w-3.5 h-3.5 text-sky-400 animate-spin" style={{ animationDuration: '6s' }} /><span className="text-slate-400">4 CORE EXCHANGE LINKS ESTABLISHED</span></span>
                <span>LATENCY: 0.12ms (EDGE OVERRIDE)</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. COCKPIT TERMINAL LAYOUT */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT MULTI-PANEL (1/3 Width): STOCK EXPLORER & SENTIMENT */}
        <div className="lg:col-span-4 space-y-6 flex flex-col h-full">
          
          {/* MARKET SENTIMENT BOX */}
          <SentimentAnalysisEngine 
            symbol="MARKET" 
            name="Global Indices" 
            category="Macro Vectors" 
          />

          {/* WATCHLIST WIDGET SECTION */}
          <div className="glass-panel rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
              <span className="text-xs font-mono font-bold text-white tracking-widest uppercase">REAL-TIME SECTOR DESK</span>
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded px-2 py-0.5">
                <Search className="w-3 h-3 text-slate-400 mr-1.5" />
                <input
                  type="text"
                  placeholder="Filter stock..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-[11px] font-sans text-white focus:outline-none w-20"
                />
              </div>
            </div>

            {/* Horizontal Categorization tabs */}
            <div className="flex overflow-x-auto space-x-1.5 pb-2 mb-2 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 text-[10px] uppercase font-mono font-bold rounded-full transition-all whitespace-nowrap border shrink-0 ${
                    activeCategory === cat
                      ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                      : 'bg-transparent border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {cat.replace(' Stocks', '')}
                </button>
              ))}
            </div>

            {/* Micro stock categorized list */}
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {filteredStocks.map((st) => {
                const isFocused = st.symbol === selectedStock.symbol;
                const inWatch = watchlist.includes(st.symbol);
                return (
                  <div
                    key={st.symbol}
                    onClick={() => setSelectedStock({ ...st })}
                    className={`p-2.5 rounded border transition-all cursor-pointer flex items-center justify-between ${
                      isFocused
                        ? 'bg-sky-950/25 border-sky-500/40'
                        : 'bg-slate-950/20 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-0.5 max-w-[140px] truncate">
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(st.symbol);
                          }}
                          className={`text-slate-550 hover:text-amber-400 transition-all ${inWatch ? 'text-amber-400' : ''}`}
                        >
                          <Star className="w-3 h-3 fill-current" />
                        </button>
                        <span className="font-space font-bold text-xs text-white tracking-tight">{st.symbol}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block truncate">{st.name}</span>
                    </div>

                    <div className="flex items-center space-x-3 text-right">
                      <div className="font-mono">
                        <div className="text-xs font-bold text-white leading-tight">₹{st.price?.toLocaleString()}</div>
                        <div className={`text-[10px] ${st.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {st.change >= 0 ? '+' : ''}{st.changePercent.toFixed(1)}%
                        </div>
                      </div>

                      {/* Technical AI Signal pill tag */}
                      <span className={`text-[8px] font-mono font-extrabold px-1.5 py-0.5 rounded leading-none shrink-0 border ${
                        st.aiSignal.includes('BUY') 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/25' 
                          : st.aiSignal.includes('SELL') 
                          ? 'bg-red-950/40 text-red-500 border-red-500/25' 
                          : 'bg-slate-850 text-slate-400 border-slate-800'
                      }`}>
                        {st.aiSignal.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}

              {filteredStocks.length === 0 && (
                <div className="text-center py-6 text-slate-500 text-xs uppercase font-mono border border-dashed border-slate-800 rounded-lg">
                  No aligned equities under watch
                </div>
              )}
            </div>
          </div>

          {/* ACTIVE CASH POSITION PORTFOLIO SIMULATOR */}
          {visibleWidgets.portfolio && (
            <div className="glass-panel rounded-xl p-4 border border-slate-800 flex flex-col justify-between">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
                <div className="flex items-center space-x-2">
                  <BarChart2 className="w-4 h-4 text-sky-400" />
                  <span className="text-xs font-mono font-bold text-white tracking-widest uppercase">PORTFOLIO TRACKER</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">LIVE METRICS</span>
              </div>

              {/* Total calculations */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950/60 p-3 rounded border border-slate-800 mb-3 text-center">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase block">Total Value</span>
                  <span className="text-lg font-mono font-extrabold text-white">₹{portfolioStats.totalValue.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                </div>
                <div className="border-l border-slate-800">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block">Net P/L Pct</span>
                  <span className={`text-lg font-mono font-extrabold flex justify-center items-center ${portfolioStats.profit >= 0 ? 'text-emerald-400 neon-glow-green' : 'text-rose-400 neon-glow-red'}`}>
                    {portfolioStats.profit >= 0 ? '+' : ''}{portfolioStats.pct.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Simulated Hold components list */}
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto mb-2">
                {portfolio.map((p) => {
                  const sD = STOCKS_DATA.find((s) => s.symbol === p.symbol);
                  const sprice = sD ? sD.price : p.currentPrice;
                  const pl = (sprice - p.buyPrice) * p.shares;
                  return (
                    <div key={p.symbol} className="flex justify-between items-center text-[11px] font-mono border-b border-slate-800 py-1">
                      <div>
                        <span className="text-white font-bold">{p.symbol}</span>
                        <span className="text-[9px] text-slate-500 ml-1.5">{p.shares} shares</span>
                      </div>
                      <div className="text-right">
                        <span>₹{(p.shares * sprice).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        <span className={`text-[9px] block ${pl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {pl >= 0 ? '+' : ''}{pl.toFixed(0)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* CENTER DETAIL SECTION (2/3 Width): TECHNICAL CHARTS & FINANCIAL STATEMENTS */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Customizable Stock Technical Chart */}
          <StockChart stock={selectedStock} />


          {/* SIMULATED HEDGE/ORDER EXECUTOR BLOCK */}
          <div className="glass-panel rounded-xl p-4 border border-slate-800 relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-2xl pointer-events-none" />
            
            {purchaseAlert && (
              <div className="absolute inset-x-4 top-2 bg-slate-950 border border-sky-500/50 rounded p-2.5 text-xs text-sky-400 font-mono flex items-center z-20 shadow-xl animate-pulse">
                <span>{purchaseAlert}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-3 gap-3">
              <div>
                <span className="text-xs font-mono font-bold text-white tracking-widest block uppercase">SIMULATED EXECUTION DESK</span>
                <p className="text-[10px] text-slate-500 mt-0.5">Submit immediate equity buy/sell contracts within this active terminal session.</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono text-slate-450">QUANTITY</span>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={buyQuantity}
                  onChange={(e) => setBuyQuantity(Math.max(1, Number(e.target.value)))}
                  className="bg-slate-950 border border-slate-800 font-mono text-xs text-sky-300 rounded px-2 py-1 w-20 text-center focus:outline-none focus:border-sky-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800 text-center md:text-left">
                <span className="text-[10px] font-mono text-slate-500 block uppercase">Estimated Trade Cost</span>
                <span className="text-base font-mono font-bold text-white">₹{(buyQuantity * selectedStock.price).toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
              </div>

              {/* Transaction buttons */}
              <button
                onClick={() => handleSimulateDeal('BUY')}
                className="py-3 bg-emerald-600/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/20 rounded text-xs font-mono font-bold transition-all flex items-center justify-center space-x-1.5"
              >
                <span>EXECUTE DEPOSIT BUY CONTRACT</span>
              </button>
              <button
                onClick={() => handleSimulateDeal('SELL')}
                className="py-3 bg-rose-600/10 text-rose-450 border border-rose-500/30 hover:bg-rose-600/20 rounded text-xs font-mono font-bold transition-all flex items-center justify-center space-x-1.5"
              >
                <span>LIQUIDATE DISMISSAL CONTRACT</span>
              </button>
            </div>
          </div>


          {/* AI REAL-TIME SENTIMENT RADAR CHANNELS */}
          <SentimentAnalysisEngine 
            key={`sentiment-${selectedStock.symbol}`}
            symbol={selectedStock.symbol} 
            name={selectedStock.name} 
            category={selectedStock.category} 
          />

          {/* FUNDAMENTALS & SWOT MODULE (Double check biometrics restriction) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Fundamentals metrics table */}
            <div className="glass-panel rounded-xl p-4 border border-slate-800">
              <span className="text-xs font-mono font-bold text-white tracking-widest block uppercase mb-3 border-b border-slate-800 pb-2">COMPANY RATIOS & OWNERSHIP</span>
              
              <div className="grid grid-cols-2 gap-x-6 gap-y-3.5 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Market Cap:</span>
                  <span className="text-white font-bold">{selectedStock.marketCap}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">P/E Ratio:</span>
                  <span className="text-white font-medium">{selectedStock.peRatio || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Div Yield:</span>
                  <span className="text-white font-medium">{selectedStock.divYield}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Return on Equity:</span>
                  <span className="text-white font-medium">{selectedStock.roe}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Debt/Equity:</span>
                  <span className="text-white font-medium">{selectedStock.debtToEquity}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Revenue Growth:</span>
                  <span className="text-white font-medium">+{selectedStock.revenueGrowth}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Inst. Holdings:</span>
                  <span className="text-white font-semibold">{selectedStock.instHolding}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Foreign Holdings:</span>
                  <span className="text-white font-semibold">{selectedStock.foreignHolding}%</span>
                </div>
              </div>

              {/* Quarterly Financials mini charts visual */}
              <div className="mt-4 pt-3 border-t border-slate-800">
                <span className="text-[10px] font-mono text-slate-550 block uppercase mb-2">Quarterly Profit Trend</span>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {selectedStock.quarterlyResults.map((qr) => (
                    <div key={qr.quarter} className="bg-slate-950/40 p-2 border border-slate-800/60 rounded">
                      <span className="text-[8px] font-mono text-slate-500 block uppercase">{qr.quarter}</span>
                      <span className="text-xs font-mono font-bold text-white uppercase">
                        {qr.profit > 0 ? `₹${qr.profit.toLocaleString()}` : 'N/A'}
                      </span>
                      <span className="text-[8px] text-emerald-400 block font-mono">{qr.revenue > 0 ? `Rev: ₹${(qr.revenue/1000).toFixed(1)}k Cr` : 'N/A'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SWOT ANALYTICS CARD */}
            <div className="glass-panel rounded-xl p-4 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold text-white tracking-widest block uppercase">SWOT ANALYTICAL LOG</span>
                  <span className="text-[9px] font-mono text-slate-500 font-semibold px-2 py-0.5 rounded bg-slate-800">MEMBERS MATRIX</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-[10px] leading-relaxed">
                  <div className="bg-emerald-950/15 border border-emerald-900/30 p-2.5 rounded">
                    <span className="font-mono font-bold text-emerald-400 block mb-1">STRENGTHS</span>
                    <ul className="list-disc pl-3 text-slate-350 space-y-1">
                      {selectedStock.swot.strengths.slice(0, 2).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div className="bg-rose-950/15 border border-rose-900/30 p-2.5 rounded">
                    <span className="font-mono font-bold text-rose-450 block mb-1">WEAKNESSES</span>
                    <ul className="list-disc pl-3 text-slate-350 space-y-1">
                      {selectedStock.swot.weaknesses.slice(0, 2).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div className="bg-cyan-950/15 border border-cyan-900/30 p-2.5 rounded col-span-2">
                    <span className="font-mono font-bold text-cyan-400 block mb-1">STRATEGIC OPPORTUNITIES / THREAT STATUS</span>
                    <p className="text-slate-300 font-sans text-[10px]">
                      {selectedStock.swot.opportunities[0]}. Risk warning: {selectedStock.swot.threats[0]}.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-500 mt-2">
                📂 Review annual reporting disclosures for full legal accountability.
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Option derivatives widget rendering */}
            {visibleWidgets.derivatives && (
              <OptionChain stock={selectedStock} />
            )}

            {/* Economic calendar widget rendering */}
            {visibleWidgets.calendar && (
              <EconomicCalendar />
            )}

          </div>

        </div>

      </main>

      {/* FOOTER INTELLIGENCE BANNER */}
      <footer className="bg-slate-950 p-6 border-t border-slate-800 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
             <span className="text-white font-space font-extrabold tracking-widest text-[10px]">APEX AI INTEL COCKPIT</span>
             <span className="text-emerald-400 font-mono text-[10px]">● NETWORK SYNCHRONISED</span>
          </div>
          <span className="text-[11px] font-mono">Designed for Day-Traders & Institutional Arbitrage. Backtested annual average metrics represent simulated trials.</span>
          <p className="text-[10px]">Copyright © 2026 Apex Global. Disclaimer: Financial indicators constitute algorithmic modeling and do not reflect direct buy recommendations.</p>
        </div>
      </footer>

      {/* FLOAT RIGHT SIDE PANEL: INTUITIVE AI TERMINAL CABINET */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pb-6">
        <div className="border-t border-slate-800 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 flex flex-col justify-between">
            {/* Quick interactive screen rotation sector map visual representing Heatmap rotation indices */}
            <div className="glass-panel p-4 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-mono font-bold text-white tracking-wider block uppercase">DYNAMIC SECTOR ROTATION HEATMAP</span>
                <span className="text-[10px] text-slate-500 font-mono">Sized by Market Cap | Colored by Delta %</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-emerald-950/40 border border-emerald-500/40 p-3 rounded flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Clean Energy</span>
                  <span className="text-sm font-mono font-bold text-emerald-400 mt-1">+7.11%</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">IREDA High Vol</span>
                </div>
                <div className="bg-emerald-950/20 border border-emerald-800/20 p-3 rounded flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">PSU Defence</span>
                  <span className="text-sm font-mono font-bold text-emerald-400 mt-1">+3.57%</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">HAL Momentum</span>
                </div>
                <div className="bg-slate-900/40 border border-slate-800 p-3 rounded flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Private Banking</span>
                  <span className="text-sm font-mono font-bold text-emerald-400 mt-1">+0.86%</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5">HDFC Stronghold</span>
                </div>
                <div className="bg-rose-950/20 border border-rose-900/30 p-3 rounded flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Global EV Autos</span>
                  <span className="text-sm font-mono font-bold text-rose-450 mt-1">-2.93%</span>
                  <span className="text-[9px] text-slate-500 block mt-0.5 font-sans">Tesla Consolidated</span>
                </div>
              </div>
            </div>

            {/* Simulated biometrics clearance dialog rendering on right column or underlay details */}
            {!isBiometricVerified && (
              <div className="mt-6 flex justify-center">
                 <BiometricVerify onVerifySuccess={() => setIsBiometricVerified(true)} />
              </div>
            )}
            
            {isBiometricVerified && (
              <div className="glass-panel p-4 rounded-xl border border-emerald-500/30 text-emerald-400 text-xs font-mono bg-emerald-950/10 mt-6 flex items-center space-x-3">
                <span className="live-pulse w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                <span>MULTISIG SECURITY ACTIVE: Biometric signature approved for direct trading executions. Session active.</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 h-full">
            <AiCabinet stocks={STOCKS_DATA} onSelectStock={(s) => setSelectedStock({ ...s })} />
          </div>
        </div>
      </div>

    </div>
  );
}
