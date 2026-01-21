import { motion } from 'framer-motion';
import { AlertTriangle, Newspaper, ExternalLink } from 'lucide-react';
import { useLiveNews } from '../../hooks/useCryptoData';

const NewsTicker = () => {
  const { news, loading } = useLiveNews();
  
  // Double the news for seamless loop
  const tickerItems = [...news, ...news];

  if (loading || news.length === 0) {
    return (
      <div className="relative overflow-hidden bg-card border-b border-border">
        <div className="flex items-center py-2">
          <div className="flex-shrink-0 px-4 flex items-center gap-2 border-r border-border">
            <Newspaper className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Breaking</span>
          </div>
          <div className="px-4 text-sm text-muted-foreground">
            Loading latest news...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-card border-b border-border">
      <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-card to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-card to-transparent z-10" />
      
      <div className="flex items-center py-2">
        <div className="flex-shrink-0 px-4 flex items-center gap-2 border-r border-border">
          <Newspaper className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Breaking</span>
        </div>
        
        <div className="overflow-hidden flex-1">
          <motion.div 
            className="flex gap-8 ticker-scroll"
            style={{ width: 'max-content' }}
          >
            {tickerItems.map((item, index) => (
              <a
                key={`${item.id}-${index}`}
                href={item.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm whitespace-nowrap hover:text-primary transition-colors group"
              >
                {item.sentiment === 'bearish' && (
                  <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
                )}
                <span className={`font-medium ${item.sentiment === 'bullish' ? 'text-success' : item.sentiment === 'bearish' ? 'text-destructive' : ''}`}>
                  {item.affectedCoins?.join(', ') || 'BTC'}
                </span>
                <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                  {item.title}
                </span>
                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="text-muted-foreground/50">•</span>
              </a>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default NewsTicker;
