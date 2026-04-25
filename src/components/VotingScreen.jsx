import { useState, useEffect } from "react";
import SwipeCard from "./SwipeCard";
import RandomMoviePicker from "./RandomMoviePicker";

export default function VotingScreen({ participants, movies, selectedGenres, onComplete, onBack }) {
  const [currentParticipants, setCurrentParticipants] = useState(participants);
  const [currentParticipantIndex, setCurrentParticipantIndex] = useState(0);
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [showCountdown, setShowCountdown] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [showBackMessage, setShowBackMessage] = useState(false);

  // Filter movies based on selected genres
  const filteredMovies = movies.filter(m => selectedGenres.includes(m.genre));

  // Safety check
  if (!currentParticipants || currentParticipants.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        No participants found
      </div>
    );
  }

  if (filteredMovies.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        No movies available for selected genres
      </div>
    );
  }

  const handleVote = (voteType) => {
    const currentParticipant = currentParticipants[currentParticipantIndex];
    const movieId = filteredMovies[currentMovieIndex].id;

    // Update only current participant's votes (strict isolation)
    setCurrentParticipants(prev => {
      const updated = [...prev];
      updated[currentParticipantIndex] = {
        ...currentParticipant,
        votes: {
          ...currentParticipant.votes,
          [movieId]: voteType
        }
      };
      return updated;
    });

    // Move to next movie or next participant
    if (currentMovieIndex + 1 < filteredMovies.length) {
      setCurrentMovieIndex(currentMovieIndex + 1);
    } else if (currentParticipantIndex + 1 < currentParticipants.length) {
      setCurrentParticipantIndex(currentParticipantIndex + 1);
      setCurrentMovieIndex(0);
    } else {
      // All done - start countdown
      startCountdown();
    }
  };

  const startCountdown = () => {
    setShowCountdown(true);
    let count = 5;
    const interval = setInterval(() => {
      count--;
      if (count === 0) {
        clearInterval(interval);
        // Get updated participants state
        setCurrentParticipants(prev => {
          onComplete(prev);
          return prev;
        });
      }
      setCountdown(count);
    }, 1000);
  };

  const currentParticipant = currentParticipants[currentParticipantIndex];
  const currentMovie = filteredMovies[currentMovieIndex];
  const progress = ((currentParticipantIndex * filteredMovies.length + currentMovieIndex + 1) / 
                    (currentParticipants.length * filteredMovies.length) * 100).toFixed(0);

  // Countdown overlay
  if (showCountdown) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-black to-pink-900 text-white">
        <div className="text-center">
          <div className="text-9xl font-bold mb-4 animate-pulse">
            {countdown > 0 ? countdown : "🎬"}
          </div>
          <p className="text-2xl">
            {countdown > 0 ? "Revealing Results..." : "GO!"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col cinematic-bg particle-bg text-white p-4 overflow-hidden relative">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-6 mt-2 relative z-10">
        <button
          onClick={() => {
            setShowBackMessage(true);
          }}
          className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 border-2 border-cyan-500 px-4 py-2 rounded-lg font-medium transition-all text-cyan-400 animate-glitch-color"
          style={{ fontFamily: 'monospace' }}
        >
          <span>←</span>
          <span>BACK</span>
        </button>
        <div className="text-right">
          <p className="text-cyan-400 text-sm font-mono">
            PLAYER {currentParticipantIndex + 1} / {currentParticipants.length}
          </p>
        </div>
      </div>

      {/* Back Confirmation Message */}
      {showBackMessage && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 px-4 py-3 bg-red-900 border-2 border-red-500 rounded-lg flex items-center justify-between"
        >
          <p className="text-red-300 font-mono animate-glitch-color">
            ⚠️ WARNING: ALL PROGRESS WILL BE LOST!
          </p>
          <div className="flex gap-2 ml-4">
            <button
              onClick={() => {
                if (onBack) {
                  onBack();
                } else {
                  window.location.reload();
                }
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-bold animate-glitch-color border border-red-400"
            >
              CONFIRM
            </button>
            <button
              onClick={() => setShowBackMessage(false)}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-bold border border-gray-500"
            >
              CANCEL
            </button>
          </div>
        </motion.div>
      )}

      {/* Current Participant */}
      <div className="mb-6 text-center relative z-10">
        <h2 className="text-4xl font-bold mb-2 animate-glitch-color" style={{ fontFamily: 'monospace' }}>
          {currentParticipant.name.toUpperCase()}
        </h2>
        <p className="text-purple-400 text-lg">
          ⚡ YOUR TURN TO VOTE ⚡
        </p>
      </div>

      {/* Random Movie Picker */}
      <div className="mb-6 relative z-10">
        <RandomMoviePicker movies={filteredMovies} />
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md mb-8 mx-auto relative z-10">
        <div className="bg-gray-900 border border-purple-500 rounded-full h-4 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-cyan-500 to-purple-500 h-full transition-all duration-300 relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse" />
          </div>
        </div>
        <p className="text-sm text-cyan-400 mt-2 text-center font-mono">
          MOVIE {currentMovieIndex + 1} / {filteredMovies.length} • {progress}% COMPLETE
        </p>
      </div>

      {/* Swipe Card Container - prevents overflow */}
      <div className="flex-1 flex items-center justify-center relative z-10" style={{ minHeight: '500px' }}>
        {currentMovie && (
          <SwipeCard key={`${currentParticipantIndex}-${currentMovieIndex}`} movie={currentMovie} onVote={handleVote} />
        )}
      </div>
    </div>
  );
}