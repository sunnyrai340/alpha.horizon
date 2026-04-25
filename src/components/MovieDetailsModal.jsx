import { motion, AnimatePresence } from "framer-motion";

export default function MovieDetailsModal({ movie, onClose }) {
  if (!movie) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Backdrop blur */}
        <div className="absolute inset-0 bg-black bg-opacity-80 backdrop-blur-sm" />

        {/* Modal content */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative bg-gray-900 border-2 border-cyan-500 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
          style={{ boxShadow: '0 0 40px rgba(0, 255, 255, 0.3)' }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-gray-800 hover:bg-gray-700 text-white w-10 h-10 rounded-full flex items-center justify-center transition-all border border-gray-600 hover:border-cyan-500"
          >
            ✕
          </button>

          {/* Movie poster */}
          <div className="relative w-full h-80 overflow-hidden rounded-t-xl">
            <img 
              src={movie.poster} 
              alt={movie.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/500x750/1a1a1a/00ffff?text=No+Poster';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
            
            {/* Genre badge */}
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-cyan-500 text-black font-bold text-sm rounded-full">
                {movie.genre}
              </span>
            </div>
          </div>

          {/* Movie details */}
          <div className="p-6">
            {/* Title and rating */}
            <div className="mb-4">
              <h2 className="text-3xl font-bold text-white mb-2" style={{ textShadow: '0 0 10px #00ffff' }}>
                {movie.title}
              </h2>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="text-yellow-400 text-lg font-bold">⭐ {movie.rating}/10</span>
                <span className="text-cyan-400 font-mono">{movie.runtime}</span>
                <span className="text-purple-400 font-mono">{movie.industry}</span>
              </div>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-cyan-400 mb-2">Synopsis</h3>
              <p className="text-gray-300 leading-relaxed">{movie.description}</p>
            </div>

            {/* Mood tags */}
            {movie.mood && movie.mood.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">Mood</h3>
                <div className="flex flex-wrap gap-2">
                  {movie.mood.map((m, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1 bg-purple-900 border border-purple-500 text-purple-300 rounded-full text-sm"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {movie.reviews && movie.reviews.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">Reviews</h3>
                <div className="space-y-2">
                  {movie.reviews.map((review, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-green-400 mt-1">✓</span>
                      <p className="text-gray-300 italic">"{review}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Director and Cast */}
            {movie.director && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">Director</h3>
                <p className="text-gray-300">{movie.director}</p>
              </div>
            )}

            {movie.cast && movie.cast.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-cyan-400 mb-2">Cast</h3>
                <p className="text-gray-300">{movie.cast.join(", ")}</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
