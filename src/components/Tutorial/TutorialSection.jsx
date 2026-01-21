import { motion } from 'framer-motion';
import { 
  Database, 
  Newspaper, 
  Brain, 
  TrendingUp, 
  BarChart3, 
  AlertTriangle,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const steps = [
  {
    icon: Database,
    title: 'Live Price Data Collection',
    description: 'We fetch real-time cryptocurrency prices from CoinGecko API, including historical data for the past 7 days. This data forms the foundation for our technical analysis.',
    details: [
      'Prices update every 60 seconds',
      'Historical data includes OHLC values',
      'Multiple cryptocurrencies tracked simultaneously'
    ],
    color: 'primary'
  },
  {
    icon: Newspaper,
    title: 'News Aggregation',
    description: 'Cryptocurrency news is collected from multiple sources to provide comprehensive market coverage. Each article is analyzed for potential market impact.',
    details: [
      'Real-time news feeds',
      'Multiple trusted sources',
      'Categorized by topic and affected coins'
    ],
    color: 'primary'
  },
  {
    icon: Brain,
    title: 'Sentiment Analysis',
    description: 'Each news article is analyzed to determine its potential impact on the market. We identify whether news is likely to be bullish, bearish, or neutral.',
    details: [
      'Keyword-based sentiment detection',
      'Impact assessment for specific coins',
      'Volatility warning indicators'
    ],
    color: 'warning'
  },
  {
    icon: TrendingUp,
    title: 'Technical Indicators',
    description: 'Our prediction engine calculates multiple technical indicators used by professional traders to analyze price trends and momentum.',
    details: [
      'Simple & Exponential Moving Averages (SMA, EMA)',
      'Relative Strength Index (RSI)',
      'MACD (Moving Average Convergence Divergence)',
      'Price momentum and volatility metrics'
    ],
    color: 'success'
  },
  {
    icon: BarChart3,
    title: 'Price Prediction',
    description: 'By combining all technical indicators, we generate a short-term price prediction with an associated confidence level.',
    details: [
      '15-minute and 1-hour forecasts',
      'Bullish/Bearish trend classification',
      'Confidence scoring (Low/Medium/High)',
      'Visual chart overlay of predictions'
    ],
    color: 'success'
  },
  {
    icon: AlertTriangle,
    title: 'Understanding Limitations',
    description: 'AI and technical analysis have significant limitations in predicting financial markets. Always understand the risks involved.',
    details: [
      'Markets are inherently unpredictable',
      'Past performance ≠ future results',
      'Black swan events cannot be predicted',
      'This is educational, not financial advice'
    ],
    color: 'destructive'
  }
];

const getColorClass = (color) => {
  const colors = {
    primary: 'text-primary bg-primary/10 border-primary/20',
    success: 'text-success bg-success/10 border-success/20',
    warning: 'text-warning bg-warning/10 border-warning/20',
    destructive: 'text-destructive bg-destructive/10 border-destructive/20'
  };
  return colors[color] || colors.primary;
};

const TutorialSection = () => {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            How <span className="gradient-text">CryptoVision</span> Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A step-by-step breakdown of our AI-assisted price prediction system, 
            designed for educational purposes and research demonstration.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Connection Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-6 top-20 w-0.5 h-full bg-border" />
              )}
              
              <div className="flex gap-6 mb-8">
                {/* Icon */}
                <div className={`relative z-10 flex-shrink-0 w-12 h-12 rounded-xl border flex items-center justify-center ${getColorClass(step.color)}`}>
                  <step.icon className="h-6 w-6" />
                </div>

                {/* Content */}
                <div className="glass-card p-6 flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm font-mono text-muted-foreground">
                      Step {index + 1}
                    </span>
                    {index < steps.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground mb-4">{step.description}</p>
                  
                  <ul className="space-y-2">
                    {step.details.map((detail, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                          step.color === 'destructive' ? 'text-warning' : 'text-success'
                        }`} />
                        <span className="text-muted-foreground">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Technical Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16 max-w-4xl mx-auto"
        >
          <div className="glass-card p-8">
            <h3 className="text-xl font-semibold mb-6">Technical Analysis Methods</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Moving Averages</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  We calculate both Simple (SMA) and Exponential (EMA) moving averages 
                  to identify trend direction and potential support/resistance levels.
                </p>
                <code className="text-xs bg-muted p-2 rounded block font-mono">
                  SMA = Sum(Prices) / Period<br/>
                  EMA = (Price - EMA_prev) × k + EMA_prev
                </code>
              </div>

              <div>
                <h4 className="font-medium mb-3">RSI (Relative Strength Index)</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  RSI measures momentum on a scale of 0-100. Values above 70 suggest 
                  overbought conditions, while below 30 suggests oversold.
                </p>
                <code className="text-xs bg-muted p-2 rounded block font-mono">
                  RSI = 100 - (100 / (1 + RS))<br/>
                  RS = Avg Gain / Avg Loss
                </code>
              </div>

              <div>
                <h4 className="font-medium mb-3">MACD</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  MACD reveals changes in momentum by showing the relationship 
                  between two moving averages of a price.
                </p>
                <code className="text-xs bg-muted p-2 rounded block font-mono">
                  MACD = EMA(12) - EMA(26)<br/>
                  Signal = EMA(9) of MACD
                </code>
              </div>

              <div>
                <h4 className="font-medium mb-3">Volatility</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  We measure price volatility using standard deviation to assess 
                  risk and adjust prediction confidence accordingly.
                </p>
                <code className="text-xs bg-muted p-2 rounded block font-mono">
                  σ = √(Σ(x - μ)² / N)<br/>
                  Volatility % = (σ / Price) × 100
                </code>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TutorialSection;
