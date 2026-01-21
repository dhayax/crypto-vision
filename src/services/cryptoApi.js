// Crypto API service using CoinGecko free API
const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Simple in-memory cache with expiration
const cache = new Map();
const CACHE_DURATION = 10000; // 10 seconds for faster updates

const getCached = (key) => {
  const item = cache.get(key);
  if (item && Date.now() - item.timestamp < CACHE_DURATION) {
    return item.data;
  }
  return null;
};

const setCache = (key, data) => {
  cache.set(key, { data, timestamp: Date.now() });
};

// Rate limiting
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 800; // 0.8 seconds between requests for faster updates

const waitForRateLimit = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  lastRequestTime = Date.now();
};

export const searchCoins = async (query) => {
  if (!query || query.length < 2) return [];
  
  const cacheKey = `search_${query.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    await waitForRateLimit();
    const response = await fetch(`${COINGECKO_API}/search?query=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('Failed to search coins');
    const data = await response.json();
    const results = data.coins?.slice(0, 20).map(coin => ({
      id: coin.id,
      symbol: coin.symbol.toUpperCase(),
      name: coin.name,
      thumb: coin.thumb,
      marketCapRank: coin.market_cap_rank
    })) || [];
    setCache(cacheKey, results);
    return results;
  } catch (error) {
    console.error('Error searching coins:', error);
    return [];
  }
};

