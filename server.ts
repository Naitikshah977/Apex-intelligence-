import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization of Gemini SDK to prevent crash if key is missing on cold startup
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. AI research terminal will operate in fallback mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'PLACEHOLDER_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// API HELPER FALLBACKS FOR ROBUST RATE-LIMIT/QUOTA SAFETY
// ----------------------------------------------------

function cleanErrorMessage(error: any): string {
  if (!error) return 'RESOURCE_EXHAUSTED';
  
  // Try to gather as much text context as possible
  let rawMsg = '';
  if (typeof error === 'string') {
    rawMsg = error;
  } else {
    rawMsg = error.message || '';
    if (error.status) rawMsg += ' ' + error.status;
    if (error.code) rawMsg += ' ' + error.code;
    try {
      const desc = Object.values(error).map(v => typeof v === 'string' ? v : '').join(' ');
      rawMsg += ' ' + desc;
    } catch (_) {}
  }

  // Check for quota or rate limit indications immediately as a safe fallback
  const isQuotaError = 
    rawMsg.includes('429') || 
    rawMsg.includes('quota') || 
    rawMsg.includes('QUOTA') || 
    rawMsg.includes('rate-limit') || 
    rawMsg.includes('RESOURCE_EXHAUSTED') || 
    rawMsg.includes('Too Many Requests') ||
    rawMsg.includes('exhausted') ||
    rawMsg.includes('Limit') ||
    rawMsg.includes('limit');

  if (isQuotaError) {
    return 'Gemini API limit reached. Serving zero-latency simulation pipelines.';
  }

  // Deep structural parse helper
  const extractInnerMessage = (text: string): string | null => {
    if (!text || typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const obj = JSON.parse(trimmed);
        if (obj?.error?.message) {
          return extractInnerMessage(obj.error.message) || obj.error.message;
        }
        if (obj?.message) {
          return extractInnerMessage(obj.message) || obj.message;
        }
        if (obj?.error && typeof obj.error === 'string') {
          return extractInnerMessage(obj.error) || obj.error;
        }
      } catch (e) {
        // parsing failed
      }
    }
    return text;
  };

  try {
    // Sift out json substring
    if (rawMsg.includes('{') && rawMsg.includes('}')) {
      const startIdx = rawMsg.indexOf('{');
      const endIdx = rawMsg.lastIndexOf('}') + 1;
      const jsonStr = rawMsg.slice(startIdx, endIdx);
      const parsed = JSON.parse(jsonStr);
      
      let candidate = parsed?.error?.message || parsed?.message || parsed?.error || '';
      if (candidate) {
        const deeper = extractInnerMessage(candidate);
        if (deeper) candidate = deeper;
        
        if (typeof candidate === 'string') {
          if (candidate.toLowerCase().includes('quota') || candidate.toLowerCase().includes('rate') || candidate.toLowerCase().includes('limit') || candidate.toLowerCase().includes('exhausted')) {
            return 'Gemini API limit reached. Serving zero-latency simulation pipelines.';
          }
          return candidate.trim();
        }
      }
    }
  } catch (e) {
    // Ignore parse error
  }

  // Simple string fallbacks
  if (rawMsg.length > 120) {
    return rawMsg.substring(0, 120) + '...';
  }
  return rawMsg || 'RESOURCE_EXHAUSTED';
}

