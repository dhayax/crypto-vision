// AI-Assisted Prediction Logic (Client-Side)
// This implements basic technical analysis for educational purposes

/**
 * Calculate Simple Moving Average
 */
export const calculateSMA = (prices, period) => {
  if (prices.length < period) return null;
  const sum = prices.slice(-period).reduce((a, b) => a + b, 0);
  return sum / period;
};

/**
 * Calculate Exponential Moving Average
 */
export const calculateEMA = (prices, period) => {
  if (prices.length < period) return null;
  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;
  
  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }
  return ema;
};

/**
 * Calculate Relative Strength Index (RSI)
 */
export const calculateRSI = (prices, period = 14) => {
  if (prices.length < period + 1) return 50; // Neutral default
  
  const changes = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }
  
  const gains = changes.map(c => c > 0 ? c : 0);
  const losses = changes.map(c => c < 0 ? Math.abs(c) : 0);
  
  const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period;
  
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

/**
 * Calculate MACD
 */
export const calculateMACD = (prices) => {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  
  if (!ema12 || !ema26) return { macd: 0, signal: 0, histogram: 0 };
  
  const macd = ema12 - ema26;
  // Simplified signal line calculation
  const signal = macd * 0.85;
  const histogram = macd - signal;
  
  return { macd, signal, histogram };
};

/**
 * Calculate momentum
 */
export const calculateMomentum = (prices, period = 10) => {
  if (prices.length < period) return 0;
  const current = prices[prices.length - 1];
  const past = prices[prices.length - period];
  return ((current - past) / past) * 100;
};

/**
 * Calculate volatility (standard deviation)
 */