export const fetchCryptoData = async (coinId = 'bitcoin') => {
  const cacheKey = `crypto_${coinId}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    await waitForRateLimit();
    const response = await fetch(
      `${COINGECKO_API}/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false`
    );
    if (!response.ok) throw new Error('Failed to fetch crypto data');
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error fetching crypto data:', error);
    return null;
  }
};

export const fetchCryptoPrices = async (coinIds = ['bitcoin', 'ethereum', 'solana', 'cardano', 'ripple']) => {
  const cacheKey = `prices_${coinIds.join(',')}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    await waitForRateLimit();
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=${coinIds.join(',')}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`
    );
    if (!response.ok) throw new Error('Failed to fetch prices');
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error fetching prices:', error);
    return null;
  }
};

export const fetchHistoricalData = async (coinId = 'bitcoin', days = 7) => {
  const cacheKey = `historical_${coinId}_${days}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    await waitForRateLimit();
    const response = await fetch(
      `${COINGECKO_API}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
    );
    if (!response.ok) throw new Error('Failed to fetch historical data');
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error fetching historical data:', error);
    return null;
  }
};

export const fetchTrendingCoins = async () => {
  const cacheKey = 'trending';
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    await waitForRateLimit();
    const response = await fetch(`${COINGECKO_API}/search/trending`);
    if (!response.ok) throw new Error('Failed to fetch trending');
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error fetching trending:', error);
    return null;
  }
};

// Live News API using multiple free sources
const NEWS_SOURCES = [
  'https://min-api.cryptocompare.com/data/v2/news/?lang=EN&sortOrder=popular',
  'https://min-api.cryptocompare.com/data/v2/news/?lang=EN&sortOrder=latest'
];

let newsCache = {
  data: [],
  lastFetch: 0
};
const NEWS_CACHE_DURATION = 60000; // 1 minute

export const fetchLiveNews = async () => {
  // Return cached if fresh
  if (Date.now() - newsCache.lastFetch < NEWS_CACHE_DURATION && newsCache.data.length > 0) {
    return newsCache.data;
  }

  try {
    const response = await fetch(NEWS_SOURCES[0]);
    if (!response.ok) throw new Error('Failed to fetch news');
    const data = await response.json();
    
    if (data.Data && Array.isArray(data.Data)) {
      const news = data.Data.slice(0, 30).map((item, index) => ({
        id: item.id || `news_${Date.now()}_${index}`,
        title: item.title,
        summary: item.body?.slice(0, 200) + '...' || item.title,
        content: item.body || item.title,
        image: item.imageurl || 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800',
        source: item.source_info?.name || item.source || 'CryptoNews',
        author: item.source_info?.name || 'Staff Writer',
        date: new Date(item.published_on * 1000).toISOString(),
        url: item.url || item.guid,
        category: item.categories?.split('|')[0] || 'Market',
        sentiment: analyzeSentiment(item.title + ' ' + (item.body || '')),
        affectedCoins: extractCoins(item.title + ' ' + (item.body || '')),
        volatilityWarning: (item.title + ' ' + (item.body || '')).toLowerCase().includes('crash') || 
                          (item.title + ' ' + (item.body || '')).toLowerCase().includes('hack'),
        featured: index < 2
      }));
      
      newsCache = {
        data: news,
        lastFetch: Date.now()
      };
      
      return news;
    }
    
    return fallbackNews;
  } catch (error) {
    console.error('Error fetching live news:', error);
    return fallbackNews;
  }
};

// Analyze sentiment from text
const analyzeSentiment = (text) => {
  const lowerText = text.toLowerCase();
  const bullishWords = ['surge', 'rally', 'bullish', 'gain', 'rise', 'soar', 'breakout', 'all-time high', 'adoption', 'upgrade', 'partnership', 'integration', 'approved', 'institutional'];
  const bearishWords = ['crash', 'drop', 'bearish', 'fall', 'decline', 'plunge', 'hack', 'scam', 'fraud', 'ban', 'restriction', 'lawsuit', 'investigation', 'concern'];
  
  let bullishScore = 0;
  let bearishScore = 0;
  
  bullishWords.forEach(word => {
    if (lowerText.includes(word)) bullishScore++;
  });
  
  bearishWords.forEach(word => {
    if (lowerText.includes(word)) bearishScore++;
  });
  
  if (bullishScore > bearishScore) return 'bullish';
  if (bearishScore > bullishScore) return 'bearish';
  return 'neutral';
};

// Extract mentioned coins from text
const extractCoins = (text) => {
  const coinPatterns = [
    { pattern: /bitcoin|btc/gi, symbol: 'BTC' },
    { pattern: /ethereum|eth/gi, symbol: 'ETH' },
    { pattern: /solana|sol/gi, symbol: 'SOL' },
    { pattern: /cardano|ada/gi, symbol: 'ADA' },
    { pattern: /ripple|xrp/gi, symbol: 'XRP' },
    { pattern: /dogecoin|doge/gi, symbol: 'DOGE' },
    { pattern: /polkadot|dot/gi, symbol: 'DOT' },
    { pattern: /avalanche|avax/gi, symbol: 'AVAX' },
    { pattern: /chainlink|link/gi, symbol: 'LINK' },
    { pattern: /polygon|matic/gi, symbol: 'MATIC' }
  ];
  
  const found = new Set();
  coinPatterns.forEach(({ pattern, symbol }) => {
    if (pattern.test(text)) found.add(symbol);
  });
  
  return found.size > 0 ? Array.from(found).slice(0, 3) : ['BTC'];
};

// Fallback news in case API fails
const fallbackNews = [
  {
    id: 1,
    title: "Bitcoin Market Shows Strong Momentum as Institutional Interest Grows",
    summary: "Major financial institutions continue to show increasing interest in cryptocurrency investments.",
    content: "Major financial institutions are increasing their Bitcoin holdings, signaling renewed confidence in the cryptocurrency market. Several factors are contributing to this bullish momentum including macroeconomic conditions and Bitcoin's fixed supply.",
    image: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800",
    source: "CryptoInsider",
    author: "Staff Writer",
    date: new Date().toISOString(),
    url: "https://www.coindesk.com",
    category: "Market Analysis",
    sentiment: "bullish",
    affectedCoins: ["BTC", "ETH"],
    volatilityWarning: false,
    featured: true
  }
];

export const getNewsById = async (id) => {
  const news = await fetchLiveNews();
  return news.find(item => item.id.toString() === id.toString());
};

export const getFeaturedNews = async () => {
  const news = await fetchLiveNews();
  return news.filter(item => item.featured);
};

export const getLatestNews = async () => {
  const news = await fetchLiveNews();
  return [...news].sort((a, b) => new Date(b.date) - new Date(a.date));
};
