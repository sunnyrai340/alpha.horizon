import { useState, useEffect } from "react";
import MovieDetailsModal from "./MovieDetailsModal";

export default function SwipeCard({ movie, onVote }) {
  const [hasVoted, setHasVoted] = useState(false);
  const [animateOut, setAnimateOut] = useState(null); // 'left', 'right', or 'up'
  const [showModal, setShowModal] = useState(false);

  // Add keyboard support
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Disable keyboard if modal is open
      if (showModal) return;
      if (hasVoted) return;
      
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        handleVote('no');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        handleVote('yes');
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'Enter') {
        handleVote('love');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [hasVoted, showModal]);

  const handleVote = (voteType) => {
    if (hasVoted) return;
    
    setHasVoted(true);
    
    // Set animation direction
    if (voteType === "yes") {
      setAnimateOut("right");
    } else if (voteType === "no") {
      setAnimateOut("left");
    } else {
      setAnimateOut("up");
    }

    // Trigger vote after animation starts
    setTimeout(() => onVote(voteType), 300);
  };

  // Animation styles based on vote
  const getCardStyle = () => {
    if (!animateOut) {
      return {
        transition: "transform 0.3s ease-out",
        cursor: "default"
      };
    }

    const transforms = {
      right: "translate(1000px, 0) rotate(30deg)",
      left: "translate(-1000px, 0) rotate(-30deg)",
      up: "translate(0, -1000px) rotate(0deg)"
    };

    return {
      transform: transforms[animateOut],
      transition: "transform 0.3s ease-in"
    };
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Movie Card with neon border */}
      <div
        className="relative w-80 h-[28rem] bg-gray-900 rounded-xl overflow-hidden select-none border-2 border-cyan-500 group"
        style={getCardStyle()}
      >
        {/* Scanline overlay */}
        <div className="absolute inset-0 pointer-events-none z-10 animate-scanline" />
        
        {/* Movie poster - larger */}
        <div className="relative w-full h-full">
          <img 
            src={movie.poster} 
            alt={movie.title} 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/500x750/1a1a1a/00ffff?text=No+Poster';
            }}
          />
          
          {/* Gradient overlay at bottom */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
          
          {/* Genre badge */}
          <div className="absolute top-3 left-3">
            <span className="px-3 py-1 bg-cyan-500 text-black font-bold text-xs rounded-full">
              {movie.genre}
            </span>
          </div>
          
          {/* Rating badge */}
          {movie.rating && (
            <div className="absolute top-3 right-3">
              <span className="px-3 py-1 bg-yellow-500 text-black font-bold text-xs rounded-full">
                ⭐ {movie.rating}
              </span>
            </div>
          )}
          
          {/* Title at bottom */}
          <div className="absolute bottom-24 left-0 right-0 px-4">
            <h3 className="text-2xl font-bold text-white text-center" style={{ textShadow: '0 0 15px #00ffff, 2px 2px 4px rgba(0,0,0,0.8)' }}>
              {movie.title}
            </h3>
          </div>
          
          {/* More Info Button */}
          <div className="absolute bottom-16 left-0 right-0 px-4">
            <button
              onClick={() => setShowModal(true)}
              className="w-full px-4 py-2 bg-gray-900 bg-opacity-80 hover:bg-opacity-100 border border-cyan-500 text-cyan-400 rounded-lg font-medium transition-all hover:scale-105"
            >
              ℹ️ More Info
            </button>
          </div>
        </div>
      </div>

      {/* Vote Buttons with 2D flickering style */}
      <div className="flex gap-4 mt-4">
        {/* NO Button */}
        <button
          onClick={() => handleVote("no")}
          disabled={hasVoted}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-none font-bold text-lg transition-all border-2 border-red-400 hover:border-red-300 active:scale-95 animate-glitch-color"
          style={{ fontFamily: 'monospace', boxShadow: 'none' }}
        >
          <span className="text-2xl">←</span>
          <span>NO</span>
        </button>

        {/* LOVE Button */}
        <button
          onClick={() => handleVote("love")}
          disabled={hasVoted}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-none font-bold text-lg transition-all border-2 border-purple-400 hover:border-purple-300 active:scale-95 animate-glitch-color"
          style={{ fontFamily: 'monospace', boxShadow: 'none' }}
        >
          <span className="text-2xl">↑</span>
          <span>LOVE</span>
        </button>

        {/* YES Button */}
        <button
          onClick={() => handleVote("yes")}
          disabled={hasVoted}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-none font-bold text-lg transition-all border-2 border-green-400 hover:border-green-300 active:scale-95 animate-glitch-color"
          style={{ fontFamily: 'monospace', boxShadow: 'none' }}
        >
          <span>YES</span>
          <span className="text-2xl">→</span>
        </button>
      </div>

      {/* Helper Text */}
      <p className="text-sm text-cyan-400 mt-2 font-mono text-center">
        SELECT YOUR VOTE<br />
        <span className="text-xs text-gray-400">⌨️ Arrow Keys / WASD / Enter</span>
      </p>

      {/* Movie Details Modal */}
      {showModal && (
        <MovieDetailsModal 
          movie={movie} 
          onClose={() => setShowModal(false)} 
        />
      )}
    </div>
  );
}
