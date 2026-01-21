import { motion } from 'framer-motion';
import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import NewsTicker from '../components/News/NewsTicker';
import NewsCard from '../components/News/NewsCard';
import { useLiveNews } from '../hooks/useCryptoData';
import { Badge } from '../components/ui/badge';
import { Clock, Filter, RefreshCw, Loader2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Button } from '../components/ui/button';

const categories = ['All', 'Market', 'Technology', 'Regulation', 'Security', 'Adoption', 'Exchange'];

const NewsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { news, loading, refetch } = useLiveNews();
  
  const featuredNews = useMemo(() => 
    news.filter(item => item.featured), 
    [news]
  );
  
  const filteredNews = useMemo(() => {
    if (selectedCategory === 'All') return news;
    return news.filter(item => 
      item.category?.toLowerCase().includes(selectedCategory.toLowerCase())
    );
  }, [news, selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NewsTicker />
      <Header />
      
      <main className="flex-1">
        {/* Page Header */}
        <section className="py-12 border-b border-border">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between"
            >
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">
                  Crypto <span className="gradient-text">News</span>
                </h1>
                <p className="text-muted-foreground max-w-2xl">
                  Live cryptocurrency news from around the world. 
                  Updated every 2 minutes with the latest market developments.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={refetch}
                disabled={loading}
                className="hidden md:flex"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Refresh
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-6 border-b border-border bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-4 overflow-x-auto pb-2">
              <Filter className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="flex-shrink-0"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Loading State */}
        {loading && news.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading live news...</span>
          </div>
        )}

        {/* Featured News */}
        {selectedCategory === 'All' && featuredNews.length > 0 && (
          <section className="py-12">
            <div className="container mx-auto px-4">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Live Featured Stories
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {featuredNews.map((newsItem, index) => (
                  <NewsCard key={newsItem.id} news={newsItem} featured index={index} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* News Grid */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              {selectedCategory === 'All' ? 'Latest News' : selectedCategory}
              <Badge variant="outline" className="ml-2">
                {filteredNews.length} articles
              </Badge>
            </h2>
            
            {filteredNews.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNews.map((newsItem, index) => (
                  <NewsCard key={newsItem.id} news={newsItem} index={index} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No news found for this category.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NewsPage;
