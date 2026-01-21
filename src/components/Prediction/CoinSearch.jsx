import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, X, Loader2 } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

const CoinSearch = ({ onSelectCoin, onAddCoin, currentCoins = [] }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const searchCoins = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const { searchCoins: search } = await import('../../services/cryptoApi');
      const data = await search(searchQuery);
      setResults(data);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.length >= 2) {
      debounceRef.current = setTimeout(() => {
        searchCoins(query);
      }, 300);
    } else {
      setResults([]);
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, searchCoins]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (coin) => {
    onSelectCoin(coin);
    setQuery('');
    setResults([]);
    setShowDropdown(false);
  };

  const handleAdd = (e, coin) => {
    e.stopPropagation();
    onAddCoin(coin);
  };

  const isAlreadyAdded = (coinId) => currentCoins.some(c => c.id === coinId);

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search any cryptocurrency..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          className="pl-10 pr-10"
        />
        {isSearching && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
        )}
        {query && !isSearching && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showDropdown && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 w-full bg-card border border-border rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto"
          >
            {results.map((coin) => (
              <div
                key={coin.id}
                onClick={() => handleSelect(coin)}
                className="flex items-center justify-between p-3 hover:bg-muted/50 cursor-pointer transition-colors border-b border-border last:border-0"
              >
                <div className="flex items-center gap-3">
                  {coin.thumb && (
                    <img src={coin.thumb} alt={coin.name} className="w-6 h-6 rounded-full" />
                  )}
                  <div>
                    <span className="font-semibold">{coin.symbol}</span>
                    <span className="text-muted-foreground ml-2 text-sm">{coin.name}</span>
                  </div>
                  {coin.marketCapRank && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                      #{coin.marketCapRank}
                    </span>
                  )}
                </div>
                {!isAlreadyAdded(coin.id) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => handleAdd(e, coin)}
                    className="h-7 px-2"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {showDropdown && query.length >= 2 && results.length === 0 && !isSearching && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute top-full mt-2 w-full bg-card border border-border rounded-lg shadow-xl z-50 p-4 text-center text-muted-foreground"
        >
          No cryptocurrencies found for "{query}"
        </motion.div>
      )}
    </div>
  );
};

export default CoinSearch;
