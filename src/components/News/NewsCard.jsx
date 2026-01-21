import { motion } from 'framer-motion';
import { Clock, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Badge } from '../ui/badge';

const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now - date) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  return `${Math.floor(diffInHours / 24)}d ago`;
};

const getSentimentIcon = (sentiment) => {
  switch (sentiment) {
    case 'bullish':
      return <TrendingUp className="h-3.5 w-3.5" />;
    case 'bearish':
      return <TrendingDown className="h-3.5 w-3.5" />;
    default:
      return <Minus className="h-3.5 w-3.5" />;
  }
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

const NewsCard = ({ news, featured = false, index = 0 }) => {
  const variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { delay: index * 0.1, duration: 0.4 }
    }
  };

  // External link to actual news article
  const articleUrl = news.url || '#';

  if (featured) {
    return (
      <motion.article
        variants={variants}
        initial="hidden"
        animate="visible"
        className="group relative overflow-hidden rounded-2xl glass-card-hover"
      >
        <a 
          href={articleUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="block"
        >
          <div className="aspect-[16/9] md:aspect-[21/9] relative overflow-hidden">
            <img
              src={news.image}
              alt={news.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="outline" className="bg-primary/20 text-primary border-primary/30">
                  Featured
                </Badge>
                <Badge variant="outline" className={getSentimentColor(news.sentiment)}>
                  {getSentimentIcon(news.sentiment)}
                  <span className="ml-1 capitalize">{news.sentiment}</span>
                </Badge>
                {news.volatilityWarning && (
                  <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                    ⚠️ High Volatility
                  </Badge>
                )}
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                {news.title}
              </h2>
              
              <p className="text-muted-foreground mb-4 line-clamp-2 max-w-3xl">
                {news.summary}
              </p>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{news.source}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatTimeAgo(news.date)}
                </span>
                <span>•</span>
                <span>{news.affectedCoins?.join(', ') || 'BTC'}</span>
                <ExternalLink className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </a>
      </motion.article>
    );
  }

  return (
    <motion.article
      variants={variants}
      initial="hidden"
      animate="visible"
      className="group glass-card-hover overflow-hidden"
    >
      <a 
        href={articleUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block"
      >
        <div className="aspect-video relative overflow-hidden">
          <img
            src={news.image}
            alt={news.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800';
            }}
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge variant="outline" className={getSentimentColor(news.sentiment)}>
              {getSentimentIcon(news.sentiment)}
            </Badge>
          </div>
          <div className="absolute top-3 right-3">
            <ExternalLink className="h-4 w-4 text-white/70 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
        
        <div className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-primary">{news.category || 'News'}</span>
            <span className="text-muted-foreground/50">•</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTimeAgo(news.date)}
            </span>
          </div>
          
          <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {news.title}
          </h3>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {news.summary}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{news.source}</span>
            <div className="flex gap-1">
              {(news.affectedCoins || ['BTC']).map(coin => (
                <span 
                  key={coin}
                  className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                >
                  {coin}
                </span>
              ))}
            </div>
          </div>
        </div>
      </a>
    </motion.article>
  );
};

export default NewsCard;
