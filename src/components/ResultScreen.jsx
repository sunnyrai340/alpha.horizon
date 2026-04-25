import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { calculateScores, generateWinnerExplanation } from "../utils/scoring";

// Confetti component
const Confetti = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
    {[...Array(50)].map((_, i) => (
      <div
        key={i}
        className="absolute w-2 h-2 animate-confetti"
        style={{
          left: `${Math.random() * 100}%`,
          backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181'][Math.floor(Math.random() * 5)],
          animationDelay: `${Math.random() * 2}s`,
          animationDuration: `${2 + Math.random() * 2}s`
        }}
      />
    ))}
  </div>
);

export default function ResultsScreen({ participants, movies, onRematch }) {
  const [results, setResults] = useState([]);
  const [showConfetti, setShowConfetti] = useState(true);
  const [revealStep, setRevealStep] = useState(0); // 0 = all hidden, 1 = #3, 2 = #2, 3 = #1

  useEffect(() => {
    const scored = calculateScores(participants, movies);
    setResults(scored);

    // Sequential reveal animation
    setTimeout(() => setRevealStep(1), 500); // Show #3
    setTimeout(() => setRevealStep(2), 1500); // Show #2
    setTimeout(() => setRevealStep(3), 2500); // Show #1 (winner)

    // Stop confetti after 5 seconds
    setTimeout(() => setShowConfetti(false), 5000);
  }, [participants, movies]);

  if (results.length === 0) return null;

  const winner = results[0];
  const explanation = generateWinnerExplanation(winner, participants);

  const getVoteIcon = (vote) => {
    if (vote === "love") return "❤️";
    if (vote === "yes") return "👍";
    return "👎";
  };

  const getVoteColor = (vote) => {
    if (vote === "love") return "bg-purple-500";
    if (vote === "yes") return "bg-green-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen cinematic-bg particle-bg text-white p-4 relative">
      {showConfetti && <Confetti />}

      {/* Header with Back Button */}
      <div className="max-w-4xl mx-auto mb-6 mt-2">
        <button
          onClick={() => {
            if (confirm('Are you sure you want to go back to setup?')) {
              window.location.reload();
            }
          }}
          className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg font-medium transition-all"
        >
          <span>←</span>
          <span>Back to Setup</span>
        </button>
      </div>

      {/* Title */}
      <div className="text-center mb-8 mt-4">
        <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent animate-glitch-color">
          🏆 RESULTS
        </h1>
        <p className="text-cyan-400 text-lg animate-neon-flicker" style={{ textShadow: '0 0 10px #00ffff' }}>HERE'S WHAT YOUR GROUP DECIDED!</p>
      </div>

      {/* Podium - Top 3 */}
      {results.length >= 3 && revealStep >= 3 && (
        <div className="max-w-4xl mx-auto mb-12">
          <div className="flex items-end justify-center gap-4 h-64">
            {/* Second Place */}
            {revealStep >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center"
              >
                <div className="w-32 bg-gradient-to-b from-gray-300 to-gray-400 rounded-t-lg p-3 text-center h-48 flex flex-col justify-end">
                  <div className="text-4xl mb-2">🥈</div>
                  <p className="text-sm font-bold text-black">{results[1].title}</p>
                  <p className="text-xs text-black">Score: {results[1].score}</p>
                </div>
              </motion.div>
            )}

            {/* First Place */}
            {revealStep >= 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="flex flex-col items-center"
              >
                <div className="w-36 bg-gradient-to-b from-yellow-400 to-yellow-600 rounded-t-lg p-4 text-center h-64 flex flex-col justify-end animate-pulse-glow">
                  <div className="text-5xl mb-2">🥇</div>
                  <p className="text-base font-bold text-black">{winner.title}</p>
                  <p className="text-xs text-black">Score: {winner.score}</p>
                </div>
              </motion.div>
            )}

            {/* Third Place */}
            {revealStep >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center"
              >
                <div className="w-32 bg-gradient-to-b from-orange-400 to-orange-600 rounded-t-lg p-3 text-center h-40 flex flex-col justify-end">
                  <div className="text-4xl mb-2">🥉</div>
                  <p className="text-sm font-bold text-black">{results[2]?.title}</p>
                  <p className="text-xs text-black">Score: {results[2]?.score}</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Winner Explanation */}
      {revealStep >= 3 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          className="max-w-2xl mx-auto mb-12 bg-gray-800 rounded-xl p-6"
        >
          <h2 className="text-2xl font-bold mb-3 text-yellow-400">Why did "{winner.title}" win?</h2>
          <p className="text-gray-300 text-lg leading-relaxed">{explanation}</p>
          <div className="mt-4 flex gap-4 text-sm">
            <span className="text-purple-400">❤️ {winner.breakdown.love} LOVE votes</span>
            <span className="text-green-400">👍 {winner.breakdown.yes} YES votes</span>
            <span className="text-red-400">👎 {winner.breakdown.no} NO votes</span>
          </div>
        </motion.div>
      )}

      {/* Full Ranked List */}
      <div className="max-w-4xl mx-auto mb-12">
        <h2 className="text-3xl font-bold mb-6 text-center">Complete Rankings</h2>
        <div className="space-y-3">
          {results.map((movie, index) => (
            <motion.div
              key={movie.id}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 3 + index * 0.1 }}
              className={`bg-gray-800 rounded-lg p-4 ${
                index === 0 ? "border-2 border-yellow-400" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                  <div>
                    <h3 className="text-lg font-bold">{movie.title}</h3>
                    <p className="text-sm text-gray-400">{movie.genre} • {movie.runtime}{movie.rating && ` • ⭐ ${movie.rating}`}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-purple-400">{movie.score}</p>
                  <p className="text-xs text-gray-400">points</p>
                </div>
              </div>
              <div className="mt-3 flex gap-3 text-sm">
                <span className="text-purple-400">❤️ {movie.breakdown.love}</span>
                <span className="text-green-400">👍 {movie.breakdown.yes}</span>
                <span className="text-red-400">👎 {movie.breakdown.no}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Participant Vote Matrix */}
      <div className="max-w-4xl mx-auto mb-12">
        <h2 className="text-3xl font-bold mb-6 text-center">Participant Vote Matrix</h2>
        <div className="bg-gray-800 rounded-xl p-6 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4">Movie</th>
                {participants.map((p, i) => (
                  <th key={i} className="py-3 px-4 text-center">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((movie) => (
                <tr key={movie.id} className="border-b border-gray-700">
                  <td className="py-3 px-4 font-medium">{movie.title}</td>
                  {participants.map((p, i) => (
                    <td key={i} className="py-3 px-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-white text-sm ${
                        getVoteColor(p.votes[movie.id])
                      }`}>
                        {getVoteIcon(p.votes[movie.id])}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rematch Button */}
      <div className="text-center pb-8">
        <button
          onClick={() => onRematch(winner.id)}
          className="bg-gradient-to-r from-purple-500 to-pink-500 px-8 py-4 rounded-xl font-bold text-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl"
        >
          🔄 Rematch (Remove Winner & Revote)
        </button>
      </div>
    </div>
  );
}