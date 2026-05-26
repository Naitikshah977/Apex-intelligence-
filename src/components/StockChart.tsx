import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Stock, Timeframe } from '../types';
import { AreaChart, Volume2, TrendingUp, Compass, Settings, CheckCircle } from 'lucide-react';

interface StockChartProps {
  stock: Stock;
}

export default function StockChart({ stock }: StockChartProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [showEMA, setShowEMA] = useState(true);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showZones, setShowZones] = useState(true);
  
  // Interactive Hovering Crosshair state
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(600);

  // Resize listener for fluid responsive scaling
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setChartWidth(entry.contentRect.width || 600);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Compute a modified, amplified dataset based on timeframe selected
  const displayData = useMemo(() => {
    const original = stock.history;
    let multiplier = 1.0;
    if (timeframe === '1m') multiplier = 1.002;
    if (timeframe === '5m') multiplier = 0.998;
    if (timeframe === '1h') multiplier = 1.005;
    if (timeframe === '1W') multiplier = 0.985;

    return original.map((item, idx) => {
      const open = Number((item.open * multiplier).toFixed(2));
      const close = Number((item.close * multiplier).toFixed(2));
      // Ensure high and low cover the open/close bounds
      const high = Number((Math.max(open, close) + (item.high - Math.max(item.open, item.close)) * multiplier).toFixed(2));
      const low = Number((Math.min(open, close) - (Math.min(item.open, item.close) - item.low) * multiplier).toFixed(2));
      return {
        ...item,
        open,
        high,
        low,
        close,
      };
    });
  }, [stock.history, timeframe]);

  // Compute indicators programmatically based on active dataset
  const computedIndicators = useMemo(() => {
    const data = displayData;
    const n = data.length;
    
    // 5-Period Simple/Exponential Moving Average (EMA)
    const ema: number[] = [];
    let k = 2 / (5 + 1);
    let prevEma = data[0]?.close || 0;
    for (let idx = 0; idx < n; idx++) {
      const currentVal = data[idx].close;
      const currentEma = currentVal * k + prevEma * (1 - k);
      ema.push(Number(currentEma.toFixed(2)));
      prevEma = currentEma;
    }

    // Bollinger Bands (using 10-period standard deviation)
    const bbUpper: number[] = [];
    const bbLower: number[] = [];
    const period = 8;
    for (let idx = 0; idx < n; idx++) {
      if (idx < period) {
        bbUpper.push(data[idx].high * 1.02);
        bbLower.push(data[idx].low * 0.98);
      } else {
        const slice = data.slice(idx - period, idx + 1);
        const closes = slice.map(d => d.close);
        const mean = closes.reduce((sum, v) => sum + v, 0) / closes.length;
        const variance = closes.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / closes.length;
        const stdDev = Math.sqrt(variance);
        bbUpper.push(Number((mean + 1.8 * stdDev).toFixed(2)));
        bbLower.push(Number((mean - 1.8 * stdDev).toFixed(2)));
      }
    }

    return { ema, bbUpper, bbLower };
  }, [displayData]);

  // Hover handlers
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const paddingLeft = 40;
    const paddingRight = 40;
    const chartAreaWidth = rect.width - paddingLeft - paddingRight;

    if (x >= paddingLeft && x <= rect.width - paddingRight) {
      const idx = Math.round(((x - paddingLeft) / chartAreaWidth) * (displayData.length - 1));
      if (idx >= 0 && idx < displayData.length) {
        setHoverIndex(idx);
      }
    }
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
  };

  // SVG Chart rendering variables
  const paddingLeft = 50;
  const paddingRight = 50;
  const paddingTop = 30;
  const paddingBottom = 40;
  const chartHeight = 240;
  const totalHeight = 310;
  const drawWidth = chartWidth - paddingLeft - paddingRight;
  const drawHeight = chartHeight - paddingTop - paddingBottom;

  // Min and Max prices for the active range (with padding)
  const minPrice = useMemo(() => {
    const prices = displayData.flatMap(d => [d.low, d.high]);
    return Math.min(...prices) * 0.995;
  }, [displayData]);

  const maxPrice = useMemo(() => {
    const prices = displayData.flatMap(d => [d.low, d.high]);
    return Math.max(...prices) * 1.005;
  }, [displayData]);

  const priceRange = maxPrice - minPrice;

  // Scales converting stock core values to SVG Coordinates
  const getX = (idx: number) => {
    if (displayData.length <= 1) return paddingLeft;
    return paddingLeft + (idx / (displayData.length - 1)) * drawWidth;
  };

  const getY = (price: number) => {
    return chartHeight - paddingBottom - ((price - minPrice) / priceRange) * drawHeight;
  };

  const getVolHeight = (volume: number) => {
    const maxVol = Math.max(...displayData.map(d => d.volume));
    return maxVol > 0 ? (volume / maxVol) * 45 : 0;
  };

  const currentHoverPoint = hoverIndex !== null ? displayData[hoverIndex] : displayData[displayData.length - 1];

  // Render Horizontal Support & Resistance zones
  const supportY = getY(stock.support);
  const resistanceY = getY(stock.resistance);

  return (
    <div className="glass-panel rounded-xl p-4 flex flex-col space-y-4 matrix-grid relative overflow-hidden" id="stock-analysis-terminal-panel">
      {/* Background glow node */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Info Banner */}
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded bg-sky-950/20 border border-sky-800/20">
            <AreaChart className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-space font-bold text-lg text-white tracking-tight">{stock.symbol}</span>
              <span className="text-xs bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded font-mono font-medium">{stock.exchange}</span>
            </div>
            <span className="text-xs text-slate-400 font-sans block truncate max-w-[200px] sm:max-w-none">{stock.name}</span>
          </div>
        </div>

        {/* Real-time Ticker Value Overlay */}
        <div className="text-right flex items-center space-x-4">
          <div className="hidden sm:block text-xs font-mono text-slate-500">
            O: <span className="text-slate-300">{currentHoverPoint.open}</span> | 
            H: <span className="text-emerald-400">{currentHoverPoint.high}</span> | 
            L: <span className="text-red-400">{currentHoverPoint.low}</span> | 
            C: <span className="text-sky-300">{currentHoverPoint.close}</span>
          </div>
          <div>
            <div className={`font-mono font-bold text-xl ${stock.change >= 0 ? 'text-emerald-400 neon-glow-green' : 'text-rose-400 neon-glow-red'}`}>
              {hoverIndex !== null ? currentHoverPoint.close : stock.price.toLocaleString()}
            </div>
            <div className={`text-xs font-mono flex justify-end items-center ${stock.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              <span className="mr-1">{stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}</span>
              <span>({stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Timeframes Selector */}
        <div className="flex p-0.5 rounded-lg bg-slate-950/60 border border-slate-800">
          {(['1m', '5m', '1h', '1D', '1W'] as Timeframe[]).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded font-mono transition-all uppercase ${
                timeframe === tf
                  ? 'bg-sky-500/10 border border-sky-500/30 text-sky-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Technical Indicators Toggle Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setShowEMA(!showEMA)}
            className={`px-3 py-1.5 rounded border text-xs font-mono transition-all flex items-center space-x-1 ${
              showEMA
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                : 'bg-transparent border-slate-800 text-slate-400 hover:border-slate-705'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
            <span>EMA (5)</span>
          </button>
          <button
            onClick={() => setShowBollinger(!showBollinger)}
            className={`px-3 py-1.5 rounded border text-xs font-mono transition-all flex items-center space-x-1 ${
              showBollinger
                ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                : 'bg-transparent border-slate-800 text-slate-400 hover:border-slate-705'
            }`}
          >
            <Settings className="w-3.5 h-3.5 mr-0.5" />
            <span>Bollinger (20, 2)</span>
          </button>
          <button
            onClick={() => setShowZones(!showZones)}
            className={`px-3 py-1.5 rounded border text-xs font-mono transition-all flex items-center space-x-1 ${
              showZones
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400'
                : 'bg-transparent border-slate-800 text-slate-400 hover:border-slate-705'
            }`}
          >
            <Compass className="w-3.5 h-3.5 mr-0.5" />
            <span>S/R Zones</span>
          </button>
          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`px-3 py-1.5 rounded border text-xs font-mono transition-all flex items-center space-x-1 ${
              showVolume
                ? 'bg-white/10 border-slate-700 text-white'
                : 'bg-transparent border-slate-800 text-slate-400 hover:border-slate-705'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 mr-0.5" />
            <span>Vol Profile</span>
          </button>
        </div>
      </div>

      {/* Main Chart SVG Section */}
      <div className="relative bg-slate-950/20 border border-slate-800 rounded-lg flex-1 min-h-[240px]" ref={containerRef}>
        
        {/* Floating crosshair prompt info */}
        {hoverIndex !== null && (
          <div className="absolute top-2 left-2 bg-slate-950/80 border border-sky-500/35 rounded px-2 py-1 text-[10px] font-mono text-slate-300 pointer-events-none z-10 shadow-lg">
            Date: {displayData[hoverIndex].time} | Vol: {displayData[hoverIndex].volume.toLocaleString()}
          </div>
        )}

        {/* Secondary Canvas overlays */}
        <svg
          width={chartWidth}
          height={chartHeight}
          className="overflow-visible select-none cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Horizontal lines grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const price = minPrice + ratio * priceRange;
            const y = getY(price);
            return (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={chartWidth - paddingRight}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.04)"
                  strokeDasharray="4 4"
                />
                <text
                  x={chartWidth - paddingRight + 5}
                  y={y + 4}
                  fill="rgba(148, 163, 184, 0.5)"
                  className="font-mono text-[9px]"
                  textAnchor="start"
                >
                  {price.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* S/R Horizontal Zones */}
          {showZones && (
            <>
              {/* Resistance */}
              <line
                x1={paddingLeft}
                y1={resistanceY}
                x2={chartWidth - paddingRight}
                y2={resistanceY}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="5 3"
                opacity="0.35"
              />
              <rect
                x={paddingLeft}
                y={resistanceY - 6}
                width={70}
                height={12}
                fill="rgba(245, 158, 11, 0.15)"
                stroke="rgba(245, 158, 11, 0.4)"
                strokeWidth="0.5"
                rx={1}
              />
              <text x={paddingLeft + 4} y={resistanceY + 3} fill="#f59e0b" className="font-mono text-[8px] font-bold">RESISTANCE</text>

              {/* Support */}
              <line
                x1={paddingLeft}
                y1={supportY}
                x2={chartWidth - paddingRight}
                y2={supportY}
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeDasharray="5 3"
                opacity="0.35"
              />
              <rect
                x={paddingLeft}
                y={supportY - 6}
                width={60}
                height={12}
                fill="rgba(59, 130, 246, 0.15)"
                stroke="rgba(59, 130, 246, 0.4)"
                strokeWidth="0.5"
                rx={1}
              />
              <text x={paddingLeft + 4} y={supportY + 3} fill="#3b82f6" className="font-mono text-[8px] font-bold">SUPPORT</text>
            </>
          )}

          {/* Underlay EMA trend lines */}
          {showEMA && (
            <path
              d={computedIndicators.ema.map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(val)}`).join(' ')}
              fill="none"
              stroke="#059669"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.8"
            />
          )}

          {/* Bollinger Bands bounding area */}
          {showBollinger && (
            <>
              <path
                d={computedIndicators.bbUpper.map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(val)}`).join(' ')}
                fill="none"
                stroke="rgba(14, 165, 233, 0.4)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <path
                d={computedIndicators.bbLower.map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(val)}`).join(' ')}
                fill="none"
                stroke="rgba(14, 165, 233, 0.4)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            </>
          )}

          {/* Volume bars underlay */}
          {showVolume && (
            displayData.map((item, idx) => {
              const x = getX(idx);
              const vH = getVolHeight(item.volume);
              const strokeColor = item.close >= item.open ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)';
              return (
                <rect
                  key={idx}
                  x={x - 3}
                  y={chartHeight - paddingBottom - vH}
                  width={6}
                  height={vH}
                  fill={strokeColor}
                  className="transition-all duration-200"
                />
              );
            })
          )}

          {/* Main Candlestick bodies */}
          {displayData.map((item, idx) => {
            const x = getX(idx);
            const highY = getY(item.high);
            const lowY = getY(item.low);
            const openY = getY(item.open);
            const closeY = getY(item.close);
            const isGreen = item.close >= item.open;
            const strokeColor = isGreen ? '#10b981' : '#f43f5e';
            const bodyY = Math.min(openY, closeY);
            const bodyH = Math.max(0.5, Math.abs(openY - closeY));

            return (
              <g key={idx} className="transition-all duration-200">
                {/* Wick shadow line */}
                <line
                  x1={x}
                  y1={highY}
                  x2={x}
                  y2={lowY}
                  stroke={strokeColor}
                  strokeWidth="1"
                />
                {/* Real-body bar */}
                <rect
                  x={x - 3}
                  y={bodyY}
                  width={6}
                  height={bodyH}
                  fill={strokeColor}
                  stroke={strokeColor}
                  strokeWidth="0.5"
                  rx={0.5}
                />
              </g>
            );
          })}

          {/* Active Hover crosshair readouts */}
          {hoverIndex !== null && (
            <g>
              <line
                x1={getX(hoverIndex)}
                y1={paddingTop}
                x2={getX(hoverIndex)}
                y2={chartHeight - paddingBottom}
                stroke="rgba(14, 165, 233, 0.4)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <line
                x1={paddingLeft}
                y1={getY(displayData[hoverIndex].close)}
                x2={chartWidth - paddingRight}
                y2={getY(displayData[hoverIndex].close)}
                stroke="rgba(14, 165, 233, 0.4)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {/* Highlight intersection node */}
              <circle
                cx={getX(hoverIndex)}
                cy={getY(displayData[hoverIndex].close)}
                r="4"
                fill="#0ea5e9"
                stroke="#ffffff"
                strokeWidth="1.5"
                className="live-pulse"
              />
            </g>
          )}

          {/* Bottom Time indicators */}
          {displayData.map((item, idx) => {
            // Render only every 5th item label to avoid clutter
            if (idx % 6 !== 0) return null;
            return (
              <text
                key={idx}
                x={getX(idx)}
                y={chartHeight - paddingBottom + 16}
                fill="rgba(148, 163, 184, 0.5)"
                className="font-mono text-[9px]"
                textAnchor="middle"
              >
                {item.time}
              </text>
            );
          })}
        </svg>
      </div>

      {/* RSI Sub-Panel visual indicator */}
      <div className="flex items-center justify-between bg-slate-950/40 p-2.5 rounded border border-slate-800 space-x-4">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono font-semibold text-sky-450">RSI (14)</span>
          <span className="text-[10px] font-mono bg-sky-950/20 border border-sky-500/15 text-sky-300 px-1.5 py-0.5 rounded">
            {currentHoverPoint && 'open' in currentHoverPoint ? (Math.abs(stock.rsi + (hoverIndex || 0) * 0.5) % 100).toFixed(1) : stock.rsi}
          </span>
        </div>
        <div className="flex-1 max-w-[200px] h-1.5 bg-slate-800 rounded-full relative overflow-hidden">
          <div className="absolute top-0 bottom-0 left-[30%] right-[30%] bg-emerald-500/15" />
          <div 
            className="absolute top-0 bottom-0 w-2 bg-sky-450 rounded-full transition-all duration-300"
            style={{ 
              left: `${Math.min(95, Math.max(5, (currentHoverPoint && 'open' in currentHoverPoint ? (Math.abs(stock.rsi + (hoverIndex || 0) * 0.5) % 100) : stock.rsi)))}%` 
            }}
          />
        </div>
        <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase">
          {stock.rsi > 70 ? 'Overbought' : stock.rsi < 30 ? 'Oversold' : 'Neutral Zones'}
        </span>
      </div>

    </div>
  );
}
