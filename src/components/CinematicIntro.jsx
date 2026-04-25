import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CinematicIntro({ onComplete }) {
  const [phase, setPhase] = useState(0); // 0 = dark, 1 = sword slash, 2 = logo reveal, 3 = complete

  useEffect(() => {
    // Phase 1: Sword slash effect
    const timer1 = setTimeout(() => setPhase(1), 500);
    
    // Phase 2: Logo reveal with bounce
    const timer2 = setTimeout(() => setPhase(2), 1500);
    
    // Phase 3: Complete and transition to app
    const timer3 = setTimeout(() => {
      setPhase(3);
      setTimeout(onComplete, 800);
    }, 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Skip Button */}
      <button
        onClick={onComplete}
        className="absolute top-6 right-6 z-50 px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-gray-400 hover:text-white hover:border-cyan-500 transition-all font-mono text-sm"
      >
        SKIP INTRO →
      </button>
      {/* Ambient background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-900" />
        {/* Subtle particles */}
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-30"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight 
            }}
            animate={{ 
              y: [null, Math.random() * window.innerHeight],
              opacity: [0.3, 0]
            }}
            transition={{ 
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* Sword slash effect */}
      <AnimatePresence>
        {phase >= 1 && (
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute inset-0 z-10"
            style={{ transformOrigin: "left center" }}
          >
            {/* Main slash line */}
            <div 
              className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              style={{ 
                boxShadow: '0 0 20px rgba(0, 255, 255, 0.8), 0 0 40px rgba(0, 255, 255, 0.4)',
                transform: 'translateY(-50%)'
              }}
            />
            {/* Slash glow */}
            <motion.div
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute top-1/2 left-0 right-0 h-20 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              style={{ transform: 'translateY(-50%)' }}
            />
            {/* Sound effect flash */}
            <motion.div
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-white"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Logo reveal with bounce */}
      <AnimatePresence>
        {phase >= 2 && (
          <motion.div
            className="relative z-20 text-center"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              type: "spring",
              stiffness: 200,
              damping: 12,
              duration: 0.8
            }}
          >
            {/* Main title */}
            <motion.h1
              className="text-7xl md:text-8xl font-bold mb-4 text-white"
              style={{ fontFamily: 'monospace' }}
              animate={{ 
                textShadow: [
                  '0 0 20px rgba(0, 255, 255, 0.5)',
                  '0 0 40px rgba(0, 255, 255, 0.8)',
                  '0 0 20px rgba(0, 255, 255, 0.5)'
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              FILM FUSION
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              className="text-xl md:text-2xl text-cyan-400 font-mono"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              ⚡ CINEMATIC MOVIE VOTING ⚡
            </motion.p>

            {/* Loading indicator */}
            <motion.div
              className="mt-8 flex justify-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-3 h-3 bg-cyan-400 rounded-full"
                  animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ 
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.2
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic bars (letterbox effect) */}
      <motion.div
        className="absolute left-0 right-0 h-16 bg-black z-30"
        initial={{ top: 0, bottom: 'auto', height: '50%' }}
        animate={{ top: 0, bottom: 'auto', height: phase >= 2 ? '10%' : '0%' }}
        transition={{ duration: 1, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-0 right-0 h-16 bg-black z-30"
        initial={{ top: 'auto', bottom: 0, height: '50%' }}
        animate={{ top: 'auto', bottom: 0, height: phase >= 2 ? '10%' : '0%' }}
        transition={{ duration: 1, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
