import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function RandomMoviePicker({ movies, onMovieSelected }) {
  const [isShuffling, setIsShuffling] = useState(false);
  const [shuffleIndex, setShuffleIndex] = useState(0);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const handleRandomPick = () => {
    if (isShuffling) return;

    setIsShuffling(true);
    setShowResult(false);
    setSelectedMovie(null);

    // Shuffle animation - cycle through movies rapidly
    let shuffleCount = 0;
    const maxShuffles = 20;
    const shuffleInterval = setInterval(() => {
      setShuffleIndex(Math.floor(Math.random() * movies.length));
      shuffleCount++;

      // Play tick sound effect (optional - browser policy may block)
      try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        oscillator.frequency.value = 800 + (shuffleCount * 50);
        oscillator.connect(audio.destination);
        oscillator.start();
        oscillator.stop(audio.currentTime + 0.05);
      } catch (e) {
        // Audio not supported
      }

      if (shuffleCount >= maxShuffles) {
        clearInterval(shuffleInterval);
        
        // Select final random movie
        const randomIndex = Math.floor(Math.random() * movies.length);
        const randomMovie = movies[randomIndex];
        
        setSelectedMovie(randomMovie);
        setShuffleIndex(randomIndex);

        // Play reveal sound
        try {
          const audio = new AudioContext();
          const oscillator = audio.createOscillator();
          oscillator.frequency.value = 1200;
          oscillator.type = 'sine';
          oscillator.connect(audio.destination);
          oscillator.start();
          oscillator.stop(audio.currentTime + 0.3);
        } catch (e) {
          // Audio not supported
        }

        // Show result after brief pause
        setTimeout(() => {
          setShowResult(true);
          setIsShuffling(false);
        }, 500);
      }
    }, 100);
  };

  const currentMovie = movies[shuffleIndex];

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Random Pick Button */}
      <button
        onClick={handleRandomPick}
        disabled={isShuffling}
        className="flex items-center gap-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 disabled:opacity-50 disabled:cursor-not-allowed text-black px-8 py-4 rounded-xl font-bold text-xl transition-all border-2 border-yellow-400 active:scale-95"
        style={{ 
          boxShadow: '0 0 30px rgba(255, 215, 0, 0.6)',
          fontFamily: 'monospace'
        }}
      >
        <span className="text-3xl">🎲</span>
        <span>{isShuffling ? 'SHUFFLING...' : 'PICK RANDOM MOVIE'}</span>
      </button>

      {/* Shuffle Animation */}
      <AnimatePresence>
        {isShuffling && currentMovie && (
          <motion.div
            key={shuffleIndex}
            initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.2, rotate: 10 }}
            transition={{ duration: 0.1 }}
            className="relative w-80 h-96 bg-gray-900 rounded-xl overflow-hidden border-2 border-yellow-500"
            style={{ boxShadow: '0 0 40px rgba(255, 215, 0, 0.8)' }}
          >
            <div className="absolute inset-0 pointer-events-none z-10 animate-scanline" />
            <img src={currentMovie.poster} alt={currentMovie.title} className="w-full h-2/3 object-cover" />
            <div className="p-4 bg-gradient-to-t from-black to-transparent">
              <h3 className="text-xl font-bold text-white mb-1" style={{ textShadow: '0 0 10px #ffff00' }}>
                {currentMovie.title}
              </h3>
              <p className="text-sm text-yellow-400 font-mono">{currentMovie.genre.toUpperCase()} • {currentMovie.runtime}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final Reveal */}
      <AnimatePresence>
        {showResult && selectedMovie && (
          <motion.div
            initial={{ scale: 0, rotateY: 180 }}
            animate={{ scale: 1, rotateY: 0 }}
            transition={{ 
              type: "spring",
              stiffness: 200,
              damping: 15,
              duration: 0.8
            }}
            className="relative w-80 h-96 bg-gray-900 rounded-xl overflow-hidden border-4 border-yellow-400"
            style={{ 
              boxShadow: '0 0 60px rgba(255, 215, 0, 0.9), 0 0 100px rgba(255, 215, 0, 0.5)',
              animation: 'pulse-glow 2s infinite'
            }}
          >
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-transparent to-yellow-400 opacity-30 animate-pulse" />
            <div className="absolute inset-0 pointer-events-none z-10 animate-scanline" />
            
            {/* Movie content */}
            <img src={selectedMovie.poster} alt={selectedMovie.title} className="w-full h-2/3 object-cover relative z-0" />
            <div className="p-4 bg-gradient-to-t from-black to-transparent relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">⭐</span>
                <h3 className="text-2xl font-bold text-yellow-400" style={{ textShadow: '0 0 15px #ffd700' }}>
                  {selectedMovie.title}
                </h3>
              </div>
              <p className="text-sm text-cyan-400 font-mono mb-2">{selectedMovie.genre.toUpperCase()} • {selectedMovie.runtime}{selectedMovie.rating && ` • ⭐ ${selectedMovie.rating}`}</p>
              <p className="text-xs text-gray-300 mb-3 line-clamp-2">{selectedMovie.description}</p>
              
              {/* Reason text */}
              <div className="bg-black bg-opacity-50 rounded-lg p-3 border border-yellow-500">
                <p className="text-sm text-yellow-300 font-mono text-center">
                  🎲 Randomly selected for your group — perfect for a movie night!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