export const calculateVolatility = (prices) => {
  if (prices.length < 2) return 0;
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const squaredDiffs = prices.map(p => Math.pow(p - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / prices.length;
  return Math.sqrt(variance);
};

/**
 * Calculate trend direction
 */
export const calculateTrend = (prices) => {
  const sma7 = calculateSMA(prices, 7);
  const sma21 = calculateSMA(prices, 21);
  const currentPrice = prices[prices.length - 1];
  
  if (!sma7 || !sma21) return 'neutral';
  
  // Golden cross / Death cross analysis
  if (sma7 > sma21 && currentPrice > sma7) return 'bullish';
  if (sma7 < sma21 && currentPrice < sma7) return 'bearish';
  return 'neutral';
};

/**
 * Generate price prediction
 * This is a simplified model for educational purposes
 */
export const generatePrediction = (historicalData, timeframe = '1h') => {
  if (!historicalData || !historicalData.prices || historicalData.prices.length < 50) {
    return null;
  }
  
  const prices = historicalData.prices.map(p => p[1]);
  const currentPrice = prices[prices.length - 1];
  
  // Calculate indicators
  const sma20 = calculateSMA(prices, 20);
  const sma50 = calculateSMA(prices, 50);
  const ema12 = calculateEMA(prices, 12);
  const rsi = calculateRSI(prices);
  const momentum = calculateMomentum(prices);
  const macd = calculateMACD(prices);
  const volatility = calculateVolatility(prices.slice(-20));
  const volatilityPercent = (volatility / currentPrice) * 100;
  
  // Trend analysis
  const trend = calculateTrend(prices);
  
  // Calculate signals
  let bullishSignals = 0;
  let bearishSignals = 0;
  
  // Moving average signals
  if (ema12 > sma20) bullishSignals++;
  else bearishSignals++;
  
  if (sma20 > sma50) bullishSignals++;
  else bearishSignals++;
  
  // RSI signals
  if (rsi > 50 && rsi < 70) bullishSignals++;
  else if (rsi < 50 && rsi > 30) bearishSignals++;
  else if (rsi >= 70) bearishSignals += 0.5; // Overbought
  else if (rsi <= 30) bullishSignals += 0.5; // Oversold
  
  // MACD signals
  if (macd.histogram > 0) bullishSignals++;
  else bearishSignals++;
  
  // Momentum signals
  if (momentum > 0) bullishSignals++;
  else bearishSignals++;
  
  // Calculate prediction
  const totalSignals = bullishSignals + bearishSignals;
  const bullishRatio = bullishSignals / totalSignals;
  
  // Predict price change percentage based on signals
  let predictedChangePercent;
  const baseChange = Math.min(volatilityPercent * 0.5, 3); // Cap at 3%
  
  if (bullishRatio > 0.6) {
    predictedChangePercent = baseChange * (bullishRatio - 0.5);
  } else if (bullishRatio < 0.4) {
    predictedChangePercent = -baseChange * (0.5 - bullishRatio);
  } else {
    predictedChangePercent = (bullishRatio - 0.5) * baseChange * 0.5;
  }
  
  // Adjust for timeframe
  const timeframeMultiplier = timeframe === '15m' ? 0.3 : 1;
  predictedChangePercent *= timeframeMultiplier;
  
  const predictedPrice = currentPrice * (1 + predictedChangePercent / 100);
  
  // Calculate confidence
  let confidence;
  if (Math.abs(bullishRatio - 0.5) > 0.3 && volatilityPercent < 5) {
    confidence = 'high';
  } else if (Math.abs(bullishRatio - 0.5) > 0.15) {
    confidence = 'medium';
  } else {
    confidence = 'low';
  }
  
  return {
    currentPrice,
    predictedPrice,
    predictedChange: predictedPrice - currentPrice,
    predictedChangePercent,
    trend: bullishRatio > 0.55 ? 'bullish' : bullishRatio < 0.45 ? 'bearish' : 'neutral',
    confidence,
    indicators: {
      sma20,
      sma50,
      ema12,
      rsi,
      momentum,
      macd,
      volatility: volatilityPercent
    },
    signals: {
      bullish: bullishSignals,
      bearish: bearishSignals,
      total: totalSignals
    },
    timeframe
  };
};

/**
 * Generate long-term predictions (weekly, monthly, yearly)
 * Note: These are extrapolations based on current trends - accuracy decreases with time horizon
 */
export const generateLongTermPredictions = (prediction) => {
  if (!prediction) return null;
  
  const { currentPrice, indicators, signals, trend } = prediction;
  const bullishRatio = signals.bullish / signals.total;
  const volatility = indicators.volatility;
  
  // Base trend factor from short-term analysis
  const trendFactor = trend === 'bullish' ? 1 : trend === 'bearish' ? -1 : 0;
  
  // Weekly prediction (7 days) - moderate confidence
  const weeklyChange = trendFactor * Math.min(volatility * 2, 8) * (bullishRatio > 0.5 ? 1 : -1);
  const weeklyPrice = currentPrice * (1 + weeklyChange / 100);
  
  // Monthly prediction (30 days) - lower confidence
  const monthlyChange = trendFactor * Math.min(volatility * 5, 25) * (bullishRatio > 0.5 ? 1 : -1);
  const monthlyPrice = currentPrice * (1 + monthlyChange / 100);
  
  // 3-Month prediction - speculative
  const threeMonthChange = monthlyChange * 2.5;
  const threeMonthPrice = currentPrice * (1 + threeMonthChange / 100);
  
  // 6-Month prediction - highly speculative
  const sixMonthChange = monthlyChange * 4;
  const sixMonthPrice = currentPrice * (1 + sixMonthChange / 100);
  
  // Yearly prediction - very speculative (based on momentum continuation)
  const yearlyChange = monthlyChange * 6;
  const yearlyPrice = currentPrice * (1 + yearlyChange / 100);
  
  // Calculate confidence levels based on time horizon
  const getConfidence = (period) => {
    if (period === 'week') return volatility < 3 ? 'medium' : 'low';
    if (period === 'month') return 'low';
    return 'very low';
  };
  
  return {
    weekly: {
      price: weeklyPrice,
      change: weeklyChange,
      confidence: getConfidence('week'),
      period: '7 days'
    },
    monthly: {
      price: monthlyPrice,
      change: monthlyChange,
      confidence: getConfidence('month'),
      period: '30 days'
    },
    threeMonth: {
      price: threeMonthPrice,
      change: threeMonthChange,
      confidence: getConfidence('quarter'),
      period: '3 months'
    },
    sixMonth: {
      price: sixMonthPrice,
      change: sixMonthChange,
      confidence: getConfidence('halfYear'),
      period: '6 months'
    },
    yearly: {
      price: yearlyPrice,
      change: yearlyChange,
      confidence: getConfidence('year'),
      period: '1 year'
    }
  };
};

/**
 * Generate chart data with predictions
 * Fixed to ensure prediction line connects properly
 */
export const generateChartData = (historicalData, prediction) => {
  if (!historicalData || !historicalData.prices) return [];
  
  // Take last portion of historical data for cleaner chart
  const dataPoints = historicalData.prices.slice(-48); // Last 48 data points
  
  const chartData = dataPoints.map((p) => ({
    timestamp: p[0],
    date: new Date(p[0]).toLocaleDateString(),
    time: new Date(p[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    price: p[1],
    predicted: null, // No prediction for historical points
    type: 'historical'
  }));
  
  // Add predicted points that connect from the last historical price
  if (prediction && chartData.length > 0) {
    const lastPoint = chartData[chartData.length - 1];
    const lastTimestamp = lastPoint.timestamp;
    const interval = prediction.timeframe === '15m' ? 15 * 60 * 1000 : 60 * 60 * 1000;
    
    // Update the last historical point to also have a predicted value (connection point)
    chartData[chartData.length - 1] = {
      ...lastPoint,
      predicted: prediction.currentPrice, // Start prediction line from current price
      type: 'transition'
    };
    
    // Add intermediate prediction points for smoother line
    const midTimestamp = lastTimestamp + (interval / 2);
    const midPrice = (prediction.currentPrice + prediction.predictedPrice) / 2;
    
    chartData.push({
      timestamp: midTimestamp,
      date: new Date(midTimestamp).toLocaleDateString(),
      time: new Date(midTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      price: null, // No historical price for future points
      predicted: midPrice,
      type: 'prediction'
    });
    
    // Add final prediction point
    const predictionTimestamp = lastTimestamp + interval;
    chartData.push({
      timestamp: predictionTimestamp,
      date: new Date(predictionTimestamp).toLocaleDateString(),
      time: new Date(predictionTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      price: null, // No historical price for future points
      predicted: prediction.predictedPrice,
      type: 'prediction'
    });
  }
  
  return chartData;
};