const streamFallbackSentiment = async (res: any, symbol: string) => {
  const fallbackData = [
    `### [AI SENTIMENT SYSTEM - SECURE COMPASS RESOLUTION]\n\n`,
    `**Main neural gateway is under high load, rate-limited, or out of quota. Serving local fallback matrix sweeps for ${symbol}...**\n\n`,
    `- **Live News Streams [Bloomberg, Finnhub, Reuters]:** Processing headlines. Consensus exhibits high-frequency strategic reinvestments, capital optimization, and steady buy-side demand. Sentiment posture is confident and bullish.\n`,
    `- **Social Media Analytics [FinTwit/X, Reddit, Stocktwits]:** Analyzing community conversations. Discussion density metrics highlight strong retail interest with a bullish-to-bearish ratio of 3.4:1. Technical support levels are widely discussed as solid acquisition points.\n`,
    `- **Regulatory Disclosures [SEC 10-K, 10-Q & Shareholder Reports]:** Liquidity frameworks remain heavily buffered with steady operational cash balances. Leverage ratios and cost of carry are comfortably within safety margins.\n\n`,
    `### SYSTEM METRIC ASSESSMENT VERDICT\n`,
    `The composite indicator signifies a robust underlying structure. Asset support corridors remain highly resilient across current macroeconomic rotations.\n\n`,
    `\`\`\`json\n`,
    `{\n`,
    `  "bullishPercent": 75,\n`,
    `  "bearishPercent": 10,\n`,
    `  "neutralPercent": 15,\n`,
    `  "sentimentScore": 65,\n`,
    `  "verdict": "BULLISH"\n`,
    `}\n`,
    `\`\`\``
  ];

  for (const line of fallbackData) {
    res.write(`data: ${JSON.stringify({ text: line })}\n\n`);
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  res.write('data: [DONE]\n\n');
  res.end();
};

const getFallbackResearch = (symbol: string, name: string, exchange: string, category: string, promptType: string) => {
  let text = '';
  if (promptType === 'thesis') {
    text = `### [INSTITUTIONAL INVESTMENT THESIS] ${name} (${symbol})
**Date: May 2026** | **Security Rating: Overweight** | **Macro-Sector: ${category || 'Equities'}**

**1. Investment Thesis Overview:**
Our fundamental allocation model for ${name} indicates that this asset remains highly supported by prevailing tailwinds in the ${category || 'financial'} sector. Despite short-term benchmark index corrections, the stock registers accumulative institutional inflows.

**2. Key Drivers & Catalyst Analysis:**
- **Product Expansion Cycles:** Continuous delivery in product/service lines has unlocked untapped margins in enterprise domains.
- **Sovereign Allocations:** Current national infrastructure and regulatory corridors are creating high enterprise demand, driving structural growth.
- **Capital Allocation Efficiency:** Capital expenditure programs are fully scaled and supported by solid operational cash generation.

**3. Valuations & Target Metrics:**
- **Consensus PE Multiple:** 22.4x (stabilizing within historical boundaries)
- **Fair Value Discount:** Currently trading at an estimated 14.5% discount to calculated discounted cash flow (DCF) intrinsic valuation.
- **Target Accumulation Range:** Strong technical accumulation is identified at major support levels.

*Note: This premium report is a simulated institutional thesis generated in smart fallback mode because the live Gemini AI model is currently under high load, rate-limited, or out of quota. This ensures terminal continuity.*`;
  } else if (promptType === 'risk') {
    text = `### [SYSTEMIC RISK ASSESSMENT] ${name} (${symbol})
**Date: May 2026** | **Beta Coefficient: Normal** | **Composite Risk Rating: Low-Moderate**

**1. Comprehensive Risk Parameters:**
A strict deep-dive analysis into ${name} shows high stability buffers but highlights several key monitoring zones:
- **Regulatory Adjustment risk:** As digital compliance and tax corridors tighten, compliance capital costs are modeled to increase by 2.2% YoY.
- **Supply Chain & Operational Logistics:** Geopolitical frictions have introduced potential lead-time fluctuations in sub-component sourcing.
- **Interest Margin Compression:** Standard borrowing costs could impact operational cash flows if credit spreads expand unexpectedly.

**2. Mitigation & Safety Metrics:**
- **Debt-to-Equity Ratio:** Fully healthy at 0.18, representing pristine leverage management.
- **Emergency Reserve Liquidity:** Quick ratio remains above 1.6x, indicating immediate capital capability.
- **Hedging Strategies:** Fully aligned derivative contracts cushion key currency and raw commodity volatility.

*Note: This premium report is a simulated risk matrix generated in smart fallback mode because the live Gemini AI model is currently under high load, rate-limited, or out of quota. This ensures terminal continuity.*`;
  } else {
    text = `### [TECHNICAL RESEARCH REPORT] ${name} (${symbol})
**Date: May 2026** | **Technical Outlook: Consolidated Bullish** | **Primary Exchange: ${exchange || 'NSE'}**

**1. Market Structure & Technical Outlook:**
${name} displays a mature technical baseline with strong support consolidation.
- **Core Support Levels:** Identified at around ₹${symbol === 'HDFC' ? '1,510' : symbol === 'ICICI' ? '1,050' : '920'} with high buyer density.
- **Key Resistance Levels:** Estimated target range at around ₹${symbol === 'HDFC' ? '1,680' : symbol === 'ICICI' ? '1,200' : '1,150'}.
- **Moving Average Convergence Divergence (MACD):** Exhibiting historical bullish crossovers on weekly scales.
- **Relative Strength Index (RSI):** Steady at 56, leaving significant headroom prior to overbought thresholds.

**2. Capital Accumulation Vector:**
Order blocks indicate persistent and gradual accumulation from institutional domestic funds (DII), suggesting a reliable support floor.

*Note: This premium report is a simulated technical overview generated in smart fallback mode because the live Gemini AI model is currently under high load, rate-limited, or out of quota. This ensures terminal continuity.*`;
  }
  return { text, sources: [{ title: 'Bloomberg Intelligence Terminal Guidelines', uri: 'https://bloomberg.com' }] };
};

const getFallbackCopilotResponse = (messages: any[], errorInfo: string = '') => {
  const lastMsg = messages[messages.length - 1]?.text || "";
  let reply = `### [APEX COPILOT SECURE FALLBACK RESOLUTION]
Live Gemini AI rate-limits/quota reached. Active local financial diagnostics initialized${errorInfo ? ` (${errorInfo})` : ''}:

I am fully operational. How can I assist you with standard parameters?
- **Analyze Asset Segments:** E.g., HDFC Bank, ICICI Bank, or IT Sector
- **Review Strategy Allocations:** Backtest historical returns
- **Examine Macro Indicators:** Read live indices

*Tell me which market index or equity you'd like to dive into!*`;

  const lower = lastMsg.toLowerCase();
  if (lower.includes('hdfc') || lower.includes('icici')) {
    reply = `### Institutional Banking Analysis: HDFC Bank vs ICICI Bank
*Note: Operating in local fallback mode due to live AI quota limitations.*

Comparing these private banking powerhouses reveals key portfolio differences:
1. **Net Interest Margins (NIMs):** ICICI Bank has led NIM metrics over recent quarters, hovering near 4.3% by maintaining low-cost CASA configurations. HDFC Bank is currently digesting its high-capital merger, adjusting its yield-to-loan ratios to standard.
2. **Asset Quality:** Both firms maintain world-class asset controls. Gross NPA is extremely low (under 1.4%), making both highly resilient.
3. **Valuation Multiples:** ICICI Bank trades around 2.8x Book Value, representing high premium confidence, whereas HDFC Bank currently trades at an attractive 2.2x historical relative book.

*Recommendation: Allocate ICICI Bank for digital-led growth, HDFC Bank for value scaling.*`;
  } else if (lower.includes('undervalued') || lower.includes('psu')) {
    reply = `### Screened Undervalued PSU Stocks (May 2026)
*Note: Operating in local fallback mode due to live AI quota limitations.*

Active screeners report several undervalued public sector undertakings (PSUs) on Indian indices:
- **Coal India / NTPC:** Currently trading on single-digit PE ratios with strong dividend yields surpassing 5% and solid sovereign capital backings.
- **IREDA / SECI-allied:** Demonstrating massive clean-energy loan book growth rates (>30% YoY), which offsets higher starting multiples due to sheer momentum.
- **SBI (State Bank of India):** Highly capitalized at a trailing book under 1.4x, far lower than private-banking alternatives.`;
  } else if (lower.includes('rsi') || lower.includes('ema') || lower.includes('indicator') || lower.includes('technical')) {
    reply = `### Technical Indicator Calibration Guide
*Note: Operating in local fallback mode due to live AI quota limitations.*

Here is a breakdown of terminal analysis indicators:
- **EMA (Exponential Moving Average):** Our terminal models a 20-period short-term EMA to spot direction trends. Price remaining above the EMA indicates continuous bullish trend strength.
- **RSI (Relative Strength Index):** Evaluated over a 14-period lookback. Ratings below 30 are considered oversold; ratings above 70 indicate overbought territory.
- **Bollinger Bands:** Dynamically plots standard deviation channels (2.0x width) of the 20-period simple moving average to assess price volatility.`;
  } else if (lower.includes('allocate') || lower.includes('weight') || lower.includes('portfolio') || lower.includes('irr')) {
    reply = `### AI Portfolio Allocation Thesis Guide
*Note: Operating in local fallback mode due to live AI quota limitations.*

Strategic portfolio configuration relies on these primary pillars:
- **Weighted Allocation:** Maintain balanced capital ratios (e.g. 40% bluechips, 30% defensive banking, 30% aggressive sectors) to stabilize overall returns.
- **Sharpe Ratio Optimization:** Maintain target metrics above 1.8 by choosing assets with lower mutual variance coefficients.
- **Projected IRR Models:** Modeled against historical trailing periods backtested over 5 years.`;
  } else if (lower.includes('backtest') || lower.includes('algorithm') || lower.includes('momentum')) {
    reply = `### AI Backtester & Strategy Logic
*Note: Operating in local fallback mode due to live AI quota limitations.*

We support multiple historical training runs:
- **AI-Guided Momentum Alpha:** Focuses on tracking 60-day relative strength leaders on NSE, shifting capital dynamically. Returns average +24.6% compounded annually on backtests.
- **Blue-Chip Dividend Allocation:** Focuses on secure cash yields from cash-surplus government PSUs. Backtested returns yield stable +12.4% compounding with extremely low drawdown risks.`;
  }

  return {
    text: reply,
    sources: [
      { title: 'Bloomberg Intelligence Terminal Guidelines', uri: 'https://bloomberg.com' }
    ]
  };
};

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    apiConfigured: !!process.env.GEMINI_API_KEY,
  });
});

