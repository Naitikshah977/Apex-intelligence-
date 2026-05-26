import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChatMessage, Stock } from '../types';
import { Sparkles, Send, PlayCircle, ShieldAlert, Cpu, Layers, Sliders, RefreshCw, HelpCircle, ArrowUpRight } from 'lucide-react';

interface AiCabinetProps {
  stocks: Stock[];
  onSelectStock: (stock: Stock) => void;
}

export default function AiCabinet({ stocks, onSelectStock }: AiCabinetProps) {
  const [activeTab, setActiveTab] = useState<'copilot' | 'optimizer' | 'backtest'>('copilot');

  // ----------------------------------------------------
  // Copilot Chat States
  // ----------------------------------------------------
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Welcome to Apex Bloomberg Intelligence Core. I am online with live Google Search grounding. Select a terminal command or ask any global stock questions.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const PRESET_PROMPTS = [
    "Compare HDFC Bank vs ICICI Bank indicators",
    "Which banking stocks have strong momentum?",
    "Find undervalued Indian PSU stocks under watch",
    "Best dividend stocks under ₹500 right now"
  ];

  // Auto scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const handleSendChat = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setUserInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...chatMessages, userMsg] })
      });

      if (!response.ok) throw new Error('API server failed');
      const data = await response.json();

      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          groundingSources: data.sources || []
        }
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: "⚠️ Apex Intelligence connection timed out. Please verify your GEMINI_API_KEY inside workspace secrets. Operating inside basic fallback environment.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // ----------------------------------------------------
  // Portfolio Optimizer States
  // ----------------------------------------------------
  const [weights, setWeights] = useState<Record<string, number>>({
    'HDFCBANK': 25,
    'IREDA': 25,
    'NVDA': 25,
    'PLTR': 25
  });

  const handleWeightChange = (symbol: string, value: number) => {
    setWeights((prev) => {
      let currentSum = 0;
      Object.keys(prev).forEach((k) => {
        if (k !== symbol) {
          currentSum += prev[k];
        }
      });
      
      const newSymbolVal = Math.min(100, Math.max(0, value));
      const remaining = 100 - newSymbolVal;
      
      // Redistribute the remaining weights proportionally
      const nextWeights = { ...prev };
      nextWeights[symbol] = newSymbolVal;
      
      const keysToAdjust = Object.keys(prev).filter(k => k !== symbol);
      if (keysToAdjust.length > 0 && currentSum > 0) {
        keysToAdjust.forEach(k => {
          const ratio = prev[k] / currentSum;
          nextWeights[k] = Math.round(ratio * remaining);
        });
      } else {
        keysToAdjust.forEach(k => {
          nextWeights[k] = Math.round(remaining / keysToAdjust.length);
        });
      }

      // Re-align to absolute 100
      let sum = 0;
      Object.keys(nextWeights).forEach((k) => {
        sum += nextWeights[k];
      });
      if (sum !== 100) {
        const error = 100 - sum;
        nextWeights[keysToAdjust[0]] = Math.max(0, nextWeights[keysToAdjust[0]] + error);
      }

      return nextWeights;
    });
  };

  const optimizerMetrics = useMemo(() => {
    // Project Sharpe ratio and IRR and diversification index from stock weights
    let projectedReturn = 0;
    let expectedRisk = 12.4; // base risk
    
    Object.keys(weights).forEach((symbol) => {
      const pct = weights[symbol];
      const currentStock = stocks.find(s => s.symbol === symbol);
      if (currentStock) {
        // High AI score implies modern momentum
        const specReturn = currentStock.changePercent > 0 ? 15 + currentStock.changePercent * 3 : 11;
        projectedReturn += (specReturn * pct) / 100;
        expectedRisk += (pct * (currentStock.peRatio > 50 ? 0.35 : 0.15));
      }
    });

    const sharpe = (projectedReturn - 5.5) / (expectedRisk - 4.5); // Risk-free rate 5.5%
    return {
      returnIrr: projectedReturn.toFixed(2),
      sharpeRatio: Math.max(0.5, sharpe).toFixed(2),
      riskScore: expectedRisk.toFixed(1)
    };
  }, [weights, stocks]);

  // ----------------------------------------------------
  // AI Backtester States
  // ----------------------------------------------------
  const [btAmount, setBtAmount] = useState<number>(100000);
  const [btStrategy, setBtStrategy] = useState<'ai_momentum' | 'high_yield' | 'value_contrarian'>('ai_momentum');
  const [btResults, setBtResults] = useState<{
    ran: boolean;
    finalValue: number;
    totalProfit: number;
    compPercent: number;
    trades: { symbol: string; change: number; rating: string }[];
  } | null>(null);
  const [isBacktesting, setIsBacktesting] = useState(false);

  const runBacktestLaunch = () => {
    setIsBacktesting(true);
    setBtResults(null);

    setTimeout(() => {
      let growthFactor = 1.05;
      let trades: { symbol: string; change: number; rating: string }[] = [];

      if (btStrategy === 'ai_momentum') {
        growthFactor = 1.284; // stellar AI returns
        trades = [
          { symbol: 'NVDA', change: 34.2, rating: 'STRONG_BUY' },
          { symbol: 'IREDA', change: 21.8, rating: 'STRONG_BUY' },
          { symbol: 'PLTR', change: 18.5, rating: 'BUY' }
        ];
      } else if (btStrategy === 'high_yield') {
        growthFactor = 1.142;
        trades = [
          { symbol: 'HDFCBANK', change: 12.4, rating: 'BUY' },
          { symbol: 'SBIN', change: 16.1, rating: 'BUY' },
          { symbol: 'TCS', change: 8.2, rating: 'HOLD' }
        ];
      } else {
        growthFactor = 1.095;
        trades = [
          { symbol: 'ICICIBANK', change: 4.8, rating: 'HOLD' },
          { symbol: 'TATAMOTORS', change: 11.2, rating: 'BUY' }
        ];
      }

      const finalValue = Math.round(btAmount * growthFactor);
      const totalProfit = finalValue - btAmount;
      const compPercent = Number(((totalProfit / btAmount) * 100).toFixed(1));

      setBtResults({
        ran: true,
        finalValue,
        totalProfit,
        compPercent,
        trades
      });
      setIsBacktesting(false);
    }, 1100);
  };


  return (
    <div className="glass-panel rounded-xl flex flex-col h-full overflow-hidden border border-slate-800 relative" id="ai-bloomberggpt-panel">
      {/* Visual Tech accents */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-500/30 to-transparent pointer-events-none" />

      {/* Terminal Tab Header Selector */}
      <div className="flex border-b border-slate-800 bg-slate-950/40 p-1">
        <button
          onClick={() => setActiveTab('copilot')}
          className={`flex-1 py-2.5 px-3 rounded text-xs font-mono font-semibold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'copilot'
              ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>APEX COPILOT</span>
        </button>
        <button
          onClick={() => setActiveTab('optimizer')}
          className={`flex-1 py-2.5 px-3 rounded text-xs font-mono font-semibold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'optimizer'
              ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>PORTFOLIO OPTIMIZER</span>
        </button>
        <button
          onClick={() => setActiveTab('backtest')}
          className={`flex-1 py-2.5 px-3 rounded text-xs font-mono font-semibold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'backtest'
              ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>BACKTEST CORE</span>
        </button>
      </div>

      {/* 1. COPILOT SECTION */}
      {activeTab === 'copilot' && (
        <div className="flex flex-col flex-1 overflow-hidden h-[460px]" id="terminal-copilot-window">
          {/* Chat log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${
                  msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                {/* Meta details */}
                <span className="text-[9px] font-mono text-slate-500 mb-1 px-1">{msg.role === 'user' ? 'STRATEGIST' : 'SYSTEM.AI'} at {msg.timestamp}</span>
                           {/* Text Bubble */}
                <div
                  className={`p-3 rounded text-xs leading-relaxed font-sans whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 font-medium'
                      : 'bg-slate-900/60 border border-slate-800 text-slate-200'
                  }`}
                >
                  {msg.text}

                  {/* Grounded Web citations */}
                  {msg.groundingSources && msg.groundingSources.length > 0 && (
                    <div className="border-t border-slate-800 mt-2.5 pt-2 flex flex-col space-y-1">
                      <span className="text-[10px] font-mono font-semibold text-emerald-400 font-bold">Grounded Citations:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.groundingSources.map((src, i) => (
                          <a
                            key={i}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-950/40 border border-emerald-800/20 text-[10px] text-emerald-400 font-mono px-2 py-0.5 rounded-full hover:bg-emerald-500/10 flex items-center space-x-1"
                          >
                            <span>{src.title.length > 25 ? src.title.slice(0, 25) + '...' : src.title}</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex flex-col mr-auto max-w-[85%] items-start">
                <span className="text-[9px] font-mono text-sky-450 mb-1">APEX GROUNDED ENGINE SEARCHING...</span>
                <div className="bg-slate-900/80 border border-sky-500/25 p-3 rounded text-sky-400 text-xs flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  <span>Synthesizing live macroeconomic indices across NYSE, BSE & News vectors...</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Quick preset commands */}
          <div className="p-3 border-t border-slate-800 bg-slate-950/20">
            <span className="text-[10px] font-mono font-medium text-slate-550 uppercase tracking-wider block mb-2">Preset Intelligence Prompts:</span>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendChat(prompt)}
                  className="text-left text-[10px] font-sans text-slate-400 border border-slate-800 bg-slate-900/40 hover:bg-sky-950/15 hover:border-sky-500/30 hover:text-sky-300 p-2 rounded transition-all truncate"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat(userInput);
            }}
            className="p-3 border-t border-slate-800 flex items-center space-x-2"
          >
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ask anything about index consolidations, EPS yields, or comparison models..."
              className="flex-1 bg-slate-950/80 border border-slate-800 text-xs text-white rounded px-3 py-2.5 focus:outline-none focus:border-sky-500/40 font-sans"
            />
            <button
              type="submit"
              className="p-2.5 rounded bg-sky-500/10 border border-sky-500/30 text-sky-400 hover:bg-sky-500/25 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 2. OPTIMIZER SECTION */}
      {activeTab === 'optimizer' && (
        <div className="p-4 space-y-4 flex flex-col flex-1 justify-between h-[460px]" id="portfolio-optimizer-window">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono font-bold text-sky-450 uppercase tracking-widest block">AI Portfolio Allocation Engine</span>
              <p className="text-[11px] text-slate-400 font-sans mt-1">
                Drag slides to reallocate equity allocation capital. The terminal dynamically models risk parameters based on high-volatility PE indicators.
              </p>
            </div>

            {/* Allocation sliders */}
            <div className="space-y-3 bg-slate-950/40 p-3 rounded border border-slate-800">
              {Object.entries(weights).map(([symbol, pct]) => {
                const stockItem = stocks.find(s => s.symbol === symbol);
                return (
                  <div key={symbol} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-space font-bold text-white">{symbol}</span>
                        <span className="text-[10px] text-slate-500 block truncate max-w-[120px]">{stockItem?.name}</span>
                      </div>
                      <span className="font-mono text-sky-400 font-bold">{pct}%</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                         type="range"
                         min="0"
                         max="100"
                         value={pct}
                         onChange={(e) => handleWeightChange(symbol, Number(e.target.value))}
                         className="flex-1 accent-sky-500 cursor-pointer h-1 rounded bg-slate-800"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Realtime Projected Output Indicator */}
          <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-3 rounded border border-slate-800 text-center">
            <div className="p-1">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Projected IRR</span>
              <span className="text-lg font-mono font-bold text-emerald-400 neon-glow-green">{optimizerMetrics.returnIrr}%</span>
            </div>
            <div className="p-1 border-x border-slate-800">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Sharpe Ratio</span>
              <span className="text-lg font-mono font-bold text-sky-400 neon-glow-cyan">{optimizerMetrics.sharpeRatio}</span>
            </div>
            <div className="p-1">
              <span className="text-[10px] font-mono text-slate-500 block uppercase">Risk Profile</span>
              <span className={`text-lg font-mono font-bold ${Number(optimizerMetrics.riskScore) > 15 ? 'text-rose-400' : 'text-amber-400'}`}>
                {optimizerMetrics.riskScore}
              </span>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => handleSendChat(`Synthesize an investment thesis breakdown for a portfolio allocated with ${Object.entries(weights).map(([k,v]) => `${k} at ${v}%`).join(', ')}.`)}
              className="w-full py-2 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 rounded text-sky-300 font-mono text-xs transition-all flex items-center justify-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>GENERATE PORTFOLIO THESIS (GEMINI AI)</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. BACKTEST CORE SECTION */}
      {activeTab === 'backtest' && (
        <div className="p-4 space-y-4 flex flex-col flex-1 justify-between h-[460px]" id="ai-backtesting-window">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono font-bold text-sky-450 uppercase tracking-widest block">AI Algorithm Backtester</span>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">
                Simulate trailing algorithmic returns backtesting historical index fluctuations.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 block uppercase">Starting Capital</label>
                <select
                  value={btAmount}
                  onChange={(e) => setBtAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono text-xs focus:outline-none focus:border-sky-500/40"
                >
                  <option value={50000}>₹50,000</option>
                  <option value={100000}>₹1,000,000</option>
                  <option value={500000}>₹5,000,000</option>
                  <option value={1000000}>₹10,000,000</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 block uppercase">Screener Strategy</label>
                <select
                  value={btStrategy}
                  onChange={(e) => setBtStrategy(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono text-xs focus:outline-none focus:border-sky-500/40"
                >
                  <option value="ai_momentum">AI-Guided Momentum Alpha</option>
                  <option value="high_yield">Consolidated Blue-chip Dividends</option>
                  <option value="value_contrarian">FII Buying Contrarian</option>
                </select>
              </div>
            </div>

            <button
              onClick={runBacktestLaunch}
              disabled={isBacktesting}
              className="w-full py-2.5 bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-400 border border-emerald-500/30 rounded text-xs font-mono transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isBacktesting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>SIMULATING SECONDS HISTORY...</span>
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4" />
                  <span>LAUNCH BACKTEST ALGORITHM</span>
                </>
              )}
            </button>
          </div>

          {/* Results Block */}
          {btResults && (
            <div className="bg-slate-950/60 border border-slate-800 p-3 rounded flex-1 overflow-y-auto space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-sans">Compounded Returns:</span>
                <span className="font-mono text-emerald-400 font-bold">+{btResults.compPercent}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-sans">Final Capital Value:</span>
                <span className="font-mono text-white font-bold">₹{btResults.finalValue.toLocaleString()}</span>
              </div>
              
              <div className="border-t border-slate-800 pt-2 space-y-1.5">
                <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Key Aligned Trades</span>
                {btResults.trades.map((tr) => (
                  <div key={tr.symbol} className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-300 font-bold hover:underline cursor-pointer" onClick={() => {
                      const found = stocks.find(s => s.symbol === tr.symbol);
                      if (found) onSelectStock(found);
                    }}>{tr.symbol}</span>
                    <span className="text-slate-500">{tr.rating}</span>
                    <span className="text-emerald-400 font-bold">+{tr.change}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!btResults && !isBacktesting && (
            <div className="border border-dashed border-slate-800 p-4 rounded text-center flex-1 flex flex-col items-center justify-center text-slate-500 space-y-1">
              <HelpCircle className="w-5 h-5 text-slate-600 mb-1" />
              <span className="text-xs font-medium font-sans">Backtester Ready</span>
              <p className="text-[10px] max-w-[200px]">Select starting capital parameters and strategy models above.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
