/**
 * AI Smart Random Movie Selection
 * Selects movies intelligently based on weighted scoring
 */

export function aiSmartRandom(movies, userVotes = {}, selectedGenres = []) {
  if (!movies || movies.length === 0) return null;

  // Calculate weighted score for each movie
  const scoredMovies = movies.map(movie => {
    let score = 0;

    // Rating component (50% weight)
    const ratingScore = (movie.rating || 7) / 10;
    score += ratingScore * 0.5;

    // Popularity component (30% weight) - based on rating as proxy
    const popularityScore = (movie.rating || 7) / 10;
    score += popularityScore * 0.3;

    // User preference match (20% weight)
    let preferenceScore = 0;
    
    // Genre preference
    if (selectedGenres.length > 0 && selectedGenres.includes(movie.genre)) {
      preferenceScore += 0.5;
    }

    // Previous positive votes
    const userVote = userVotes[movie.id];
    if (userVote === 'love') {
      preferenceScore += 0.3;
    } else if (userVote === 'yes') {
      preferenceScore += 0.2;
    }

    score += preferenceScore * 0.2;

    return {
      ...movie,
      aiScore: score
    };
  });

  // Sort by AI score
  scoredMovies.sort((a, b) => b.aiScore - a.aiScore);

  // Select from top 30% (intelligent randomness)
  const topCount = Math.max(Math.floor(scoredMovies.length * 0.3), 3);
  const topMovies = scoredMovies.slice(0, topCount);

  // Random selection from top movies
  const randomIndex = Math.floor(Math.random() * topMovies.length);
  return topMovies[randomIndex];
}

/**
 * Get AI recommendation message
 */
export function getAIRecommendationMessage(movie, reason) {
  const messages = [
    `🤖 AI picked "${movie.title}" for you! With a ${movie.rating}/10 rating and its ${movie.genre} genre, it's perfect for your group.`,
    `🎯 Smart choice! "${movie.title}" scored high on AI analysis. ${movie.mood?.join(' and ')} vibes await!`,
    `✨ AI Recommendation: "${movie.title}" - A ${movie.rating}-rated ${movie.genre} masterpiece that matches your preferences!`,
    `🧠 Based on intelligent analysis, "${movie.title}" is your best bet! ${movie.runtime} of pure entertainment.`
  ];

  return reason || messages[Math.floor(Math.random() * messages.length)];
}
