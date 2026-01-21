import { motion } from 'framer-motion';
import { TrendingUp, Zap, Shield, BarChart3 } from 'lucide-react';
import PricePrediction from '../components/Prediction/PricePrediction';
import PriceChart from '../components/Charts/PriceChart';
import NewsCard from '../components/News/NewsCard';
import NewsTicker from '../components/News/NewsTicker';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import { useLiveNews } from '../hooks/useCryptoData';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useMemo } from 'react';

const features = [
  {
    icon: TrendingUp,
    title: 'AI-Powered Predictions',
    description: 'Advanced technical analysis with machine learning algorithms'
  },
  {
    icon: Zap,
    title: 'Real-Time Data',
    description: 'Live price updates from major cryptocurrency exchanges'
  },
  {
    icon: Shield,
    title: 'Educational Focus',
    description: 'Built for learning and research demonstration'
  },
  {
    icon: BarChart3,
    title: 'Technical Indicators',
    description: 'RSI, MACD, Moving Averages and more'
  }
];

const Index = () => {
  const { news, loading } = useLiveNews();
  
  const featuredNews = useMemo(() => 
    news.filter(item => item.featured).slice(0, 1), 
    [news]
  );
  
  const latestNews = useMemo(() => 
    news.slice(0, 4), 
    [news]
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NewsTicker />
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-16 md:py-24 overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-grid-pattern bg-[size:40px_40px] opacity-[0.02]" />
          <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent" />
          
          <div className="container mx-auto px-4 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-4xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">AI-Assisted Predictions</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Predict Crypto Prices with{' '}
                <span className="gradient-text">Advanced AI</span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Harness the power of technical analysis and AI-assisted predictions 
                to understand cryptocurrency market trends. Built for education and research.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link to="/tutorial">
                  <Button size="lg" variant="outline">
                    Learn How It Works
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Feature Cards */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16"
            >
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="glass-card p-4 text-center"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-3">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-medium text-sm mb-1">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Prediction Dashboard */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Price Predictions</h2>
              <p className="text-muted-foreground">
                Search any cryptocurrency and get real-time AI-assisted price predictions
              </p>
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-8">
              <PricePrediction />
              <PriceChart coinId="bitcoin" timeframe="1h" />
            </div>
          </div>
        </section>

        {/* News Section */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Live Crypto News</h2>
                <p className="text-muted-foreground">
                  Real-time cryptocurrency news from around the world
                </p>
              </div>
              <Link to="/news">
                <Button variant="outline">View All News</Button>
              </Link>
            </div>

            {/* Featured News */}
            {featuredNews.length > 0 && (
              <div className="mb-8">
                <NewsCard news={featuredNews[0]} featured />
              </div>
            )}

            {/* News Grid */}
            {latestNews.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {latestNews.map((newsItem, index) => (
                  <NewsCard key={newsItem.id} news={newsItem} index={index} />
                ))}
              </div>
            ) : loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading live news...
              </div>
            ) : null}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
