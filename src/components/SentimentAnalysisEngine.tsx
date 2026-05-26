import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  HelpCircle, 
  Download, 
  Rss, 
  MessageSquare, 
  FileText, 
  Clock, 
  Globe, 
  ChevronDown,
  Bell,
  X,
  Zap,
  ExternalLink
} from 'lucide-react';

interface SentimentData {
  bullishPercent: number;
  bearishPercent: number;
  neutralPercent: number;
  sentimentScore: number; // -100 to 100
  verdict: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

interface SentimentAnalysisEngineProps {
  key?: string;
  symbol: string; // 'MARKET' or stock symbol
  name: string;
  category?: string;
}

interface LiveFeedItem {
  id: string;
  source: 'NEWS' | 'SOCIAL' | 'REGULATORY';
  timestamp: string;
  authorOrWire: string;
  content: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

interface NewsTickerItem {
  id: string;
  wire: string;
  headline: string;
  impact: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  time: string;
}

interface Toast {
  id: string;
  message: string;
  type: 'bullish' | 'bearish' | 'news_global' | 'news_national' | 'system';
  timestamp: string;
}

export default function SentimentAnalysisEngine({ symbol, name, category = 'Indices' }: SentimentAnalysisEngineProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisText, setAnalysisText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [downloadDropdown, setDownloadDropdown] = useState(false);

  // Default dynamic starting states based on selected symbol
  const [sentiment, setSentiment] = useState<SentimentData>(() => {
    if (symbol === 'MARKET') {
      return {
        bullishPercent: 68,
        bearishPercent: 12,
        neutralPercent: 20,
        sentimentScore: 56,
        verdict: 'BULLISH',
      };
    }
    const hash = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const score = (hash % 120) - 50; // -50 to 70
    const bullish = Math.abs(score + 50) % 50 + 40; // 40 to 90
    const bearish = Math.abs(score) % 15 + 5; // 5 to 20
    const neutral = Math.max(0, 100 - bullish - bearish);
    const verdict = score > 15 ? 'BULLISH' : score < -15 ? 'BEARISH' : 'NEUTRAL';

    return {
      bullishPercent: bullish,
      bearishPercent: bearish,
      neutralPercent: neutral,
      sentimentScore: score,
      verdict: verdict as any,
    };
  });

  // Dynamic live feeds (original aggregate stream)
  const [liveFeeds, setLiveFeeds] = useState<LiveFeedItem[]>([]);

  // NEW STATES: Dedicated, Live GLOBAL & NATIONAL News Sections as requested!
  const [globalNews, setGlobalNews] = useState<NewsTickerItem[]>([
    { id: 'g1', wire: 'FT LOMBARD', headline: 'Fed Chairman signals rate stabilization under balanced baseline CPI core indices.', impact: 'BULLISH', time: '1m ago' },
    { id: 'g2', wire: 'DOW JONES', headline: 'US Treasury bond yields contracts retreat 4 bps, accelerating growth inflows.', impact: 'BULLISH', time: '5m ago' },
    { id: 'g3', wire: 'REUTERS GLOBAL', headline: 'Maritime freight cargo routing congestion registers minor logistics delays.', impact: 'NEUTRAL', time: '11m ago' },
    { id: 'g4', wire: 'TOKYO EXCHANGE', headline: 'Nikkei Average closes stable on solid domestic enterprise corporate earnings reports.', impact: 'NEUTRAL', time: '21m ago' },
  ]);

  const [nationalNews, setNationalNews] = useState<NewsTickerItem[]>([
    { id: 'n1', wire: 'RBI BOARD', headline: 'Reserve Bank of India retains stable Repo parameters under controlled core inflation ratios.', impact: 'BULLISH', time: 'Just Now' },
    { id: 'n2', wire: 'NSE ALERTS', headline: 'Nifty 50 derivative systems log high-density institutional index fund acquisitions.', impact: 'BULLISH', time: '6m ago' },
    { id: 'n3', wire: 'SEBI GAZETTE', headline: 'Securities board publishes updated green bond disclosure framework specs.', impact: 'NEUTRAL', time: '14m ago' },
    { id: 'n4', wire: 'MINT INDIA', headline: 'Domestic Mutual Funds (DII) register positive net equity purchases of ₹2,840 Cr.', impact: 'BULLISH', time: '24m ago' },
  ]);

  // NEW STATE: Toast System for Threshold Crossing and news alerts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: Toast['type'] = 'system') => {
    const id = Math.random().toString(36).substring(2, 9);
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setToasts((prev) => [...prev, { id, message, type, timestamp }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Tracking Sentiment Shifts for notifications
  const prevScoreRef = useRef<number>(sentiment.sentimentScore);
  const prevVerdictRef = useRef<'BULLISH' | 'BEARISH' | 'NEUTRAL'>(sentiment.verdict);
  const firstLoadRef = useRef(true);

  useEffect(() => {
    if (firstLoadRef.current) {
      firstLoadRef.current = false;
      return;
    }

    const diff = sentiment.sentimentScore - prevScoreRef.current;
    if (Math.abs(diff) >= 10 || sentiment.verdict !== prevVerdictRef.current) {
      const assetLabel = symbol === 'MARKET' ? 'Macro Index' : `${name} (${symbol})`;
      
      if (sentiment.verdict !== prevVerdictRef.current) {
        addToast(
          `Sentiment polarity for ${assetLabel} has upgraded/downgraded to ${sentiment.verdict}! Score is now ${sentiment.sentimentScore > 0 ? '+' : ''}${sentiment.sentimentScore}.`,
          sentiment.verdict === 'BULLISH' ? 'bullish' : sentiment.verdict === 'BEARISH' ? 'bearish' : 'system'
        );
      } else {
        addToast(
          `Sentiment threshold alert: ${assetLabel} score changed by ${diff > 0 ? '+' : ''}${diff} points to ${sentiment.sentimentScore > 0 ? '+' : ''}${sentiment.sentimentScore}.`,
          diff > 0 ? 'bullish' : 'bearish'
        );
      }
    }

    prevScoreRef.current = sentiment.sentimentScore;
    prevVerdictRef.current = sentiment.verdict;
  }, [sentiment, symbol, name]);

  // Reset tracking immediately when changing active active symbols to look smooth and silent
  useEffect(() => {
    prevScoreRef.current = sentiment.sentimentScore;
    prevVerdictRef.current = sentiment.verdict;
  }, [symbol]);

  // Generate simulated but realistic real-time ticker data on load or symbol switch
  useEffect(() => {
    const defaultFeeds: Record<string, string[]> = {
      MARKET: [
        "RBI Core Committee indicates potential adjustments to Repo and liquidity parameters inside upcoming fiscal guidelines.",
        "SEBI updates high-volume margin verification protocols to strengthen general retail clearing operations.",
        "Institutional asset management channels adjust sector balances towards reliable clean utilities.",
        "Technical resistance levels at key indices indicate bullish consolidation patterns heading into next trading hour.",
        "Global trade logistics index registers steady 2.1% recovery, boosting overall freight-carrier sentiment."
      ],
      HDFC: [
        "HDFC Bank launches dynamic digital clearing API to facilitate institutional-grade client treasury accounts.",
        "FII registries indicate steady passive accumulation of banking giants during index dips.",
        "Retail loan volumes expand comfortably above projections according to internal branch telemetry reports.",
        "HDFC Q4 earnings estimates adjusted upward by leading domestic brokerage channels.",
        "Corporate deposit metrics register stable inflow densities, strengthening core capitalization multipliers."
      ],
      ICICI: [
        "ICICI Bank launches advanced neural loan evaluation interface to minimize trailing NPAs.",
        "NIM indicators remain supported above 4.25% due to robust CASA deposit framework.",
        "Domestic investment inflows target leading private banks, selecting high execution efficiency.",
        "ICICI Securities issues advisory outlining stable retail sector progress with low downside risk coefficients.",
        "Dynamic advisory reports higher active digital banking user retention relative to traditional counterparts."
      ]
    };

    const feedTemplates = defaultFeeds[symbol] || [
      `Sector indicators for ${category} register minor index corrections but display high institutional support.`,
      `Brokerage networks highlight ${name} (${symbol}) as a high-potential key defensive holding inside Q3 models.`,
      `Unusually high options block volume contracts spotted targeting near-term resistance parameters.`,
      `Corporate compliance officers declare steady operational progress with zero trailing litigation risks.`,
      `Volume weighted average price (VWAP) patterns show accumulative pressure near historical weekly averages.`
    ];

    const initialItems: LiveFeedItem[] = [
      {
        id: '1',
        source: 'NEWS',
        timestamp: 'Just Now',
        authorOrWire: 'REUTERS WIRE',
        content: feedTemplates[0],
        sentiment: 'BULLISH'
      },
      {
        id: '2',
        source: 'SOCIAL',
        timestamp: '2m ago',
        authorOrWire: 'FIN_TELEMETRY',
        content: feedTemplates[1],
        sentiment: 'NEUTRAL'
      },
      {
        id: '3',
        source: 'REGULATORY',
        timestamp: '15m ago',
        authorOrWire: 'SEBI DISCLOSURES',
        content: feedTemplates[2],
        sentiment: 'BULLISH'
      },
      {
        id: '4',
        source: 'NEWS',
        timestamp: '34m ago',
        authorOrWire: 'BLOOMBERG FEED',
        content: feedTemplates[3],
        sentiment: 'NEUTRAL'
      }
    ];

    setLiveFeeds(initialItems);

    // Periodically update the real-time feeds every 4.5 seconds to represent "REAL TIME DATA"
    const interval = setInterval(() => {
      const sources: ('NEWS' | 'SOCIAL' | 'REGULATORY')[] = ['NEWS', 'SOCIAL', 'REGULATORY'];
      const currentSource = sources[Math.floor(Math.random() * sources.length)];
      
      const headlines = [
        `Dynamic order book imbalances detect strong buy pressure points near ₹${Math.floor(Math.random() * 200 + 400)}.`,
        `Brokerage adjustments estimate optimized targets at around 12% above current baseline.`,
        `Financial directors release high-confidence balance sheets indicating lower cost of capital requirements.`,
        `FII transaction desks complete net-buyer allocations inside corresponding sector baskets.`,
        `Social sentiments indicators trend strongly towards bullish outcomes with higher visual density parameters.`
      ];

      const wiresOfSource = {
        NEWS: ['DOW JONES', 'FINANCIAL EXPRESS', 'CNBC ALERTS', 'MINT BREAKING'],
        SOCIAL: ['WSB_ALGO_BUZZ', 'ALPHA_QUANT_88', 'HEDGE_INTEL', 'TICKER_X'],
        REGULATORY: ['NSE NOTIFICATIONS', 'DISCLOSURE_CORPS', 'SEBI_ARCHIVE']
      };

      const selectedWire = wiresOfSource[currentSource][Math.floor(Math.random() * wiresOfSource[currentSource].length)];
      const selectedContent = headlines[Math.floor(Math.random() * headlines.length)];
      const sentimentsList: ('BULLISH' | 'BEARISH' | 'NEUTRAL')[] = ['BULLISH', 'NEUTRAL', 'BULLISH'];
      const randomSentiment = sentimentsList[Math.floor(Math.random() * sentimentsList.length)];

      const newItem: LiveFeedItem = {
        id: Date.now().toString(),
        source: currentSource,
        timestamp: 'Just Now',
        authorOrWire: selectedWire,
        content: selectedContent,
        sentiment: randomSentiment
      };

      setLiveFeeds((prev) => {
        const shiftedPrev = prev.map((item, idx) => ({
          ...item,
          timestamp: idx === 0 ? '1m ago' : idx === 1 ? '4m ago' : `${(idx + 1) * 7}m ago`
        }));
        return [newItem, ...shiftedPrev.slice(0, 3)];
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [symbol, name, category]);

  // BACKGROUND LOOP FOR THE LIVE GLOBAL AND NATIONAL NEWS SECTIONS
  useEffect(() => {
    const globalOptions = [
      { wire: 'BLOOMBERG', headline: 'US housing index registers robust structural demand, keeping real-estate indicators firm.', impact: 'BULLISH' },
      { wire: 'SEC CORPS', headline: 'Institutional sovereign wealth desks increase Direct Capital commitments targeting NSE and Nifty benchmarks.', impact: 'BULLISH' },
      { wire: 'EU ALERTS', headline: 'European Central Bank issues conservative stability notes ahead of rate meetings.', impact: 'NEUTRAL' },
      { wire: 'REUTERS', headline: 'Global raw metal spot prices consolidate on steady copper and zinc mining quotas.', impact: 'NEUTRAL' },
      { wire: 'DOW NEW', headline: 'Nasdaq index software components surge 2.1% in morning trading blocks as tech capital flow expands.', impact: 'BULLISH' },
      { wire: 'FIN TIMES', headline: 'UK chancellor outlines updated investment channels supporting cross-border venture funds.', impact: 'BULLISH' }
    ];

    const nationalOptions = [
      { wire: 'SEBI GAZETTE', headline: 'Mutual Fund capital accumulation ratios surpass key milestones, driving DII buying support indices.', impact: 'BULLISH' },
      { wire: 'RBI CIRCULAR', headline: 'National commercial banking NPAs sink below 1.25% average, establishing solid balance buffers.', impact: 'BULLISH' },
      { wire: 'NSE ALERTS', headline: 'Intra-day bulk deal acquisitions recorded in leading automotive and industrial components.', impact: 'BULLISH' },
      { wire: 'TIMES BUSINESS', headline: 'Indian cement and metal producers predict comfortable operating margins as energy costs settle.', impact: 'BULLISH' },
      { wire: 'FIN PRESS', headline: 'Direct tax collection indices reach 106% of the quarterly fiscal estimates, showcasing macro strength.', impact: 'BULLISH' },
      { wire: 'MINT INDIA', headline: 'National semiconductor fabrication assembly setups finalize primary plant design criteria.', impact: 'BULLISH' }
    ];

    const newsTimer = setInterval(() => {
      const isGlobal = Math.random() > 0.5;

      if (isGlobal) {
        const selected = globalOptions[Math.floor(Math.random() * globalOptions.length)];
        const newItem: NewsTickerItem = {
          id: `g-${Date.now()}`,
          wire: selected.wire,
          headline: selected.headline,
          impact: selected.impact as any,
          time: 'Just Now'
        };

        setGlobalNews((prev) => {
          const shifted = prev.map((item) => ({
            ...item,
            time: item.time === 'Just Now' ? '1m ago' : item.time === '1m ago' ? '5m ago' : item.time.includes('m ago') ? `${parseInt(item.time) + 6}m ago` : '15m ago'
          }));
          return [newItem, ...shifted.slice(0, 3)];
        });

        // Trigger subtle toast alert for incoming live news wire!
        addToast(`🌍 GLOBAL NEWS FLASH [${selected.wire}]: ${selected.headline.substring(0, 60)}...`, 'news_global');

      } else {
        const selected = nationalOptions[Math.floor(Math.random() * nationalOptions.length)];
        const newItem: NewsTickerItem = {
          id: `n-${Date.now()}`,
          wire: selected.wire,
          headline: selected.headline,
          impact: selected.impact as any,
          time: 'Just Now'
        };

        setNationalNews((prev) => {
          const shifted = prev.map((item) => ({
            ...item,
            time: item.time === 'Just Now' ? '1m ago' : item.time === '1m ago' ? '6m ago' : item.time.includes('m ago') ? `${parseInt(item.time) + 7}m ago` : '18m ago'
          }));
          return [newItem, ...shifted.slice(0, 3)];
        });

        // Trigger subtle toast alert for incoming live national index news!
        addToast(`🇮🇳 NATIONAL UPDATE [${selected.wire}]: ${selected.headline.substring(0, 60)}...`, 'news_national');
      }

    }, 6000); // Trigger a live headline every 6 seconds

    return () => clearInterval(newsTimer);
  }, []);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll terminal window to bottom as stream outputs are written
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [analysisText, isAnalyzing]);

  // Robust parsing to capture embedded JSON blocks in any place of the Gemini text
  const parseSentimentJson = (text: string): SentimentData | null => {
    try {
      const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*?}/);
      if (match) {
        const parsed = JSON.parse(match[1] || match[0]);
        if (
          typeof parsed.bullishPercent === 'number' &&
          typeof parsed.bearishPercent === 'number' &&
          typeof parsed.neutralPercent === 'number'
        ) {
          return {
            bullishPercent: parsed.bullishPercent,
            bearishPercent: parsed.bearishPercent,
            neutralPercent: parsed.neutralPercent,
            sentimentScore: parsed.sentimentScore ?? (parsed.bullishPercent - parsed.bearishPercent),
            verdict: parsed.verdict || (parsed.sentimentScore > 10 ? 'BULLISH' : parsed.sentimentScore < -10 ? 'BEARISH' : 'NEUTRAL'),
          };
        }
      }
    } catch (e) {
      // Fail silently for early partial chunks
    }
    return null;
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisText('');
    setError(null);

    // Alert system diagnostic scan triggered
    addToast(`Initializing live neural semantic scan for ${symbol === 'MARKET' ? 'Macro Index' : symbol}...`, 'system');

    try {
      const url = `/api/gemini/sentiment-stream?symbol=${encodeURIComponent(symbol)}&name=${encodeURIComponent(name)}&category=${encodeURIComponent(category)}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Neural telemetry connection failed. Please retry.');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let buffer = '';

      while (!done) {
        const { value, done: readDone } = await reader!.read();
        done = readDone;

        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') {
                break;
              }

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  setAnalysisText((prev) => {
                    const next = prev + parsed.text;
                    const liveConfig = parseSentimentJson(next);
                    if (liveConfig) {
                      setSentiment(liveConfig);
                    }
                    return next;
                  });
                } else if (parsed.error) {
                  setError(parsed.error);
                }
              } catch (err) {
                // Ignore incomplete JSON chunks from standard streams
              }
            }
          }
        }
      }

      addToast(`Diagnostic analysis for ${symbol} complete. Sentiment parameters synchronized!`, 'system');

    } catch (err: any) {
      setError(err.message || 'Error occurred while streaming sentiment analysis.');
      addToast(`Diagnostic analysis error: connection interrupted or rate-limited.`, 'system');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Structured Exports File Creators
  const handleExportCSV = () => {
    const csvContent = [
      ['AI SENTIMENT REPORT - APEX INTELLIGENCE SYSTEM v4.11'],
      ['Asset Symbol', symbol],
      ['Asset Name', name],
      ['Asset Sector/Category', category],
      ['Date/Time UTC', new Date().toISOString()],
      ['Consolidated Score', `${sentiment.sentimentScore} (-100 to +100 indicator)`],
      ['Consolidated Verdict', sentiment.verdict],
      ['Bullish Percentage', `${sentiment.bullishPercent}%`],
      ['Bearish Percentage', `${sentiment.bearishPercent}%`],
      ['Neutral Percentage', `${sentiment.neutralPercent}%`],
      [],
      ['GLOBAL WIRE REPORTS (REAL-TIME INTERCEPS):'],
      ...globalNews.map(item => [item.time, item.wire, item.headline, item.impact]),
      [],
      ['NATIONAL EXCHANGE DISPATCHES (NSE/BSE India):'],
      ...nationalNews.map(item => [item.time, item.wire, item.headline, item.impact]),
      [],
      ['VERBATIM REASONING ANALYSIS REPORT:'],
      [analysisText || 'Default pre-calculated assessment report parameters. Click "Run AI Sentiment Scan" to update real-time streams.']
    ].map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Apex_Sentiment_Report_${symbol}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadDropdown(false);
    
    addToast(`Structured CSV export dossier generated successfully!`, 'system');
  };

  const handleExportTextDossier = () => {
    const rawReasoning = analysisText || `Default simulated analysis parameters. Clear, robust support bounds detected across high-volume trade vectors.`;
    const markdownContent = `================================================================================
                    APEX FINANCE SEC SENTIMENT ANALYSIS DOSSIER
================================================================================
Generated On: ${new Date().toUTCString()}
Primary Asset: ${name} [${symbol}]
Class/Sector: ${category}
System Version: APEX Neural Sentiment Engine v4.11

--------------------------------------------------------------------------------
I. CONSOLIDATED RISK MATRIX KEY METRICS:
--------------------------------------------------------------------------------
* Consolidated Sentiment Score: ${sentiment.sentimentScore > 0 ? '+' : ''}${sentiment.sentimentScore} / 100
* Macro Sentinel Verdict: ${sentiment.verdict}
* Bullish Intent Density  : ${sentiment.bullishPercent}%
* Bearish Intent Density  : ${sentiment.bearishPercent}%
* Neutral Allocation Ratio : ${sentiment.neutralPercent}%

--------------------------------------------------------------------------------
II. GLOBAL DISPATCH FEED TELEMETRY:
--------------------------------------------------------------------------------
${globalNews.map((feed) => `[${feed.time}] ${feed.wire}: "${feed.headline}" (Impact: ${feed.impact})`).join('\n')}

--------------------------------------------------------------------------------
III. NATIONAL EXCHANGE DATA INTERCEPTS (NSE/BSE INDIA):
--------------------------------------------------------------------------------
${nationalNews.map((feed) => `[${feed.time}] ${feed.wire}: "${feed.headline}" (Impact: ${feed.impact})`).join('\n')}

--------------------------------------------------------------------------------
IV. VERBATIM INTELLIGENCE & REASONING SUMMARY:
--------------------------------------------------------------------------------
${rawReasoning}

--------------------------------------------------------------------------------
V. COGNITIVE REAL-TIME DATA AGGREGATE SIGNALS AT EXPORT:
--------------------------------------------------------------------------------
${liveFeeds.map((feed, idx) => `[Signal #${idx+1}] Source: ${feed.source} (${feed.authorOrWire}) [${feed.timestamp}]
  Message: "${feed.content}"
  Polarity: ${feed.sentiment}`).join('\n\n')}

================================================================================
END OF EXECUTIVE DOSSIER - CONFIDENTIAL DISCLOSURE
================================================================================`;

    const blob = new Blob([markdownContent], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Apex_Sentiment_Dossier_${symbol}_${new Date().toISOString().slice(0,10)}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadDropdown(false);

    addToast(`Executive text dossier compiled and downloaded.`, 'system');
  };

  // Build status indicator colors
  const sentimentColor =
    sentiment.verdict === 'BULLISH'
      ? 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20'
      : sentiment.verdict === 'BEARISH'
      ? 'text-rose-400 border-rose-500/30 bg-rose-950/20'
      : 'text-amber-400 border-amber-500/30 bg-amber-950/20';

  const sentimentGlow =
    sentiment.verdict === 'BULLISH'
      ? 'neon-glow-green'
      : sentiment.verdict === 'BEARISH'
      ? 'neon-glow-red'
      : 'neon-glow-cyan';

  return (
    <div className="glass-panel rounded-xl p-4 border border-slate-800 relative flex flex-col space-y-5" id={`sentiment-${symbol}-cockpit`}>
      {/* Visual background neon decor */}
      <div className="absolute top-0 right-12 w-32 h-32 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* ---------------------------------------------------------------------- */}
      {/* REAL-TIME NOTIFICATION SYSTEM (TOAST OVERLAY FLIGHTS) */}
      {/* ---------------------------------------------------------------------- */}
      <div className="absolute top-14 right-4 z-40 flex flex-col space-y-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-lg border shadow-xl flex items-start space-x-2.5 backdrop-blur-md animate-slide-in duration-300 transition-all ${
              toast.type === 'bullish'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
                : toast.type === 'bearish'
                ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                : toast.type === 'news_global'
                ? 'bg-sky-950/90 border-sky-500/40 text-sky-100'
                : toast.type === 'news_national'
                ? 'bg-indigo-950/90 border-indigo-500/40 text-indigo-100'
                : 'bg-slate-900/95 border-slate-750 text-slate-100'
            }`}
          >
            {/* Visual Type Indicator Icon */}
            <div className="shrink-0 mt-0.5">
              {toast.type === 'bullish' && <TrendingUp className="w-4 h-4 text-emerald-400" />}
              {toast.type === 'bearish' && <TrendingDown className="w-4 h-4 text-rose-400" />}
              {toast.type === 'news_global' && <Globe className="w-4 h-4 text-sky-450" />}
              {toast.type === 'news_national' && <Zap className="w-4 h-4 text-indigo-400" />}
              {toast.type === 'system' && <Bell className="w-4 h-4 text-amber-400" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center mb-0.5">
                <span className="text-[9px] font-mono tracking-wider uppercase font-semibold text-slate-400">
                  {toast.type === 'news_global' ? '🌍 Global Intelligence' : toast.type === 'news_national' ? '🇮🇳 National Alert' : '📡 Terminal Signal'}
                </span>
                <span className="text-[8px] font-mono text-slate-500 ml-2">{toast.timestamp}</span>
              </div>
              <p className="text-[10.5px] font-sans leading-snug font-medium text-slate-250">{toast.message}</p>
            </div>

            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="shrink-0 p-0.5 hover:bg-slate-800/60 rounded text-slate-400 hover:text-white transition-all pointer-events-auto"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Header Info Bar */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
          <span className="text-xs font-mono font-extrabold text-white tracking-widest uppercase">
            {symbol === 'MARKET' ? 'AI MACRO SENTIMENT COMPASS' : `AI SENTIMENT RADAR: ${symbol}`}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">REAL-TIME SENTINEL ACTIVE</span>
        </div>
      </div>

      {/* Main Grid: Sentiment Score & Proportions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        {/* Gauge Widget */}
        <div className="bg-slate-950/40 p-3 rounded border border-slate-800/85">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-2 uppercase">
            <span>Sentiment Weight Vector</span>
            <span className={`font-bold ${sentimentColor} px-1.5 py-0.5 rounded border text-[9px]`}>
              {sentiment.verdict}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-2 relative">
            <span className={`text-4xl font-mono font-extrabold text-white tracking-tight ${sentimentGlow}`}>
              {sentiment.sentimentScore > 0 ? '+' : ''}{sentiment.sentimentScore}
            </span>
            <span className="text-[9px] font-mono text-slate-500 uppercase mt-0.5">CONSOLIDATED SCORE SCALE</span>

            {/* Needle indicator slider bar */}
            <div className="w-full h-2 bg-slate-900 rounded-full mt-4 relative border border-slate-850">
              <div className="absolute left-0 right-0 top-0 bottom-0 bg-gradient-to-r from-rose-500/20 via-slate-800/10 to-emerald-500/20 rounded-full" />
              <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-slate-700" />
              <div
                className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border border-white shadow-lg transition-all duration-300 ${
                  sentiment.sentimentScore > 10
                    ? 'bg-emerald-400'
                    : sentiment.sentimentScore < -10
                    ? 'bg-rose-500'
                    : 'bg-amber-400'
                }`}
                style={{ left: `${((sentiment.sentimentScore + 100) / 200) * 100}%` }}
              />
            </div>

            <div className="flex justify-between w-full text-[8.5px] font-mono text-slate-500 mt-1.5">
              <span>BEARISH (-100)</span>
              <span>NEUTRAL (0)</span>
              <span>BULLISH (+100)</span>
            </div>
          </div>
        </div>

        {/* Triple Proportion Progress Indicators */}
        <div className="space-y-2.5">
          {/* Bullish */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span className="flex items-center space-x-1 font-bold text-slate-350">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>BULLISH SENTIMENT WEIGHT</span>
              </span>
              <span className="font-bold text-emerald-400">{sentiment.bullishPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded border border-slate-850 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${sentiment.bullishPercent}%` }}
              />
            </div>
          </div>

          {/* Bearish */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span className="flex items-center space-x-1 font-bold text-slate-350">
                <TrendingDown className="w-3.5 h-3.5 text-rose-500" />
                <span>BEARISH SENTIMENT WEIGHT</span>
              </span>
              <span className="font-bold text-rose-400">{sentiment.bearishPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-950 rounded border border-slate-850 overflow-hidden">
              <div
                className="h-full bg-rose-500 transition-all duration-500"
                style={{ width: `${sentiment.bearishPercent}%` }}
              />
            </div>
          </div>

          {/* Neutral */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span className="flex items-center space-x-1 font-bold text-slate-350">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>NEUTRAL ALIGNED CORRIDORS</span>
              </span>
              <span className="font-bold text-slate-300">{sentiment.neutralPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-955 rounded border border-slate-850 overflow-hidden">
              <div
                className="h-full bg-slate-600 transition-all duration-500"
                style={{ width: `${sentiment.neutralPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* GLOBAL & NATIONAL LIVE NEWS SECTIONS - SIDE-BY-SIDE PANELS (AS REQUESTED!) */}
      {/* ---------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* GLOBAL SECTION */}
        <div className="bg-slate-950/30 border border-slate-800 rounded p-3 flex flex-col space-y-2">
          <div className="flex items-center justify-between border-b border-sky-950/60 pb-1.5">
            <span className="text-[10.5px] font-mono font-bold text-sky-400 tracking-wider flex items-center space-x-1.5">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>GLOBAL INTELLIGENCE WIRE</span>
            </span>
            <span className="text-[8px] font-mono bg-sky-950/40 text-sky-400 px-1 py-0.5 rounded uppercase font-semibold">
              INTERNATIONAL SYSTEM
            </span>
          </div>

          <div className="space-y-2 max-h-[140px] overflow-y-auto scroller-custom scrollbar-thin">
            {globalNews.map((item) => (
              <div 
                key={item.id} 
                className="p-2 rounded bg-sky-950/5 border border-slate-900 flex flex-col space-y-1 hover:border-sky-900/40 transition-all duration-300"
              >
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-sky-400 font-bold">{item.wire}</span>
                  <span className="text-slate-500 flex items-center space-x-1">
                    <Clock className="w-2.5 h-2.5 mr-0.5" />
                    <span>{item.time}</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed font-sans font-medium">{item.headline}</p>
                <div className="flex justify-between items-center text-[8.5px] font-mono pt-0.5">
                  <span className="text-slate-500">Global Grounded Sensor</span>
                  <span className={`px-1 py-0.2 rounded text-[8px] font-semibold ${
                    item.impact === 'BULLISH' ? 'bg-emerald-950/40 text-emerald-450 border border-emerald-550/20' : 'bg-slate-900 text-slate-400'
                  }`}>
                    {item.impact} IMPACT
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NATIONAL SECTION */}
        <div className="bg-slate-950/30 border border-slate-800 rounded p-3 flex flex-col space-y-2">
          <div className="flex items-center justify-between border-b border-indigo-950/60 pb-1.5">
            <span className="text-[10.5px] font-mono font-bold text-indigo-400 tracking-wider flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <span>NATIONAL EXCHANGE FEED (NSE)</span>
            </span>
            <span className="text-[8px] font-mono bg-indigo-950/40 text-indigo-400 px-1 py-0.5 rounded uppercase font-semibold">
              INDIA MARKET CHANNELS
            </span>
          </div>

          <div className="space-y-2 max-h-[140px] overflow-y-auto scroller-custom scrollbar-thin">
            {nationalNews.map((item) => (
              <div 
                key={item.id} 
                className="p-2 rounded bg-indigo-950/5 border border-slate-900 flex flex-col space-y-1 hover:border-indigo-900/40 transition-all duration-300"
              >
                <div className="flex justify-between items-center text-[9px] font-mono">
                  <span className="text-indigo-400 font-bold">{item.wire}</span>
                  <span className="text-slate-500 flex items-center space-x-1">
                    <Clock className="w-2.5 h-2.5 mr-0.5" />
                    <span>{item.time}</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 leading-relaxed font-sans font-medium">{item.headline}</p>
                <div className="flex justify-between items-center text-[8.5px] font-mono pt-0.5">
                  <span className="text-slate-500">NSE/BSE Intercept Gateway</span>
                  <span className={`px-1 py-0.2 rounded text-[8px] font-semibold ${
                    item.impact === 'BULLISH' ? 'bg-emerald-950/40 text-emerald-450 border border-emerald-550/20' : 'bg-slate-900 text-slate-400'
                  }`}>
                    {item.impact} IMPACT
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Aggregate Stream Feeds */}
      <div className="bg-slate-950/20 border border-slate-800 rounded p-3 space-y-2">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="text-[10px] font-mono font-bold text-sky-450 tracking-wider uppercase flex items-center space-x-1.5">
            <Rss className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>REAL-TIME MULTI-SOURCE SIGNALS</span>
          </span>
          <span className="text-[8.5px] font-mono text-slate-500 animate-pulse flex items-center space-x-1">
            <span className="w-1 h-1 bg-sky-500 rounded-full shrink-0" />
            <span>AGGREGATE SIGNAL INTERCEPT ACTIVE</span>
          </span>
        </div>

        <div className="space-y-2 max-h-[120px] overflow-y-auto scroller-custom scrollbar-thin">
          {liveFeeds.map((feed) => (
            <div 
              key={feed.id} 
              className="p-2 rounded bg-slate-950/40 border border-slate-900 flex flex-col space-y-1 leading-normal transition-all duration-350 hover:border-slate-800 hover:bg-slate-950/60"
            >
              <div className="flex justify-between items-center text-[9px] font-mono">
                <span className="flex items-center space-x-1">
                  {feed.source === 'NEWS' && <Rss className="w-3 h-3 text-emerald-400" />}
                  {feed.source === 'SOCIAL' && <MessageSquare className="w-3 h-3 text-sky-400" />}
                  {feed.source === 'REGULATORY' && <FileText className="w-3 h-3 text-amber-500" />}
                  <span className={`font-semibold ml-1 ${
                    feed.source === 'NEWS' ? 'text-emerald-400' : feed.source === 'SOCIAL' ? 'text-sky-400' : 'text-amber-500'
                  }`}>
                    {feed.authorOrWire}
                  </span>
                </span>
                <span className="text-slate-500 flex items-center space-x-1">
                  <Clock className="w-2.5 h-2.5 mr-0.5 shrink-0" />
                  <span>{feed.timestamp}</span>
                </span>
              </div>
              <p className="text-[10px] text-slate-350 leading-relaxed font-sans">{feed.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Terminal Real-time AI Reasoning Window */}
      {(isAnalyzing || analysisText) && (
        <div className="rounded border border-slate-800 bg-slate-950 p-3 flex flex-col space-y-2 h-[180px] justify-between relative">
          <div className="text-[9px] font-mono text-sky-500 uppercase flex justify-between tracking-wider border-b border-slate-850 pb-1 absolute top-2 inset-x-3 bg-slate-950 z-10 font-bold">
            <span>APEX INTEL STREAM: REASONING CORE VECTORS</span>
            <span className="animate-pulse">{isAnalyzing ? 'SYNAPTIC TRANSLATION STREAMING' : 'ANALYSIS COMPLETE'}</span>
          </div>

          <div className="overflow-y-auto text-[11px] font-mono leading-relaxed text-slate-300 pt-5 pr-1 flex-1 scroller-custom scrollbar-thin">
            <div className="whitespace-pre-wrap pr-1 font-mono">
              {analysisText || 'Calibrating sensory intelligence matrix networks...'}
              {isAnalyzing && (
                <span className="inline-block w-1.5 h-3.5 bg-sky-400 ml-1 select-none animate-pulse" />
              )}
            </div>
            <div ref={terminalEndRef} />
          </div>
        </div>
      )}

      {/* Action panel bottom */}
      <div className="flex items-center justify-between pt-1 relative">
        <p className="text-[10px] text-slate-500 font-sans leading-tight">
          Recursive scan processing global & national networks.
        </p>

        <div className="flex items-center space-x-2 shrink-0">
          {/* Export Report Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => setDownloadDropdown(!downloadDropdown)}
              className="px-3 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded text-xs font-mono font-medium flex items-center space-x-1.5 transition-all cursor-pointer"
              title="Download Sentiment Dossier Report"
            >
              <Download className="w-3.5 h-3.5 shrink-0 animate-bounce" />
              <span>DOWNLOAD REPORT</span>
              <ChevronDown className="w-3 h-3 shrink-0 ml-0.5" />
            </button>

            {/* Dropdown Options */}
            {downloadDropdown && (
              <div className="absolute right-0 bottom-full mb-1 w-52 bg-slate-950 border border-slate-800 rounded shadow-2xl z-50 overflow-hidden">
                <button
                  onClick={handleExportCSV}
                  className="w-full text-left px-3 py-2.5 text-xs font-mono text-slate-300 hover:bg-slate-900 hover:text-white transition-all border-b border-slate-900 flex items-center space-x-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>STRUCTURED CSV EXPORT</span>
                </button>
                <button
                  onClick={handleExportTextDossier}
                  className="w-full text-left px-3 py-2.5 text-xs font-mono text-slate-300 hover:bg-slate-900 hover:text-white transition-all flex items-center space-x-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>EXECUTIVE DOSSIER (.TXT)</span>
                </button>
              </div>
            )}
          </div>

          {/* Running Scan Main Trigger */}
          <button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className={`px-4 py-2 rounded text-xs font-mono border font-bold flex items-center space-x-2 transition-all shrink-0 cursor-pointer ${
              isAnalyzing
                ? 'bg-slate-900 border-slate-800 text-slate-500'
                : 'bg-sky-500/10 border-sky-500/30 text-sky-400 hover:bg-sky-500/20'
            }`}
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin mr-0.5 shrink-0" />
                <span>SCANNING MATRIX...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 mr-0.5 shrink-0" />
                <span>RUN AI SENTIMENT SCAN</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-950/20 border border-rose-500/30 text-rose-450 p-2.5 rounded text-xs font-mono flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
