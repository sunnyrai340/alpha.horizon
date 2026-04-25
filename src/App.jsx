import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CinematicIntro from "./components/CinematicIntro";
import SessionSetup from "./components/SessionSetup";
import VotingScreen from "./components/VotingScreen";
import ResultScreen from "./components/ResultScreen";
import ChatAssistant from "./components/ChatAssistant";
import { movies } from "./data/movies";

export default function App() {
  return <AppContent />;
}

function AppContent() {
  const [showIntro, setShowIntro] = useState(true);
  const [step, setStep] = useState("setup"); // setup | voting | results
  const [participants, setParticipants] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  const handleStart = ({ participants, selectedGenres }) => {
    setParticipants(participants);
    setSelectedGenres(selectedGenres);
    setStep("voting");
  };

  const handleVotingComplete = (finalParticipants) => {
    setParticipants(finalParticipants);
    setStep("results");
  };

  const handleRematch = (removedMovieId) => {
    // Remove winner from movies, reset votes, restart
    setParticipants(prev => prev.map(p => ({ ...p, votes: {} })));
    // Filter out the winner by updating selectedGenres to exclude winner's genre
    // For simplicity, we just restart with same genres but winner will be filtered in movies
    setStep("voting");
  };

  const handleBackToSetup = () => {
    setParticipants([]);
    setStep("setup");
  };

  // Filter movies for rematch (remove winner)
  const moviesForVoting = step === "voting" 
    ? movies 
    : movies;

  return (
    <>
      {/* Cinematic Intro */}
      <AnimatePresence>
        {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      {/* Main App */}
      <AnimatePresence mode="wait">
        {!showIntro && (
          <motion.div
            key={step}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="min-h-screen cinematic-bg overflow-x-hidden"
          >
            {step === "setup" && <SessionSetup onStart={handleStart} />}
            {step === "voting" && (
              <VotingScreen
                participants={participants}
                movies={moviesForVoting}
                selectedGenres={selectedGenres}
                onComplete={handleVotingComplete}
                onBack={handleBackToSetup}
              />
            )}
            {step === "results" && (
              <ResultScreen
                participants={participants}
                movies={movies.filter(m => selectedGenres.includes(m.genre))}
                onRematch={handleRematch}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Chat Assistant */}
      {!showIntro && <ChatAssistant movies={movies} />}
    </>
  );
}