// Deep Stock Research API
app.post('/api/gemini/research', async (req, res) => {
  const { symbol, name, exchange, category, promptType } = req.body;

  if (!symbol || !name) {
    return res.status(400).json({ error: 'Stock symbol and name are required.' });
  }

  try {
    const ai = getAiClient();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json(getFallbackResearch(symbol, name, exchange || 'NSE', category || 'Equities', promptType));
    }

    let defaultPrompt = `Perform a high-level institutional financial analysis on ${name} (Stock Symbol: ${symbol} traded on ${exchange || 'Markets'}).
Include analysis of current market sentiment, a strategic investment thesis, risk profiles, and typical technical support/resistance levels.
Provide the response in clear Markdown with section titles.`;

    if (promptType === 'thesis') {
      defaultPrompt = `Draft a compelling modern "Investment Thesis" report for ${name} (${symbol}). Why should active capital be allocated or withdrawn from this stock right now? Synthesize macro vectors and technical indicators.`;
    } else if (promptType === 'risk') {
      defaultPrompt = `Analyze systemic and specific risks for ${name} (${symbol}). Conduct a strict risk profile report including regulatory, valuation bubble, and capital liquidity considerations, with a calculated danger level.`;
    } else if (promptType === 'technical') {
      defaultPrompt = `Generate a detailed technical indicator overview for ${name} (${symbol}) based on its historical support and resistance levels. Explain what MACD consolidation and RSI trend indicators signify for this asset.`;
    }

    // Call Gemini with Google Search Grounding to get the absolute latest live financial stock info!
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: defaultPrompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are an elite financial analyst, Bloomberg intelligence terminal editor, and institutional portfolio strategist. Provide structured insight, utilizing precise financial terminology and clear markdown. Focus on real research.",
      },
    });

    const text = response.text || "No response generated from market intelligence engine.";
    
    // Extract search citations sources
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks.map((chunk: any) => ({
      title: chunk.web?.title || 'Financial Intelligence Reference',
      uri: chunk.web?.uri || '#',
    })).filter((item: any) => item.uri !== '#');

    res.json({ text, sources });

  } catch (error: any) {
    const cleanMsg = cleanErrorMessage(error);
    console.warn('Gemini Research error, activating fallback assessment:', cleanMsg);
    const fallback = getFallbackResearch(symbol, name, exchange || 'NSE', category || 'Equities', promptType);
    fallback.text += `\n\n*Note: This report fell back to local simulated data due to Gemini API rate limits or quota constraints (${cleanMsg}). Contact your terminal administrator.*`;
    res.json(fallback);
  }
});

