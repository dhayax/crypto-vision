import { motion } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Activity,
  Target,
  BarChart3,
  AlertCircle,
  RefreshCw,
  Bell,
  BellRing,
  X,
  ChevronDown,
  ChevronUp,
  Info,
  Zap,
  Shield,
  Clock,
  LineChart,
  Gauge,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import NewsTicker from '../components/News/NewsTicker';
import PriceChart from '../components/Charts/PriceChart';
import CoinSearch from '../components/Prediction/CoinSearch';
import { useCryptoData } from '../hooks/useCryptoData';
import { generateLongTermPredictions } from '../services/predictionEngine';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';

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

const PriceAlertManager = ({ currentPrice, coinSymbol, coinId }) => {
  const [alerts, setAlerts] = useState(() => {
    const saved = localStorage.getItem(`priceAlerts_${coinId}`);
    return saved ? JSON.parse(saved) : [];
  });
  const [newAlertPrice, setNewAlertPrice] = useState('');
  const [alertType, setAlertType] = useState('above');

  useEffect(() => {
    localStorage.setItem(`priceAlerts_${coinId}`, JSON.stringify(alerts));
  }, [alerts, coinId]);

  // Check alerts
  useEffect(() => {
    if (!currentPrice) return;
    
    alerts.forEach((alert) => {
      if (alert.triggered) return;
      
      const shouldTrigger = 
        (alert.type === 'above' && currentPrice >= alert.price) ||
        (alert.type === 'below' && currentPrice <= alert.price);
      
      if (shouldTrigger) {
        // Play notification sound
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.volume = 0.3;
        audio.play().catch(() => {});
        
        toast.success(
          `🔔 ${coinSymbol} Alert Triggered!`,
          {
            description: `Price is now ${alert.type === 'above' ? 'above' : 'below'} ${formatPrice(alert.price)}. Current: ${formatPrice(currentPrice)}`,
            duration: 10000,
          }
        );
        
        setAlerts(prev => 
          prev.map(a => 
            a.id === alert.id ? { ...a, triggered: true } : a
          )
        );
      }
    });
  }, [currentPrice, alerts, coinSymbol]);

  const addAlert = () => {
    const price = parseFloat(newAlertPrice);
    if (!price || price <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    const newAlert = {
      id: Date.now(),
      price,
      type: alertType,
      triggered: false,
      createdAt: new Date().toISOString()
    };

    setAlerts(prev => [...prev, newAlert]);
    setNewAlertPrice('');
    toast.success(`Alert set for ${coinSymbol} ${alertType === 'above' ? '↑' : '↓'} ${formatPrice(price)}`);
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    toast.info('Alert removed');
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <BellRing className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Price Alerts</h3>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <div className="flex gap-2 flex-1 min-w-[200px]">
          <Input
            type="number"
            placeholder="Target price..."
            value={newAlertPrice}
            onChange={(e) => setNewAlertPrice(e.target.value)}
            className="flex-1"
          />
          <select
            value={alertType}
            onChange={(e) => setAlertType(e.target.value)}
            className="px-3 py-2 rounded-lg bg-muted border border-border text-sm"
          >
            <option value="above">Above ↑</option>
            <option value="below">Below ↓</option>
          </select>
        </div>
        <Button onClick={addAlert} className="gap-2">
          <Bell className="h-4 w-4" />
          Set Alert
        </Button>
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                alert.triggered 
                  ? 'bg-success/10 border-success/30' 
                  : 'bg-muted/50 border-border'
              }`}
            >
              <div className="flex items-center gap-3">
                {alert.type === 'above' ? (
                  <ArrowUpRight className={`h-4 w-4 ${alert.triggered ? 'text-success' : 'text-muted-foreground'}`} />
                ) : (
                  <ArrowDownRight className={`h-4 w-4 ${alert.triggered ? 'text-success' : 'text-muted-foreground'}`} />
                )}
                <div>
                  <span className="font-mono font-medium">{formatPrice(alert.price)}</span>
                  <span className="text-xs text-muted-foreground ml-2">
                    {alert.type === 'above' ? 'when price rises above' : 'when price falls below'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {alert.triggered && (
                  <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                    Triggered
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeAlert(alert.id)}
                  className="h-7 w-7 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">
          No alerts set. Add an alert to get notified when price reaches your target.
        </p>
      )}
    </div>
  );
};

const IndicatorExplanation = ({ name, value, description, status }) => {
  const statusColors = {
    bullish: 'text-success',
    bearish: 'text-destructive',
    neutral: 'text-muted-foreground'
  };

  return (
    <div className="p-4 rounded-xl bg-muted/30 border border-border">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">{name}</span>
        <Badge variant="outline" className={statusColors[status]}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      </div>
      <p className="text-xl font-mono font-bold mb-2">{value}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
};

const Prediction = () => {
  const [selectedCoin, setSelectedCoin] = useState('bitcoin');
  const [timeframe, setTimeframe] = useState('1h');
  const { coins, prices, prediction, chartData, loading, error, addCoin, removeCoin, refetch } = useCryptoData(selectedCoin, timeframe);

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'bullish':
        return <TrendingUp className="h-6 w-6" />;
      case 'bearish':
        return <TrendingDown className="h-6 w-6" />;
      default:
        return <Minus className="h-6 w-6" />;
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
  const currentPrice = prices?.[selectedCoin]?.usd;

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

  const getRSIStatus = (rsi) => {
    if (rsi > 70) return 'bearish';
    if (rsi < 30) return 'bullish';
    return 'neutral';
  };

  const getMomentumStatus = (momentum) => {
    if (momentum > 1) return 'bullish';
    if (momentum < -1) return 'bearish';
    return 'neutral';
  };

  // Generate long-term predictions
  const longTermPredictions = prediction ? generateLongTermPredictions(prediction) : null;

  const getLongTermConfidenceBadge = (confidence) => {
    const colors = {
      high: 'bg-success/10 text-success border-success/20',
      medium: 'bg-warning/10 text-warning border-warning/20',
      low: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
      'very low': 'bg-muted text-muted-foreground border-border'
    };
    return colors[confidence] || colors.low;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NewsTicker />
      <Header />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <LineChart className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold">Price Prediction</h1>
            </div>
            <p className="text-muted-foreground max-w-2xl">
              Advanced AI-assisted cryptocurrency price prediction with real-time data, 
              technical indicators, and detailed market analysis.
            </p>
          </motion.div>

          {/* Search and Coin Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8 space-y-4"
          >
            <CoinSearch 
              onSelectCoin={handleSelectCoin}
              onAddCoin={addCoin}
              currentCoins={coins}
            />

            {/* Coin Pills */}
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

            {/* Timeframe Selection */}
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
          </motion.div>

          {loading ? (
            <div className="space-y-6">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          ) : error ? (
            <div className="glass-card p-12 text-center">
              <AlertCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">Unable to Load Data</h3>
              <p className="text-muted-foreground mb-6">There was an error fetching the prediction data. Please try again.</p>
              <Button onClick={refetch} size="lg">
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
          ) : prediction ? (
            <div className="space-y-8">
              {/* Main Prediction Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 md:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold capitalize">
                      {selectedCoinData?.name || selectedCoin}
                    </h2>
                    <p className="text-muted-foreground">
                      {timeframe === '15m' ? '15-Minute' : '1-Hour'} Price Prediction
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className={getConfidenceBadge(prediction.confidence)}>
                      <Gauge className="h-3 w-3 mr-1" />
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

                {/* Price Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {/* Current Price */}
                  <div className="p-5 rounded-xl bg-muted/50 border border-border">
                    <div className="flex items-center gap-2 text-muted-foreground mb-3">
                      <Activity className="h-4 w-4" />
                      <span className="text-sm font-medium uppercase">Current Price</span>
                    </div>
                    <p className="text-2xl md:text-3xl font-bold font-mono truncate">
                      {formatPrice(prediction.currentPrice)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Live market price</p>
                  </div>

                  {/* Predicted Price */}
                  <div className={`p-5 rounded-xl border ${
                    prediction.trend === 'bullish' 
                      ? 'bg-success/10 border-success/30' 
                      : prediction.trend === 'bearish' 
                        ? 'bg-destructive/10 border-destructive/30' 
                        : 'bg-muted/50 border-border'
                  }`}>
                    <div className="flex items-center gap-2 text-muted-foreground mb-3">
                      <Target className="h-4 w-4" />
                      <span className="text-sm font-medium uppercase">Predicted Price</span>
                    </div>
                    <p className={`text-2xl md:text-3xl font-bold font-mono truncate ${getTrendColor(prediction.trend)}`}>
                      {formatPrice(prediction.predictedPrice)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      In {timeframe === '15m' ? '15 minutes' : '1 hour'}
                    </p>
                  </div>

                  {/* Expected Change */}
                  <div className="p-5 rounded-xl bg-muted/50 border border-border">
                    <div className="flex items-center gap-2 text-muted-foreground mb-3">
                      <BarChart3 className="h-4 w-4" />
                      <span className="text-sm font-medium uppercase">Expected Change</span>
                    </div>
                    <p className={`text-2xl md:text-3xl font-bold font-mono ${getTrendColor(prediction.trend)}`}>
                      {formatPercent(prediction.predictedChangePercent)}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Projected movement</p>
                  </div>

                  {/* RSI */}
                  <div className="p-5 rounded-xl bg-muted/50 border border-border">
                    <div className="flex items-center gap-2 text-muted-foreground mb-3">
                      <Zap className="h-4 w-4" />
                      <span className="text-sm font-medium uppercase">RSI (14)</span>
                    </div>
                    <p className="text-2xl md:text-3xl font-bold font-mono">
                      {prediction.indicators.rsi.toFixed(1)}
                    </p>
                    <p className={`text-sm mt-1 ${
                      prediction.indicators.rsi > 70 ? 'text-destructive' : 
                      prediction.indicators.rsi < 30 ? 'text-success' : 'text-muted-foreground'
                    }`}>
                      {prediction.indicators.rsi > 70 ? 'Overbought' : prediction.indicators.rsi < 30 ? 'Oversold' : 'Neutral Zone'}
                    </p>
                  </div>
                </div>

                {/* Signal Strength Bar */}
                <div className="p-4 rounded-xl bg-muted/30 border border-border">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-medium">Signal Strength</span>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-success" />
                        <span className="text-success font-mono">{prediction.signals.bullish.toFixed(1)}</span>
                        <span className="text-muted-foreground">Bullish</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-destructive" />
                        <span className="text-destructive font-mono">{prediction.signals.bearish.toFixed(1)}</span>
                        <span className="text-muted-foreground">Bearish</span>
                      </span>
                    </div>
                  </div>
                  <div className="h-4 bg-muted rounded-full overflow-hidden flex">
                    <div 
                      className="bg-success h-full transition-all duration-500"
                      style={{ width: `${(prediction.signals.bullish / prediction.signals.total) * 100}%` }}
                    />
                    <div 
                      className="bg-destructive h-full transition-all duration-500"
                      style={{ width: `${(prediction.signals.bearish / prediction.signals.total) * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>

              {/* Chart Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                key={`chart-${selectedCoin}-${timeframe}`}
              >
                <PriceChart 
                  coinId={selectedCoin} 
                  timeframe={timeframe} 
                  chartData={chartData}
                  prediction={prediction}
                  loading={loading}
                />
              </motion.div>

              {/* Long-Term Predictions Section */}
              {longTermPredictions && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="glass-card p-6 md:p-8"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" />
                      Long-Term Price Outlook
                    </h3>
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      Speculative
                    </Badge>
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-6">
                    Long-term predictions are extrapolations based on current technical trends. 
                    Accuracy decreases significantly with longer time horizons due to unpredictable market events.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Weekly */}
                    <div className={`p-4 rounded-xl border ${
                      longTermPredictions.weekly.change >= 0 
                        ? 'bg-success/5 border-success/20' 
                        : 'bg-destructive/5 border-destructive/20'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">7 Days</span>
                        <Badge variant="outline" className={getLongTermConfidenceBadge(longTermPredictions.weekly.confidence)}>
                          {longTermPredictions.weekly.confidence}
                        </Badge>
                      </div>
                      <p className={`text-xl font-bold font-mono ${
                        longTermPredictions.weekly.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPrice(longTermPredictions.weekly.price)}
                      </p>
                      <p className={`text-sm font-mono ${
                        longTermPredictions.weekly.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPercent(longTermPredictions.weekly.change)}
                      </p>
                    </div>

                    {/* Monthly */}
                    <div className={`p-4 rounded-xl border ${
                      longTermPredictions.monthly.change >= 0 
                        ? 'bg-success/5 border-success/20' 
                        : 'bg-destructive/5 border-destructive/20'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">30 Days</span>
                        <Badge variant="outline" className={getLongTermConfidenceBadge(longTermPredictions.monthly.confidence)}>
                          {longTermPredictions.monthly.confidence}
                        </Badge>
                      </div>
                      <p className={`text-xl font-bold font-mono ${
                        longTermPredictions.monthly.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPrice(longTermPredictions.monthly.price)}
                      </p>
                      <p className={`text-sm font-mono ${
                        longTermPredictions.monthly.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPercent(longTermPredictions.monthly.change)}
                      </p>
                    </div>

                    {/* 3 Month */}
                    <div className={`p-4 rounded-xl border ${
                      longTermPredictions.threeMonth.change >= 0 
                        ? 'bg-success/5 border-success/20' 
                        : 'bg-destructive/5 border-destructive/20'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">3 Months</span>
                        <Badge variant="outline" className={getLongTermConfidenceBadge(longTermPredictions.threeMonth.confidence)}>
                          {longTermPredictions.threeMonth.confidence}
                        </Badge>
                      </div>
                      <p className={`text-xl font-bold font-mono ${
                        longTermPredictions.threeMonth.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPrice(longTermPredictions.threeMonth.price)}
                      </p>
                      <p className={`text-sm font-mono ${
                        longTermPredictions.threeMonth.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPercent(longTermPredictions.threeMonth.change)}
                      </p>
                    </div>

                    {/* 6 Month */}
                    <div className={`p-4 rounded-xl border ${
                      longTermPredictions.sixMonth.change >= 0 
                        ? 'bg-success/5 border-success/20' 
                        : 'bg-destructive/5 border-destructive/20'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">6 Months</span>
                        <Badge variant="outline" className={getLongTermConfidenceBadge(longTermPredictions.sixMonth.confidence)}>
                          {longTermPredictions.sixMonth.confidence}
                        </Badge>
                      </div>
                      <p className={`text-xl font-bold font-mono ${
                        longTermPredictions.sixMonth.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPrice(longTermPredictions.sixMonth.price)}
                      </p>
                      <p className={`text-sm font-mono ${
                        longTermPredictions.sixMonth.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPercent(longTermPredictions.sixMonth.change)}
                      </p>
                    </div>

                    {/* Yearly */}
                    <div className={`p-4 rounded-xl border ${
                      longTermPredictions.yearly.change >= 0 
                        ? 'bg-success/5 border-success/20' 
                        : 'bg-destructive/5 border-destructive/20'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-muted-foreground">1 Year</span>
                        <Badge variant="outline" className={getLongTermConfidenceBadge(longTermPredictions.yearly.confidence)}>
                          {longTermPredictions.yearly.confidence}
                        </Badge>
                      </div>
                      <p className={`text-xl font-bold font-mono ${
                        longTermPredictions.yearly.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPrice(longTermPredictions.yearly.price)}
                      </p>
                      <p className={`text-sm font-mono ${
                        longTermPredictions.yearly.change >= 0 ? 'text-success' : 'text-destructive'
                      }`}>
                        {formatPercent(longTermPredictions.yearly.change)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 p-4 rounded-lg bg-muted/30 border border-border">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium text-foreground mb-1">Understanding Long-Term Predictions</p>
                        <p>
                          These predictions assume current market trends continue without major disruptions. 
                          Cryptocurrency markets are highly volatile and influenced by regulatory changes, 
                          technological developments, macroeconomic factors, and market sentiment that cannot 
                          be predicted. Use these projections as one of many data points in your research.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Price Alerts */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <PriceAlertManager 
                  currentPrice={currentPrice}
                  coinSymbol={selectedCoinData?.symbol || 'BTC'}
                  coinId={selectedCoin}
                />
              </motion.div>

              {/* Technical Indicators Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-6 md:p-8"
              >
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Technical Indicators Analysis
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <IndicatorExplanation
                    name="RSI (Relative Strength Index)"
                    value={prediction.indicators.rsi.toFixed(2)}
                    description={
                      prediction.indicators.rsi > 70 
                        ? "Asset is overbought. Price may correct downward soon."
                        : prediction.indicators.rsi < 30
                        ? "Asset is oversold. Potential buying opportunity."
                        : "RSI is in neutral zone. No extreme conditions detected."
                    }
                    status={getRSIStatus(prediction.indicators.rsi)}
                  />
                  
                  <IndicatorExplanation
                    name="SMA 20 (20-Period Moving Average)"
                    value={formatPrice(prediction.indicators.sma20)}
                    description={
                      prediction.currentPrice > prediction.indicators.sma20
                        ? "Price is above SMA20, indicating short-term bullish momentum."
                        : "Price is below SMA20, indicating short-term bearish pressure."
                    }
                    status={prediction.currentPrice > prediction.indicators.sma20 ? 'bullish' : 'bearish'}
                  />
                  
                  <IndicatorExplanation
                    name="SMA 50 (50-Period Moving Average)"
                    value={formatPrice(prediction.indicators.sma50)}
                    description={
                      prediction.currentPrice > prediction.indicators.sma50
                        ? "Price is above SMA50, confirming medium-term uptrend."
                        : "Price is below SMA50, suggesting medium-term downtrend."
                    }
                    status={prediction.currentPrice > prediction.indicators.sma50 ? 'bullish' : 'bearish'}
                  />
                  
                  <IndicatorExplanation
                    name="EMA 12 (12-Period Exponential MA)"
                    value={formatPrice(prediction.indicators.ema12)}
                    description="Exponential moving average gives more weight to recent prices, making it more responsive to new information."
                    status={prediction.currentPrice > prediction.indicators.ema12 ? 'bullish' : 'bearish'}
                  />
                  
                  <IndicatorExplanation
                    name="Momentum"
                    value={formatPercent(prediction.indicators.momentum)}
                    description={
                      prediction.indicators.momentum > 0
                        ? "Positive momentum indicates price acceleration to the upside."
                        : prediction.indicators.momentum < 0
                        ? "Negative momentum suggests downward price acceleration."
                        : "Momentum is flat, indicating consolidation."
                    }
                    status={getMomentumStatus(prediction.indicators.momentum)}
                  />
                  
                  <IndicatorExplanation
                    name="Volatility"
                    value={`${prediction.indicators.volatility.toFixed(2)}%`}
                    description={
                      prediction.indicators.volatility > 5
                        ? "High volatility detected. Expect larger price swings."
                        : prediction.indicators.volatility > 2
                        ? "Moderate volatility. Normal market conditions."
                        : "Low volatility. Market is relatively stable."
                    }
                    status="neutral"
                  />
                </div>
              </motion.div>

              {/* How It Works - Accordion */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card p-6 md:p-8"
              >
                <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  Understanding the Prediction
                </h3>
                
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="methodology">
                    <AccordionTrigger>How is the prediction calculated?</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground leading-relaxed">
                        Our prediction engine uses a combination of technical indicators including Moving Averages (SMA, EMA), 
                        Relative Strength Index (RSI), momentum calculations, and volatility analysis. These indicators are 
                        weighted and combined to generate a predicted price direction and confidence level. The algorithm 
                        analyzes recent price history and applies statistical extrapolation for short-term forecasts.
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="confidence">
                    <AccordionTrigger>What does the confidence level mean?</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground leading-relaxed mb-4">
                        The confidence level indicates how strongly the technical indicators agree on the predicted direction:
                      </p>
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-center gap-2">
                          <Badge className="bg-success/10 text-success border-success/20">HIGH</Badge>
                          <span>Multiple indicators strongly agree on the trend direction</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Badge className="bg-warning/10 text-warning border-warning/20">MEDIUM</Badge>
                          <span>Indicators show moderate agreement with some mixed signals</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Badge className="bg-muted text-muted-foreground">LOW</Badge>
                          <span>Indicators are conflicting or market conditions are unclear</span>
                        </li>
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="timeframes">
                    <AccordionTrigger>Why 15-minute and 1-hour predictions?</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground leading-relaxed">
                        Short-term predictions (15 minutes to 1 hour) have the highest accuracy potential because 
                        technical analysis is most effective for identifying immediate price momentum and trends. 
                        Longer timeframes are more susceptible to unpredictable events, news, and fundamental changes 
                        that technical analysis cannot predict.
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="limitations">
                    <AccordionTrigger>What are the limitations?</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-muted-foreground leading-relaxed">
                        This prediction tool is for educational purposes only. Cryptocurrency markets are highly volatile 
                        and influenced by factors beyond technical analysis, including news events, regulatory changes, 
                        market manipulation, and macroeconomic conditions. Past performance does not guarantee future 
                        results. Never invest more than you can afford to lose, and always conduct your own research.
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </motion.div>

              {/* Disclaimer */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-start gap-4 p-6 rounded-xl bg-warning/5 border border-warning/20"
              >
                <Shield className="h-6 w-6 text-warning flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-warning mb-2">Important Disclaimer</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    All predictions shown are AI-assisted and generated using technical analysis for educational 
                    purposes only. This is not financial advice. Cryptocurrency investments carry significant risk. 
                    Always conduct your own research and consult with a qualified financial advisor before making 
                    any investment decisions. Past performance does not guarantee future results.
                  </p>
                </div>
              </motion.div>
            </div>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Prediction;
