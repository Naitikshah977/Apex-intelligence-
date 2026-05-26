import { Stock, IndexData, NewsItem } from '../types';

// Helper to generate realistic mock historical candlestick data
const generateHistoricalData = (basePrice: number, points = 30) => {
  const data: { time: string; open: number; high: number; low: number; close: number; volume: number }[] = [];
  let currentPrice = basePrice * 0.95;
  const now = new Date();

  for (let i = points; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const change = (Math.random() - 0.48) * (basePrice * 0.03);
    const open = currentPrice;
    const close = currentPrice + change;
    const high = Math.max(open, close) + Math.random() * (basePrice * 0.015);
    const low = Math.min(open, close) - Math.random() * (basePrice * 0.015);
    const volume = Math.floor(Math.random() * 500000 + 100000);

    data.push({
      time: dateStr,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume,
    });
    currentPrice = close;
  }
  return data;
};

export const INITIAL_INDICES: IndexData[] = [
  { name: 'NIFTY 50', value: 22852.75, change: 142.45, changePercent: 0.63, sparkline: [22700, 22710, 22725, 22705, 22740, 22780, 22820, 22852.75] },
  { name: 'SENSEX', value: 75170.15, change: 480.50, changePercent: 0.64, sparkline: [74600, 74650, 74720, 74680, 74800, 74950, 75050, 75170.15] },
  { name: 'BANK NIFTY', value: 49115.40, change: -45.10, changePercent: -0.09, sparkline: [49200, 49230, 49260, 49180, 49130, 49150, 49115.40] },
  { name: 'S&P 500', value: 5312.50, change: 34.20, changePercent: 0.65, sparkline: [5270, 5280, 5275, 5290, 5295, 5305, 5312.5] },
  { name: 'NASDAQ 100', value: 18805.20, change: 215.40, changePercent: 1.16, sparkline: [18550, 18580, 18620, 18650, 18710, 18780, 18805.2] },
  { name: 'NIKKEI 225', value: 38812.50, change: 345.15, changePercent: 0.90, sparkline: [38400, 38480, 38550, 38620, 38700, 38812.5] },
  { name: 'BTC / USD', value: 68420.00, change: 1850.00, changePercent: 2.78, sparkline: [66500, 66800, 67200, 67100, 67500, 68000, 68420] },
  { name: 'ETH / USD', value: 3835.50, change: 124.80, changePercent: 3.36, sparkline: [3710, 3720, 3760, 3740, 3790, 3835.5] }
];

export const INITIAL_NEWS: NewsItem[] = [
  { id: '1', title: 'FII flow into Indian markets surges to positive ₹4,500 Cr amid political clarity', source: 'Bloomberg Quint', time: '10m ago', sentiment: 'positive', category: 'Macro' },
  { id: '2', title: 'Nvidia introduces Blackwell Ultra chip variants; stock hits record highs in pre-market', source: 'Finnhub', time: '25m ago', sentiment: 'positive', category: 'Tech' },
  { id: '3', title: 'RBI panel debates potential rate cuts by Q4 2026 citing cooled consumer price index', source: 'Economic Times', time: '40m ago', sentiment: 'positive', category: 'Banking' },
  { id: '4', title: 'Crude Oil hovers near $82/bbl as OPEC+ maintains production cuts to Q3 end', source: 'Reuters', time: '1h ago', sentiment: 'neutral', category: 'Energy' },
  { id: '5', title: 'Regulator launches audit into high-debt PSU infrastructures; concerns spark select selling', source: 'Moneycontrol', time: '2h ago', sentiment: 'negative', category: 'PSU' },
  { id: '6', title: 'Apple strikes mega data-sovereignty server deal with TSMC for on-device Apple Intelligence AI', source: 'TechCrunch', time: '3h ago', sentiment: 'positive', category: 'International Tech' }
];