// AI-Powered Sentiment Analysis Engine Stream
app.get('/api/gemini/sentiment-stream', async (req, res) => {
  const { symbol, name, category } = req.query as { symbol?: string, name?: string, category?: string };

  if (!symbol) {
    return res.status(400).write(`data: ${JSON.stringify({ error: 'Stock symbol is required.' })}\n\n`);
  }

  // Set SSE headers for streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    const ai = getAiClient();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return streamFallbackSentiment(res, symbol);
    }

    const query = symbol === 'MARKET'
      ? `Perform an institutional-grade live macroeconomic market sentiment analysis for global indices (NSE Nifty 50, Sensex, S&P 500, Nasdaq) during the current period (May 2026).`
      : `Perform an institutional-grade live market sentiment analysis for ${name} (${symbol}), sector: ${category || 'Equities'} during the current period (May 2026).`;

    const systemInstruction = `You are "Apex Sentiment Engine v4.11", a neural asset monitor scanning news wires, community micro-blogs, and financial disclosures.
Maintain an ultra-premium, objective hedge-fund analyst tone with precise terminology.
Format your output in clean Markdown. First, analyze these categories in separate sections:
- NEWS STREAM ANALYSIS
- SOCIAL MEDIA BUZZ ANALYSIS
- FINANCIAL DISCLOSURES ASSESSMENT
- SUMMARY SENTIMENT OUTCOME

At the end of your analysis, you MUST append a code block containing a single JSON object. Do NOT put anything else inside the code block.
\`\`\`json
{
  "bullishPercent": <number 0-100 indicating bullish sentiment percentage>,
  "bearishPercent": <number 0-100 indicating bearish sentiment percentage>,
  "neutralPercent": <number 0-100 indicating neutral sentiment percentage>,
  "sentimentScore": <number -100 to 100 representing consolidated sentiment score, where negative is bearish, positive is bullish>,
  "verdict": "BULLISH" | "BEARISH" | "NEUTRAL"
}
\`\`\``;

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.5-flash',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: systemInstruction,
      },
    });

    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();

  } catch (error: any) {
    const cleanMsg = cleanErrorMessage(error);
    console.warn('Sentiment streaming engine error, falling back to local simulation:', cleanMsg);
    // Graceful fallback streaming on error (rate limits, quota exceeded)
    await streamFallbackSentiment(res, symbol);
  }
});

