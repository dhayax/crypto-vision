import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useCryptoData } from '../../hooks/useCryptoData';
import { useState } from 'react';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';

const formatPrice = (price) => {
  if (!price) return '$0';
  if (price >= 1000) return `$${(price / 1000).toFixed(1)}k`;
  return `$${price.toFixed(2)}`;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="glass-card p-3 border border-border shadow-lg">
        <p className="text-xs text-muted-foreground mb-1">{data.time}</p>
        {data.price && (
          <p className="text-sm font-mono">
            <span className="text-muted-foreground">Price: </span>
            <span className="font-semibold">${data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </p>
        )}
        {data.predicted && (
          <p className="text-sm font-mono text-primary">
            <span className="text-muted-foreground">Predicted: </span>
            <span className="font-semibold">${data.predicted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </p>
        )}
      </div>
    );
  }
  return null;
};

const PriceChart = ({ coinId = 'bitcoin', timeframe = '1h', chartData: externalChartData, prediction: externalPrediction, loading: externalLoading }) => {
  // Use external data if provided, otherwise fetch own data
  const internalData = useCryptoData(coinId, timeframe);
  const chartData = externalChartData || internalData.chartData;
  const prediction = externalPrediction || internalData.prediction;
  const loading = externalLoading !== undefined ? externalLoading : internalData.loading;
  
  const [showPrediction, setShowPrediction] = useState(true);

  if (loading || !chartData || chartData.length === 0) {
    return (
      <div className="glass-card p-6">
        <Skeleton className="h-[400px] w-full rounded-lg" />
      </div>
    );
  }

  // Calculate domain for better chart visualization
  const prices = chartData.filter(d => d.price).map(d => d.price);
  const predictedPrices = chartData.filter(d => d.predicted).map(d => d.predicted);
  const allPrices = [...prices, ...predictedPrices];
  const minPrice = Math.min(...allPrices) * 0.995;
  const maxPrice = Math.max(...allPrices) * 1.005;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-semibold">Price Chart</h3>
          <p className="text-sm text-muted-foreground">
            Historical data with {timeframe === '15m' ? '15-minute' : '1-hour'} prediction
          </p>
        </div>
        <Button
          variant={showPrediction ? 'default' : 'outline'}
          size="sm"
          onClick={() => setShowPrediction(!showPrediction)}
        >
          {showPrediction ? 'Hide' : 'Show'} Prediction
        </Button>
      </div>

      <div className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="predictionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="time" 
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              interval="preserveStartEnd"
              minTickGap={50}
            />
            <YAxis 
              domain={[minPrice, maxPrice]}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              tickFormatter={formatPrice}
              width={70}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Historical Price Line */}
            <Area
              type="monotone"
              dataKey="price"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#priceGradient)"
              dot={false}
              activeDot={{ r: 4, fill: 'hsl(var(--primary))' }}
            />
            
            {/* Prediction Line */}
            {showPrediction && (
              <Area
                type="monotone"
                dataKey="predicted"
                stroke="hsl(var(--success))"
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="url(#predictionGradient)"
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(var(--success))' }}
              />
            )}

            {/* Reference line at current price */}
            {prediction && (
              <ReferenceLine 
                y={prediction.currentPrice} 
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="3 3"
                strokeWidth={1}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-primary rounded" />
          <span className="text-muted-foreground">Historical Price</span>
        </div>
        {showPrediction && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-success rounded" style={{ borderStyle: 'dashed' }} />
            <span className="text-muted-foreground">Predicted Price</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PriceChart;