export const STOCKS_DATA: Stock[] = [
  // Banking Stocks
  {
    symbol: 'HDFCBANK',
    name: 'HDFC Bank Ltd',
    price: 1512.45,
    change: 12.85,
    changePercent: 0.86,
    exchange: 'NSE',
    category: 'Banking Stocks',
    marketCap: '₹11.51 Lakh Cr',
    volume: '15.4M',
    peRatio: 18.2,
    divYield: 1.25,
    roe: 16.8,
    debtToEquity: 1.15,
    revenueGrowth: 21.3,
    instHolding: 52.4,
    foreignHolding: 31.2,
    aiSignal: 'STRONG_BUY',
    aiScore: 89,
    support: 1480,
    resistance: 1545,
    rsi: 61,
    macd: 'Bullish Crossover',
    history: generateHistoricalData(1512.45),
    description: 'India\'s leading private sector bank, delivering full banking services including retail and commercial loans, wealth management, and transactional services.',
    swot: {
      strengths: ['Unrivaled distribution footprint', 'Industry-best Asset-Quality matrices', 'Post-merger scale advantages with parent HDFC'],
      weaknesses: ['Cost of funds marginally higher post-merger', 'High statutory liquidity ratio baggage'],
      opportunities: ['Deeper semi-urban and rural penetration', 'Cross-selling mortgages to existing liability base'],
      threats: ['Aggressive FinTech credit offerings', 'Tight systemic liquidity capping loan-to-deposit ratios']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 78500, profit: 16500 },
      { quarter: 'Q2FY26', revenue: 81200, profit: 16820 },
      { quarter: 'Q3FY26', revenue: 84100, profit: 17210 }
    ]
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank Ltd',
    price: 1125.80,
    change: -4.30,
    changePercent: -0.38,
    exchange: 'NSE',
    category: 'Banking Stocks',
    marketCap: '₹7.89 Lakh Cr',
    volume: '11.8M',
    peRatio: 17.1,
    divYield: 0.90,
    roe: 18.5,
    debtToEquity: 0.92,
    revenueGrowth: 18.4,
    instHolding: 46.8,
    foreignHolding: 42.5,
    aiSignal: 'HOLD',
    aiScore: 68,
    support: 1100,
    resistance: 1160,
    rsi: 49,
    macd: 'Slight Bearish Divergence',
    history: generateHistoricalData(1125.80),
    description: 'A leading private digital bank known for superior tech-led core banking profitability (NIMs) and robust domestic credit expansion protocols.',
    swot: {
      strengths: ['Highly scalable iMobile platform', 'Premium Net Interest Margins exceeding 4%', 'Zero residual legacy stress book'],
      weaknesses: ['Key leadership dependency risk', 'Fee income stream sensitive to secondary capitalization volatility'],
      opportunities: ['SME & Middle-Corporate credit ecosystem enhancement', 'Digital supply chain invoice factoring monetization'],
      threats: ['Strict regulator limits on co-branded digital alliances', 'Margin compression inside high-yield unsecured retail loans']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 42300, profit: 10200 },
      { quarter: 'Q2FY26', revenue: 44100, profit: 10550 },
      { quarter: 'Q3FY26', revenue: 45800, profit: 11050 }
    ]
  },

  // PSU Stocks
  {
    symbol: 'IREDA',
    name: 'Indian Renewable Energy Dev Agency',
    price: 218.40,
    change: 14.50,
    changePercent: 7.11,
    exchange: 'NSE',
    category: 'PSU Stocks',
    marketCap: '₹58,700 Cr',
    volume: '23.6M',
    peRatio: 46.1,
    divYield: 0.45,
    roe: 19.1,
    debtToEquity: 5.40,
    revenueGrowth: 34.2,
    instHolding: 24.1,
    foreignHolding: 8.8,
    aiSignal: 'STRONG_BUY',
    aiScore: 92,
    support: 198,
    resistance: 232,
    rsi: 74,
    macd: 'Accelerating Bullish Crossover',
    history: generateHistoricalData(218.40),
    description: 'A premium state-run non-banking financial institution dedicated explicitly to funding clean renewable energy installations, Green Hydrogen, and EV infrastructure.',
    swot: {
      strengths: ['Sovereign backing with low offshore borrowing costs', 'First-mover institutional status in renewable funding', 'Virtually zero defaults on renewable assets'],
      weaknesses: ['Hyper-concentrated sectoral exposure rules', 'Slightly complex long-duration leveraging profile'],
      opportunities: ['Structuring offshore dollar green-bond consortia', 'Massive upcoming state solar subsidy distributions'],
      threats: ['Private sector NBFC banks cutting interest rates', 'Rising cost of capital imports in microgrid assets']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 1480, profit: 340 },
      { quarter: 'Q2FY26', revenue: 1610, profit: 380 },
      { quarter: 'Q3FY26', revenue: 1820, profit: 425 }
    ]
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    price: 812.50,
    change: 8.10,
    changePercent: 1.01,
    exchange: 'NSE BSE',
    category: 'PSU Stocks',
    marketCap: '₹7.25 Lakh Cr',
    volume: '14.2M',
    peRatio: 11.2,
    divYield: 1.65,
    roe: 17.4,
    debtToEquity: 1.35,
    revenueGrowth: 15.6,
    instHolding: 38.6,
    foreignHolding: 12.1,
    aiSignal: 'BUY',
    aiScore: 82,
    support: 795,
    resistance: 840,
    rsi: 58,
    macd: 'Slightly Bullish',
    history: generateHistoricalData(812.50),
    description: 'India\'s state-owned banking behemoth, servicing over 450 million active citizen ledger databases with unmatched retail sovereign backing.',
    swot: {
      strengths: ['Sovereign deposit security status', 'Low-cost CASA deposit franchise', 'Strong credit underwriting technology modernizations'],
      weaknesses: ['Public obligation sector structural targets', 'Operating costs on legacy physical brick branches'],
      opportunities: ['Direct equity monetisation of mutual fund and life insurance arms', 'Leading digital YONO superbank database services'],
      threats: ['Intense asset yield wars in domestic agricultural finance', 'Increasing regulatory liquidity reserve margins']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 98100, profit: 14200 },
      { quarter: 'Q2FY26', revenue: 101400, profit: 14500 },
      { quarter: 'Q3FY26', revenue: 104500, profit: 15100 }
    ]
  },

  // IT Stocks
  {
    symbol: 'TCS',
    name: 'Tata Consultancy Services Ltd',
    price: 3810.15,
    change: -28.40,
    changePercent: -0.74,
    exchange: 'NSE',
    category: 'IT Stocks',
    marketCap: '₹13.85 Lakh Cr',
    volume: '2.4M',
    peRatio: 28.5,
    divYield: 1.31,
    roe: 48.2,
    debtToEquity: 0.05,
    revenueGrowth: 9.2,
    instHolding: 41.5,
    foreignHolding: 14.8,
    aiSignal: 'HOLD',
    aiScore: 61,
    support: 3740,
    resistance: 3950,
    rsi: 42,
    macd: 'Flat / Distribution Mode',
    history: generateHistoricalData(3810.15),
    description: 'India\'s largest multinational IT services provider, delivering reliable cognitive enterprise business transformations, ERP, and sovereign cloud infrastructure.',
    swot: {
      strengths: ['Extremely loyal blue-chip fortune-500 enterprise retention', 'Outstanding cash flow conversions and zero structural debt', 'Global leader in generative AI enterprise pilots'],
      weaknesses: ['Headwinds in high-margin North American financial consulting budgets', 'Relatively rigid onshore talent overhead costs'],
      opportunities: ['Converting sub-100m client relationships into billion-dollar multi-year transformational alliances', 'Commercializing custom carbon ledger accounting APIs'],
      threats: ['Open-source AI coding agents reducing raw manual service hour fee demands', 'Unpredictable visa processing rules in the European block']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 59300, profit: 11200 },
      { quarter: 'Q2FY26', revenue: 60500, profit: 11340 },
      { quarter: 'Q3FY26', revenue: 61200, profit: 11730 }
    ]
  },

  // Semiconductor/AI Stocks
  {
    symbol: 'NVDA',
    name: 'Nvidia Corp',
    price: 1045.30,
    change: 48.20,
    changePercent: 4.83,
    exchange: 'NASDAQ',
    category: 'AI Stocks',
    marketCap: '$2.56 Trillion',
    volume: '28.5M',
    peRatio: 72.4,
    divYield: 0.02,
    roe: 62.8,
    debtToEquity: 0.18,
    revenueGrowth: 115.4,
    instHolding: 68.2,
    foreignHolding: 21.5,
    aiSignal: 'STRONG_BUY',
    aiScore: 96,
    support: 990,
    resistance: 1080,
    rsi: 69,
    macd: 'Accelerating Momentum',
    history: generateHistoricalData(1045.30),
    description: 'The global chip pioneer of accelerated visual computing, powering AI neural networks, GPU architectures, Blackwell clusters, and cloud supercomputations.',
    swot: {
      strengths: ['Absolute market dominance (85%+) in high-capacity AI chips', 'Proprietary CUDA programming software ecosystem barrier', 'Extreme corporate pricing power'],
      weaknesses: ['Strict semiconductor fab outsourcing reliance on TSMC with geo-risk', 'High hardware cyclic dependency'],
      opportunities: ['In-house server networking visual fabric integration', 'Automotive neural self-driving sensor contracts'],
      threats: ['Internal AI computing chip initiatives by scale-customers Google & MSFT', 'U.S. government geo-export regulatory compliance constraints']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 26000, profit: 14800 },
      { quarter: 'Q2FY26', revenue: 30000, profit: 16600 },
      { quarter: 'Q3FY26', revenue: 33500, profit: 19100 }
    ]
  },
  {
    symbol: 'PLTR',
    name: 'Palantir Technologies',
    price: 44.15,
    change: 2.10,
    changePercent: 4.99,
    exchange: 'NYSE',
    category: 'AI Stocks',
    marketCap: '$98B',
    volume: '45.1M',
    peRatio: 84.5,
    divYield: 0.00,
    roe: 14.2,
    debtToEquity: 0.01,
    revenueGrowth: 21.8,
    instHolding: 44.6,
    foreignHolding: 11.2,
    aiSignal: 'BUY',
    aiScore: 84,
    support: 40.5,
    resistance: 46.2,
    rsi: 65,
    macd: 'Bullish Crossover',
    history: generateHistoricalData(44.15),
    description: 'The world\'s most robust high-stakes military and corporate ontology platform specializing in real-time edge processing and autonomous targeting systems.',
    swot: {
      strengths: ['Extremely sticky long-term defense intelligence contracts', 'Foundry AIP platform translating data models to LLM steps', 'Perfect balance sheet with zero debt'],
      weaknesses: ['Long business sales cycle in public healthcare and non-government arenas', 'Relatively premium price-to-sales ratios'],
      opportunities: ['Converting manufacturing supply chains to ontology graphs', 'Scaling smart autonomous weapon software suites'],
      threats: ['Public outcry over data monitoring concerns', 'Competition from specialized cloud native systems']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 630, profit: 105 },
      { quarter: 'Q2FY26', revenue: 678, profit: 115 },
      { quarter: 'Q3FY26', revenue: 725, profit: 128 }
    ]
  },

  // Defence Stocks
  {
    symbol: 'HAL',
    name: 'Hindustan Aeronautics Limited',
    price: 4125.60,
    change: 142.20,
    changePercent: 3.57,
    exchange: 'NSE',
    category: 'Defence Stocks',
    marketCap: '₹2.76 Lakh Cr',
    volume: '1.2M',
    peRatio: 36.4,
    divYield: 0.65,
    roe: 24.5,
    debtToEquity: 0.02,
    revenueGrowth: 18.2,
    instHolding: 14.5,
    foreignHolding: 12.8,
    aiSignal: 'STRONG_BUY',
    aiScore: 91,
    support: 3950,
    resistance: 4230,
    rsi: 68,
    macd: 'Strong Bullish Structure',
    history: generateHistoricalData(4125.60),
    description: 'India\'s state-owned aviation builder which designs, manufactures, and maintains supersonic jet fighters, battle helicopters, and complex space propulsion assets.',
    swot: {
      strengths: ['Exclusive builder of sovereign LCA Tejas and battle helicopters', 'Immense order backlog stretching over 7 years of production capacity', 'Massive state integration with Space missions'],
      weaknesses: ['Outsourced supply dependency on foreign suppliers for jet engines (GE)', 'Moderate turn-around times on assembly-line scaling'],
      opportunities: ['Offshore exports of combat helicopters to Southeast Asian nations', 'Expansion into state satellite structures'],
      threats: ['Sudden budget priority re-allocations inside government spending', 'Entering private corporate defense manufacturing partnerships']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 5900, profit: 1210 },
      { quarter: 'Q2FY26', revenue: 6200, profit: 1340 },
      { quarter: 'Q3FY26', revenue: 6850, profit: 1480 }
    ]
  },

  // EV & Auto Stocks
  {
    symbol: 'TSLA',
    name: 'Tesla Inc',
    price: 178.60,
    change: -5.40,
    changePercent: -2.93,
    exchange: 'NASDAQ',
    category: 'EV Stocks',
    marketCap: '$570B',
    volume: '84.2M',
    peRatio: 51.5,
    divYield: 0.00,
    roe: 18.2,
    debtToEquity: 0.07,
    revenueGrowth: 8.4,
    instHolding: 42.1,
    foreignHolding: 19.4,
    aiSignal: 'SELL',
    aiScore: 41,
    support: 170,
    resistance: 195,
    rsi: 38,
    macd: 'Bearish Momentum Building',
    history: generateHistoricalData(178.60),
    description: 'Electric vehicle and clean battery storage pioneer pushing self-driving FSD networks, Dojo supercomputers, and clean structural solar panels.',
    swot: {
      strengths: ['Unrivaled global supercharger fast-charging grid', 'Highest production yield margins in high-rate assembly lines', 'FSD video-guided neural networks dataset capacity'],
      weaknesses: ['Weakening buyer margins amid price cutting', 'Uncertain low-cost next-gen model timelines'],
      opportunities: ['Licensing Full Self-Driving software to multi-brand automakers', 'Megapack utility grid battery expansions globally'],
      threats: ['Hyperactive product competition from Chinese EV firms (BYD)', 'Intense battery mineral pricing friction']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 21300, profit: 1120 },
      { quarter: 'Q2FY26', revenue: 22800, profit: 1250 },
      { quarter: 'Q3FY26', revenue: 23400, profit: 1040 }
    ]
  },
  {
    symbol: 'TATAMOTORS',
    name: 'Tata Motors Limited',
    price: 945.80,
    change: 11.20,
    changePercent: 1.20,
    exchange: 'NSE',
    category: 'EV Stocks',
    marketCap: '₹3.14 Lakh Cr',
    volume: '9.8M',
    peRatio: 16.5,
    divYield: 0.84,
    roe: 22.4,
    debtToEquity: 0.48,
    revenueGrowth: 22.5,
    instHolding: 18.2,
    foreignHolding: 19.1,
    aiSignal: 'BUY',
    aiScore: 81,
    support: 920,
    resistance: 980,
    rsi: 54,
    macd: 'Consolidation / Turning positive',
    history: generateHistoricalData(945.80),
    description: 'The pre-eminent domestic car manufacturer driving India\'s EV transport shift alongside luxury international Jaguar Land Rover brands.',
    swot: {
      strengths: ['Near-exclusive 70%+ market share in domestic passenger electric vehicles', 'Strong turnaround and cash generation in high-margin JLR models', 'Widespread nationwide charging alliance networks'],
      weaknesses: ['Sensitive cargo logistics margins linked to international shipping rates', 'Highly leverage-dependent subsidiary structures'],
      opportunities: ['Splitting commercial vehicles and passenger cars into two separate listed entities', 'Converting corporate taxi transport fleets into EV models'],
      threats: ['Incoming EV models from foreign vehicle producers to Indian shores', 'Fluctuations in core lithium and copper raw import pricing']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 105100, profit: 5400 },
      { quarter: 'Q2FY26', revenue: 108400, profit: 5800 },
      { quarter: 'Q3FY26', revenue: 110600, profit: 6120 }
    ]
  },

  // Cryptos
  {
    symbol: 'BTC',
    name: 'Bitcoin (Digital Gold)',
    price: 68420.00,
    change: 1850.00,
    changePercent: 2.78,
    exchange: 'Crypto Exchange',
    category: 'Crypto Assets',
    marketCap: '$1.34 Trillion',
    volume: '24.5B',
    peRatio: 0,
    divYield: 0,
    roe: 0,
    debtToEquity: 0,
    revenueGrowth: 41.2,
    instHolding: 15.6,
    foreignHolding: 84.4,
    aiSignal: 'BUY',
    aiScore: 78,
    support: 65000,
    resistance: 71000,
    rsi: 62,
    macd: 'Bullish Continuation',
    history: generateHistoricalData(68420.00),
    description: 'The decentralized sovereign consensus registry token, operating as digital gold and inflation hedge through cryptographic energy proof-of-work protocols.',
    swot: {
      strengths: ['Absolute global decentralized ledger security', 'First-mover dominance and sovereign asset status', 'Strict hard-coded 21 million absolute issuance limit'],
      weaknesses: ['Requires high global electrical hashing consumption', 'Slightly constrained instant native blockchain transaction limits'],
      opportunities: ['Widespread adoption inside capital ETFs and national state treasuries', 'L2 Lightning networks and Bitcoin smart contract additions'],
      threats: ['Coordinated legislative oversight bans inside foreign jurisdictions', 'Severe volatility matching speculative stock markets']
    },
    quarterlyResults: [
      { quarter: 'Q1FY26', revenue: 0, profit: 0 },
      { quarter: 'Q2FY26', revenue: 0, profit: 0 },
      { quarter: 'Q3FY26', revenue: 0, profit: 0 }
    ]
  }
];
