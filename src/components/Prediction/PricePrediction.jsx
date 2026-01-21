import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Activity,
  Target,
  BarChart3,
  AlertCircle,
  X,
  RefreshCw
} from 'lucide-react';
import { useCryptoData } from '../../hooks/useCryptoData';
import { useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import CoinSearch from './CoinSearch';

const formatPrice = (price) => {
  if (!price) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: price < 1 ? 6 : 2
  }).format(price);
};

const formatPercent = (percent) => {
  if (!percent && percent !== 0) return '0.00%';
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
};

const PricePrediction = () => {
  const [selectedCoin, setSelectedCoin] = useState('bitcoin');
  const [timeframe, setTimeframe] = useState('1h');
  const { coins, prices, prediction, loading, error, addCoin, removeCoin, refetch } = useCryptoData(selectedCoin, timeframe);

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'bullish':
        return <TrendingUp className="h-5 w-5" />;
      case 'bearish':
        return <TrendingDown className="h-5 w-5" />;
      default:
        return <Minus className="h-5 w-5" />;
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'bullish':
        return 'text-success';
      case 'bearish':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  const getConfidenceBadge = (confidence) => {
    const colors = {
      high: 'bg-success/10 text-success border-success/20',
      medium: 'bg-warning/10 text-warning border-warning/20',
      low: 'bg-muted text-muted-foreground border-border'
    };
    return colors[confidence] || colors.low;
  };

  const selectedCoinData = coins.find(c => c.id === selectedCoin) || { name: selectedCoin };

  const handleSelectCoin = (coin) => {
    addCoin(coin);
    setSelectedCoin(coin.id);
  };

  const handleRemoveCoin = (e, coinId) => {
    e.stopPropagation();
    if (coins.length > 1) {
      removeCoin(coinId);
      if (selectedCoin === coinId) {
        setSelectedCoin(coins.find(c => c.id !== coinId)?.id || 'bitcoin');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <CoinSearch 
        onSelectCoin={handleSelectCoin}
        onAddCoin={addCoin}
        currentCoins={coins}
      />

      {/* Coin Selector */}
      <div className="flex flex-wrap gap-2">
        {coins.map((coin) => {
          const coinPrice = prices?.[coin.id];
          const change24h = coinPrice?.usd_24h_change;
          const isSelected = selectedCoin === coin.id;
          
          return (
            <motion.button
              key={coin.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedCoin(coin.id)}
              className={`relative flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                isSelected 
                  ? 'bg-primary/10 border-primary/50 shadow-lg' 
                  : 'bg-card border-border hover:border-primary/30'
              }`}
            >
              {coins.length > 1 && (
                <button
                  onClick={(e) => handleRemoveCoin(e, coin.id)}
                  className="absolute -top-1 -right-1 p-0.5 rounded-full bg-muted hover:bg-destructive/20 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{coin.symbol}</span>
                  {coinPrice && (
                    <span className={`text-xs ${change24h >= 0 ? 'text-success' : 'text-destructive'}`}>
                      {formatPercent(change24h)}
                    </span>
                  )}
                </div>
                {coinPrice && (
                  <span className="text-sm text-muted-foreground">
                    {formatPrice(coinPrice.usd)}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Timeframe Selector */}
      <div className="flex items-center gap-2">
        <Button
          variant={timeframe === '15m' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTimeframe('15m')}
        >
          15 min
        </Button>
        <Button
          variant={timeframe === '1h' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTimeframe('1h')}
        >
          1 hour
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={refetch}
          className="ml-auto"
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Refresh
        </Button>
      </div>

      {/* Prediction Card */}
      {loading ? (
        <div className="glass-card p-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="glass-card p-6 text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">Unable to load prediction data. Please try again.</p>
          <Button onClick={refetch} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      ) : prediction ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-2xl font-bold capitalize">{selectedCoinData?.name || selectedCoin} Prediction</h3>
              <p className="text-sm text-muted-foreground">
                {timeframe === '15m' ? '15-minute' : '1-hour'} forecast
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={getConfidenceBadge(prediction.confidence)}>
                {prediction.confidence.toUpperCase()} CONFIDENCE
              </Badge>
              <Badge 
                variant="outline" 
                className={`${getTrendColor(prediction.trend)} bg-current/10 border-current/20`}
              >
                {getTrendIcon(prediction.trend)}
                <span className="ml-1 capitalize">{prediction.trend}</span>
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Current Price */}
            <div className="p-4 rounded-xl bg-muted/50 overflow-hidden">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Activity className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs font-medium uppercase">Current</span>
              </div>
              <p className="text-lg md:text-xl font-bold font-mono truncate">
                {formatPrice(prediction.currentPrice)}
              </p>
            </div>

            {/* Predicted Price */}
            <div className={`p-4 rounded-xl overflow-hidden ${
              prediction.trend === 'bullish' 
                ? 'bg-success/10' 
                : prediction.trend === 'bearish' 
                  ? 'bg-destructive/10' 
                  : 'bg-muted/50'
            }`}>
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Target className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs font-medium uppercase">Predicted</span>
              </div>
              <p className={`text-lg md:text-xl font-bold font-mono truncate ${getTrendColor(prediction.trend)}`}>
                {formatPrice(prediction.predictedPrice)}
              </p>
            </div>

            {/* Change */}
            <div className="p-4 rounded-xl bg-muted/50 overflow-hidden">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <BarChart3 className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs font-medium uppercase">Change</span>
              </div>
              <p className={`text-lg md:text-xl font-bold font-mono truncate ${getTrendColor(prediction.trend)}`}>
                {formatPercent(prediction.predictedChangePercent)}
              </p>
            </div>

            {/* RSI */}
            <div className="p-4 rounded-xl bg-muted/50 overflow-hidden">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Activity className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs font-medium uppercase">RSI</span>
              </div>
              <p className="text-lg md:text-xl font-bold font-mono">
                {prediction.indicators.rsi.toFixed(1)}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {prediction.indicators.rsi > 70 ? 'Overbought' : prediction.indicators.rsi < 30 ? 'Oversold' : 'Neutral'}
              </p>
            </div>
          </div>

          {/* Indicators Summary */}
          <div className="mt-6 pt-6 border-t border-border">
            <h4 className="text-sm font-medium mb-3">Technical Indicators</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">SMA 20</span>
                <p className="font-mono">{formatPrice(prediction.indicators.sma20)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">SMA 50</span>
                <p className="font-mono">{formatPrice(prediction.indicators.sma50)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">EMA 12</span>
                <p className="font-mono">{formatPrice(prediction.indicators.ema12)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Momentum</span>
                <p className={`font-mono ${prediction.indicators.momentum >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {formatPercent(prediction.indicators.momentum)}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Volatility</span>
                <p className="font-mono">{prediction.indicators.volatility.toFixed(2)}%</p>
              </div>
            </div>
          </div>

          {/* Signal Strength */}
          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Signal Strength</span>
              <span>
                <span className="text-success">{prediction.signals.bullish.toFixed(1)}</span>
                <span className="text-muted-foreground"> / </span>
                <span className="text-destructive">{prediction.signals.bearish.toFixed(1)}</span>
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden flex">
              <div 
                className="bg-success h-full transition-all"
                style={{ width: `${(prediction.signals.bullish / prediction.signals.total) * 100}%` }}
              />
              <div 
                className="bg-destructive h-full transition-all"
                style={{ width: `${(prediction.signals.bearish / prediction.signals.total) * 100}%` }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}

      {/* Disclaimer */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-muted/50 border border-border">
        <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-medium text-warning">Disclaimer</p>
          <p className="text-muted-foreground">
            Predictions are AI-assisted and for educational purposes only. 
            This is not financial advice. Always do your own research before making investment decisions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PricePrediction;
