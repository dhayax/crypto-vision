import { useState, useEffect, useCallback } from 'react';
import { fetchCryptoPrices, fetchHistoricalData, searchCoins } from '../services/cryptoApi';
import { generatePrediction, generateChartData } from '../services/predictionEngine';

const DEFAULT_COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' }
];

export const useCryptoData = (selectedCoin = 'bitcoin', timeframe = '1h') => {
  const [coins, setCoins] = useState(DEFAULT_COINS);
  const [prices, setPrices] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [lastCoin, setLastCoin] = useState(selectedCoin);

  // Reset state when coin changes
  useEffect(() => {
    if (selectedCoin !== lastCoin) {
      setHistoricalData(null);
      setPrediction(null);
      setChartData([]);
      setLoading(true);
      setLastCoin(selectedCoin);
    }
  }, [selectedCoin, lastCoin]);

  const fetchData = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    }
    setError(null);
    
    try {
      // Fetch current prices for tracked coins
      const coinIds = coins.map(c => c.id);
      if (!coinIds.includes(selectedCoin)) {
        coinIds.push(selectedCoin);
      }
      
      const priceData = await fetchCryptoPrices(coinIds);
      if (priceData) {
        setPrices(priceData);
      }
      
      // Fetch historical data for selected coin
      const days = timeframe === '15m' ? 1 : 7;
      const historical = await fetchHistoricalData(selectedCoin, days);
      
      if (historical && historical.prices && historical.prices.length > 0) {
        setHistoricalData(historical);
        
        // Generate prediction
        const pred = generatePrediction(historical, timeframe);
        setPrediction(pred);
        
        // Generate chart data
        if (pred) {
          const chart = generateChartData(historical, pred);
          setChartData(chart);
        }
        
        setRetryCount(0); // Reset retry count on success
      } else if (retryCount < 3) {
        // Retry after delay if no data
        setRetryCount(prev => prev + 1);
        setTimeout(() => fetchData(isInitial), 2000);
      }
    } catch (err) {
      setError(err.message);
      if (retryCount < 3) {
        setRetryCount(prev => prev + 1);
        setTimeout(() => fetchData(isInitial), 3000);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedCoin, timeframe, coins, retryCount]);

  useEffect(() => {
    fetchData(true);
    
    // Refresh data every 15 seconds for live updates
    const interval = setInterval(() => fetchData(false), 15000);
    return () => clearInterval(interval);
  }, [selectedCoin, timeframe]);

  const addCoin = useCallback((coin) => {
    setCoins(prev => {
      if (prev.find(c => c.id === coin.id)) return prev;
      return [...prev, { id: coin.id, symbol: coin.symbol, name: coin.name }];
    });
  }, []);

  const removeCoin = useCallback((coinId) => {
    setCoins(prev => prev.filter(c => c.id !== coinId));
  }, []);

  const search = useCallback(async (query) => {
    return await searchCoins(query);
  }, []);

  return {
    coins,
    prices,
    historicalData,
    prediction,
    chartData,
    loading,
    error,
    addCoin,
    removeCoin,
    searchCoins: search,
    refetch: fetchData
  };
};

// Hook for live news
export const useLiveNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async () => {
    try {
      const { fetchLiveNews } = await import('../services/cryptoApi');
      const data = await fetchLiveNews();
      setNews(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
    
    // Refresh news every 2 minutes
    const interval = setInterval(fetchNews, 120000);
    return () => clearInterval(interval);
  }, [fetchNews]);

  return { news, loading, error, refetch: fetchNews };
};
