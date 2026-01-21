import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  User, 
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Share2,
  BarChart3
} from 'lucide-react';
import { getNewsById } from '../services/cryptoApi';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import NewsTicker from '../components/News/NewsTicker';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getSentimentColor = (sentiment) => {
  switch (sentiment) {
    case 'bullish':
      return 'bg-success/10 text-success border-success/20';
    case 'bearish':
      return 'bg-destructive/10 text-destructive border-destructive/20';
    default:
      return 'bg-muted text-muted-foreground border-border';
  }
};

const getImpactExplanation = (news) => {
  const impacts = {
    bullish: {
      title: 'Positive Market Impact Expected',
      description: `This news is likely to have a positive effect on the cryptocurrency market. ${
        news.affectedCoins.length > 1 
          ? `Cryptocurrencies like ${news.affectedCoins.join(', ')} may see increased buying pressure.`
          : `${news.affectedCoins[0]} may see increased buying pressure.`
      }`,
      reasons: [
        'Increased investor confidence',
        'Potential for price appreciation',
        'Positive sentiment across social media'
      ]
    },
    bearish: {
      title: 'Negative Market Impact Expected',
      description: `This news may negatively impact market sentiment. ${
        news.affectedCoins.length > 1 
          ? `Cryptocurrencies like ${news.affectedCoins.join(', ')} may experience selling pressure.`
          : `${news.affectedCoins[0]} may experience selling pressure.`
      }`,
      reasons: [
        'Potential selling pressure',
        'Increased market uncertainty',
        'Risk-off sentiment may prevail'
      ]
    },
    neutral: {
      title: 'Neutral Market Impact',
      description: 'This news is not expected to have a significant directional impact on the market. Prices may remain stable in the short term.',
      reasons: [
        'Mixed market signals',
        'Already priced in by the market',
        'Limited immediate effect expected'
      ]
    }
  };

  return impacts[news.sentiment] || impacts.neutral;
};

const NewsDetailPage = () => {
  const { id } = useParams();
  const news = getNewsById(id);

  if (!news) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
            <Link to="/news">
              <Button>Back to News</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const impact = getImpactExplanation(news);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NewsTicker />
      <Header />
      
      <main className="flex-1">
        {/* Article Header */}
        <div className="relative">
          <div className="aspect-[21/9] md:aspect-[3/1] overflow-hidden">
            <img
              src={news.image}
              alt={news.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          </div>

          <div className="container mx-auto px-4">
            <div className="relative -mt-32 md:-mt-48 pb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl"
              >
                <Link 
                  to="/news"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to News
                </Link>

                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                    {news.category}
                  </Badge>
                  <Badge variant="outline" className={getSentimentColor(news.sentiment)}>
                    {news.sentiment === 'bullish' ? (
                      <TrendingUp className="h-3.5 w-3.5 mr-1" />
                    ) : news.sentiment === 'bearish' ? (
                      <TrendingDown className="h-3.5 w-3.5 mr-1" />
                    ) : null}
                    <span className="capitalize">{news.sentiment}</span>
                  </Badge>
                  {news.volatilityWarning && (
                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                      <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                      High Volatility
                    </Badge>
                  )}
                </div>

                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                  {news.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {news.author}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {formatDate(news.date)}
                  </span>
                  <span>•</span>
                  <span className="font-medium text-foreground">{news.source}</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Article Content */}
        <div className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <motion.article
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-xl text-muted-foreground leading-relaxed mb-8">
                  {news.summary}
                </p>
                
                {news.content.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="text-foreground/90 leading-relaxed mb-6">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Share Actions */}
              <div className="flex items-center gap-4 pt-8 mt-8 border-t border-border">
                <span className="text-sm text-muted-foreground">Share this article:</span>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </motion.article>

            {/* Sidebar - Market Impact */}
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-6"
            >
              {/* Market Impact Card */}
              <div className="glass-card p-6 sticky top-24">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Market Impact Analysis
                </h3>

                {/* Sentiment Badge */}
                <div className={`p-4 rounded-xl mb-6 ${
                  news.sentiment === 'bullish' 
                    ? 'bg-success/10 border border-success/20' 
                    : news.sentiment === 'bearish'
                      ? 'bg-destructive/10 border border-destructive/20'
                      : 'bg-muted border border-border'
                }`}>
                  <div className="flex items-center gap-3 mb-2">
                    {news.sentiment === 'bullish' ? (
                      <TrendingUp className="h-6 w-6 text-success" />
                    ) : news.sentiment === 'bearish' ? (
                      <TrendingDown className="h-6 w-6 text-destructive" />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-muted-foreground/20" />
                    )}
                    <span className={`text-lg font-semibold capitalize ${
                      news.sentiment === 'bullish' 
                        ? 'text-success' 
                        : news.sentiment === 'bearish'
                          ? 'text-destructive'
                          : 'text-muted-foreground'
                    }`}>
                      {news.sentiment}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Market sentiment indicator
                  </p>
                </div>

                {/* Volatility Warning */}
                {news.volatilityWarning && (
                  <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-5 w-5 text-warning" />
                      <span className="font-medium text-warning">Volatility Alert</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      This news may cause increased price volatility. Exercise caution when trading.
                    </p>
                  </div>
                )}

                {/* Impact Explanation */}
                <div className="mb-6">
                  <h4 className="font-medium mb-2">{impact.title}</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    {impact.description}
                  </p>
                  <ul className="space-y-2">
                    {impact.reasons.map((reason, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          news.sentiment === 'bullish' 
                            ? 'bg-success' 
                            : news.sentiment === 'bearish'
                              ? 'bg-destructive'
                              : 'bg-muted-foreground'
                        }`} />
                        <span className="text-muted-foreground">{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Affected Coins */}
                <div>
                  <h4 className="font-medium mb-3">Affected Cryptocurrencies</h4>
                  <div className="flex flex-wrap gap-2">
                    {news.affectedCoins.map(coin => (
                      <span 
                        key={coin}
                        className="px-3 py-1.5 rounded-lg bg-muted text-sm font-medium"
                      >
                        {coin}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    <strong>Disclaimer:</strong> This analysis is AI-generated for educational purposes only. 
                    It should not be considered financial advice. Always conduct your own research.
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NewsDetailPage;
