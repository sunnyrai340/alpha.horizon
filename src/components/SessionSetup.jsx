import { useState, useRef } from "react";
import { movies } from "../data/movies";

// Get unique genres from movies
const allGenres = [...new Set(movies.map(m => m.genre))].sort();

export default function SessionSetup({ onStart }) {
  const [count, setCount] = useState(2);
  const [names, setNames] = useState(["", ""]);
  const [selectedGenres, setSelectedGenres] = useState(allGenres);
  const [activeEffects, setActiveEffects] = useState({});
  const containerRef = useRef(null);
  const [showError, setShowError] = useState(false);

  const handleStart = () => {
    if (names.some((n) => n.trim() === "")) {
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }
    
    // Create participants with isolated vote objects
    const participants = names.map(name => ({
      name: name.trim(),
      votes: {}
    }));

    onStart({ participants, selectedGenres });
  };

  const handleCountChange = (value) => {
    setCount(value);
    setNames(Array(value).fill(""));
  };

  const toggleGenre = (genre) => {
    // Trigger genre-specific effect
    triggerGenreEffect(genre);
    
    setSelectedGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const triggerGenreEffect = (genre) => {
    const effectConfig = {
      'Action': { duration: 800, effect: 'action-flash' },
      'Comedy': { duration: 1000, effect: 'comedy-bounce' },
      'Horror': { duration: 1200, effect: 'horror-dark' },
      'Sci-Fi': { duration: 1000, effect: 'scifi-neon' },
      'Drama': { duration: 1500, effect: 'drama-fade' },
      'Thriller': { duration: 800, effect: 'thriller-flicker' },
      'Adventure': { duration: 1200, effect: 'adventure-slide' }
    };

    const config = effectConfig[genre];
    if (!config) return;

    // Set active effect
    setActiveEffects(prev => ({
      ...prev,
      [genre]: config.effect
    }));

    // Clear effect after duration
    setTimeout(() => {
      setActiveEffects(prev => {
        const updated = { ...prev };
        delete updated[genre];
        return updated;
      });
    }, config.duration);
  };

  const selectAllGenres = () => setSelectedGenres(allGenres);
  const clearAllGenres = () => setSelectedGenres([]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center cinematic-bg particle-bg text-white p-4 relative overflow-hidden">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Cinematic overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/70 pointer-events-none"></div>

      <div className="max-w-2xl w-full relative z-10">
        {/* Error Message */}
        {showError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 px-4 py-3 bg-red-900 border-2 border-red-500 rounded-lg"
          >
            <p className="text-red-300 font-mono text-center animate-glitch-color">
              ⚠️ ERROR: PLEASE ENTER ALL PARTICIPANT NAMES!
            </p>
          </motion.div>
        )}
                
        {/* Title with glitch effect */}
        <div className="text-center mb-8">
          <h1 
            className="text-6xl font-bold mb-2 animate-glitch-color cursor-default"
            data-text="FILM FUSION"
            style={{ fontFamily: 'monospace' }}
          >
            FILM FUSION
          </h1>
          <p className="text-cyan-400 text-lg animate-neon-flicker" style={{ textShadow: '0 0 10px #00ffff' }}>
            ⚡ MOVIE VOTING SESSION ⚡
          </p>
        </div>

        {/* Player Count */}
        <div className="bg-gray-900 border border-cyan-500 rounded-xl p-6 mb-6 relative overflow-hidden">
          <label className="block text-lg font-semibold mb-3 text-cyan-400">NUMBER OF PARTICIPANTS:</label>
          <select
            value={count}
            onChange={(e) => handleCountChange(Number(e.target.value))}
            className="w-full text-black px-4 py-3 rounded-lg font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 border-2 border-cyan-500 bg-gray-100"
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n} {n === 1 ? 'Participant' : 'Participants'}</option>
            ))}
          </select>
        </div>

        {/* Name Inputs */}
        <div className="bg-gray-900 border border-purple-500 rounded-xl p-6 mb-6 relative overflow-hidden">
          <h2 className="text-lg font-semibold mb-3 text-purple-400">PARTICIPANT NAMES:</h2>
          <div className="flex flex-col gap-3">
            {names.map((name, i) => (
              <input
                key={i}
                placeholder={`PLAYER ${i + 1}`}
                className="px-4 py-3 rounded-lg text-black font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 border-2 border-gray-600 focus:border-purple-500 bg-gray-100"
                value={name}
                onChange={(e) => {
                  const updated = [...names];
                  updated[i] = e.target.value;
                  setNames(updated);
                }}
              />
            ))}
          </div>
        </div>

        {/* Genre Filter */}
        <div className="bg-gray-900 border border-green-500 rounded-xl p-6 mb-6 relative overflow-hidden">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-semibold text-green-400">FILTER BY GENRE (OPTIONAL):</h2>
            <div className="space-x-2">
              <button 
                onClick={selectAllGenres}
                className="text-sm text-purple-400 hover:text-purple-300"
              >
                Select All
              </button>
              <button 
                onClick={clearAllGenres}
                className="text-sm text-pink-400 hover:text-pink-300"
              >
                Clear All
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {allGenres.map(genre => {
              const isActive = selectedGenres.includes(genre);
              const hasEffect = activeEffects[genre];
              
              return (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all border relative overflow-hidden ${
                    isActive
                      ? 'bg-cyan-500 text-black border-cyan-500 hover:bg-cyan-400 scale-105'
                      : 'bg-transparent text-gray-300 border-gray-600 hover:border-cyan-500 hover:text-cyan-400'
                  } ${hasEffect ? `genre-effect-${hasEffect}` : ''}`}
                  style={{
                    transform: isActive ? 'scale(1.05)' : 'scale(1)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {/* Ripple effect on click */}
                  <span className="absolute inset-0 bg-white opacity-0 hover:opacity-10 transition-opacity" />
                  
                  {/* Genre-specific emoji */}
                  {isActive && (
                    <span className="mr-1">
                      {genre === 'Action' && '💥'}
                      {genre === 'Comedy' && '😂'}
                      {genre === 'Horror' && '👻'}
                      {genre === 'Sci-Fi' && '🚀'}
                      {genre === 'Drama' && '🎭'}
                      {genre === 'Thriller' && '🔪'}
                      {genre === 'Adventure' && '🗺️'}
                    </span>
                  )}
                  
                  {genre}
                </button>
              );
            })}
          </div>
          
          {/* Genre effect overlay */}
          {Object.keys(activeEffects).length > 0 && (
            <div className="absolute inset-0 pointer-events-none z-0">
              {Object.entries(activeEffects).map(([genre, effect]) => (
                <div
                  key={genre}
                  className={`absolute inset-0 genre-effect-overlay-${effect}`}
                />
              ))}
            </div>
          )}
          <p className="text-sm text-gray-400 mt-3">
            {selectedGenres.length === allGenres.length 
              ? `All ${movies.length} movies available`
              : `${movies.filter(m => selectedGenres.includes(m.genre)).length} movies selected`
            }
          </p>
        </div>

        {/* Start Button */}
        <button
          onClick={handleStart}
          disabled={selectedGenres.length === 0}
          className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 px-8 py-4 rounded-xl font-bold text-lg hover:from-cyan-400 hover:to-purple-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-black animate-glitch-color border-2 border-cyan-400"
          style={{ fontFamily: 'monospace' }}
        >
          {selectedGenres.length === 0 ? 'SELECT AT LEAST ONE GENRE' : '⚡ INITIALIZE VOTING SESSION ⚡'}
        </button>
      </div>
    </div>
  );
}