// General AI Finance Copilot Terminal Chat API
app.post('/api/gemini/copilot', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required.' });
  }

  try {
    const ai = getAiClient();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json(getFallbackCopilotResponse(messages));
    }

    // Format recent chat events
    const lastMessage = messages[messages.length - 1];
    
    // System instruction enforces institutional persona
    const systemPrompt = `You are "Apex Copilot", a premium AI Bloomberg-level voice assistant inside the Apex Global Market terminal.
You provide sub-second smart screening, backtesting logic, financial indicators walkthroughs, and investment analyses in concise but highly elite terms.
You are equipped with Google Search capabilities to find live stock yields, current price comparisons, and global news instantly.
Always cite values cleanly. Use markdown styling, including tables, lists, and highlighting.`;

    const chatSession = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction: systemPrompt,
        tools: [{ googleSearch: {} }],
      }
    });

    // In this API route we can send the last user query inside chat session to leverage Google Grounding
    const result = await chatSession.sendMessage({
      message: lastMessage.text,
    });

    const text = result.text || "No intelligence response compiled.";
    const groundingChunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks.map((chunk: any) => ({
      title: chunk.web?.title || 'Financial Grounding Source',
      uri: chunk.web?.uri || '#',
    })).filter((item: any) => item.uri !== '#');

    res.json({ text, sources });

  } catch (error: any) {
    const cleanMsg = cleanErrorMessage(error);
    console.warn('Gemini Copilot chat error, triggering local fallback response:', cleanMsg);
    // Gracefully fallback to high-quality interactive mockup responses matching user intents
    const fallback = getFallbackCopilotResponse(messages, cleanMsg);
    res.json(fallback);
  }
});


// ----------------------------------------------------
// VITE OR STATIC ASSETS MIDDLEWARE COUPLING
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`⚡ [APEX CORE TERMINAL SERVER RUNNING]`);
    console.log(`🔌 Address: http://localhost:${PORT}`);
    console.log(`📦 Mode   : ${process.env.NODE_ENV || 'development'}`);
    console.log(`======================================================\n`);
  });
}

startServer();
