import { useState, useEffect } from "react";

export default function SearchBar({ movies, onSearchResults }) {
  const [query, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const extractSearchCriteria = (searchQuery) => {
    const lowerQuery = searchQuery.toLowerCase();
    const criteria = {
      genres: [],
      moods: [],
      maxRuntime: null,
      minRuntime: null,
      minRating: null,
      industries: []
    };

    // Extract genres
    const genreMap = {
      'action': 'Action',
      'comedy': 'Comedy',
      'drama': 'Drama',
      'sci-fi': 'Sci-Fi',
      'scifi': 'Sci-Fi',
      'thriller': 'Thriller',
      'horror': 'Horror'
    };

    Object.entries(genreMap).forEach(([key, value]) => {
      if (lowerQuery.includes(key)) {
        criteria.genres.push(value);
      }
    });

    // Extract moods
    const moodMap = {
      'fun': 'fun',
      'funny': 'fun',
      'emotional': 'emotional',
      'dark': 'dark',
      'intense': 'intense',
      'epic': 'epic',
      'smart': 'smart',
      'mass': 'mass',
      'romantic': 'romantic',
      'inspiring': 'inspiring',
      'psychological': 'psychological',
      'mystery': 'mystery'
    };

    Object.entries(moodMap).forEach(([key, value]) => {
      if (lowerQuery.includes(key)) {
        criteria.moods.push(value);
      }
    });

    // Extract industries
    const industryMap = {
      'bollywood': 'Bollywood',
      'hollywood': 'Hollywood',
      'south': 'South'
    };

    Object.entries(industryMap).forEach(([key, value]) => {
      if (lowerQuery.includes(key)) {
        criteria.industries.push(value);
      }
    });

    // Extract runtime constraints
    const runtimePatterns = [
      { regex: /under\s*(\d+)\s*hours?/i, type: 'max' },
      { regex: /less than\s*(\d+)\s*hours?/i, type: 'max' },
      { regex: /over\s*(\d+)\s*hours?/i, type: 'min' },
      { regex: /more than\s*(\d+)\s*hours?/i, type: 'min' }
    ];

    runtimePatterns.forEach(({ regex, type }) => {
      const match = lowerQuery.match(regex);
      if (match) {
        const hours = parseInt(match[1]);
        if (type === 'max') {
          criteria.maxRuntime = hours * 60;
        } else {
          criteria.minRuntime = hours * 60;
        }
      }
    });

    // Extract rating preference
    const ratingMatch = lowerQuery.match(/rating\s*(above|over|>\s*)(\d+)/i);
    if (ratingMatch) {
      criteria.minRating = parseFloat(ratingMatch[2]);
    } else if (lowerQuery.includes('high rating') || lowerQuery.includes('best')) {
      criteria.minRating = 8.0;
    } else if (lowerQuery.includes('good rating')) {
      criteria.minRating = 7.5;
    }

    return criteria;
  };

  const calculateMatchScore = (movie, criteria) => {
    let score = 0;
    let maxScore = 0;

    // Genre match (40% weight)
    if (criteria.genres.length > 0) {
      maxScore += 40;
      if (criteria.genres.includes(movie.genre)) {
        score += 40;
      }
    }

    // Mood match (30% weight)
    if (criteria.moods.length > 0) {
      maxScore += 30;
      const moodMatches = movie.mood?.filter(m => criteria.moods.includes(m)).length || 0;
      score += (moodMatches / criteria.moods.length) * 30;
    }

    // Industry match (10% weight)
    if (criteria.industries.length > 0) {
      maxScore += 10;
      if (criteria.industries.includes(movie.industry)) {
        score += 10;
      }
    }

    // Runtime match (10% weight)
    maxScore += 10;
    const runtimeMinutes = parseRuntime(movie.runtime);
    if (criteria.maxRuntime && runtimeMinutes <= criteria.maxRuntime) {
      score += 10;
    } else if (criteria.minRuntime && runtimeMinutes >= criteria.minRuntime) {
      score += 10;
    } else if (!criteria.maxRuntime && !criteria.minRuntime) {
      score += 10;
    }

    // Rating match (10% weight)
    maxScore += 10;
    if (criteria.minRating) {
      if (movie.rating >= criteria.minRating) {
        score += 10;
      }
    } else {
      score += 10;
    }

    return maxScore > 0 ? (score / maxScore) * 100 : 0;
  };

  const parseRuntime = (runtimeStr) => {
    const match = runtimeStr.match(/(\d+)h\s*(\d+)?m?/);
    if (match) {
      const hours = parseInt(match[1]);
      const minutes = parseInt(match[2] || 0);
      return hours * 60 + minutes;
    }
    return 0;
  };

  const handleSearch = (searchQuery) => {
    if (!searchQuery.trim()) {
      onSearchResults(movies);
      return;
    }

    setIsSearching(true);
    const criteria = extractSearchCriteria(searchQuery);
    
    // Calculate match scores
    const scoredMovies = movies.map(movie => ({
      ...movie,
      matchScore: calculateMatchScore(movie, criteria)
    }));

    // Filter and sort by match score
    const filtered = scoredMovies
      .filter(movie => movie.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore);

    setTimeout(() => {
      onSearchResults(filtered);
      setIsSearching(false);
    }, 300);
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      handleSearch(query);
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [query]);

  return (
    <div className="relative w-full max-w-2xl mx-auto mb-6">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search movies naturally... (e.g., 'funny action movie under 2 hours')"
          className="w-full px-6 py-4 bg-gray-900 border-2 border-cyan-500 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-all"
          style={{ fontFamily: 'monospace' }}
        />
        {isSearching && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin h-6 w-6 border-2 border-cyan-400 border-t-transparent rounded-full" />
          </div>
        )}
      </div>
      {query && (
        <p className="text-sm text-cyan-400 mt-2 font-mono">
          🔍 Searching: "{query}"
        </p>
      )}
    </div>
  );
}
