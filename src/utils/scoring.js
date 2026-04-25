/**
 * Calculate scores for all movies based on participant votes
 * @param {Array} participants - Array of participant objects with votes
 * @param {Array} movies - Array of movie objects
 * @returns {Array} - Sorted array of movies with scores and breakdowns
 */
export function calculateScores(participants, movies) {
  return movies.map(movie => {
    let score = 0;
    let breakdown = { love: 0, yes: 0, no: 0 };

    participants.forEach(p => {
      const vote = p.votes[movie.id];
      if (vote === "love") {
        score += 3;
        breakdown.love++;
      } else if (vote === "yes") {
        score += 1;
        breakdown.yes++;
      } else if (vote === "no") {
        breakdown.no++;
      }
    });

    return {
      ...movie,
      score,
      breakdown
    };
  }).sort((a, b) => b.score - a.score);
}

/**
 * Generate an explanation for why a particular movie won
 * @param {Object} movie - Movie object with score and breakdown
 * @param {Array} participants - Array of participant objects
 * @returns {string} - Explanation text
 */
export function generateWinnerExplanation(movie, participants) {
  const loveCount = movie.breakdown.love;
  const yesCount = movie.breakdown.yes;
  const totalParticipants = participants.length;
  const agreement = ((loveCount + yesCount) / totalParticipants * 100).toFixed(0);
  
  if (loveCount > yesCount) {
    return `"${movie.title}" won because it received the highest LOVE votes with ${agreement}% participant agreement.`;
  } else if (agreement > 70) {
    return `"${movie.title}" was selected due to strong consensus with ${agreement}% positive votes.`;
  }
  return `"${movie.title}" emerged as the winner with a score of ${movie.score} points.`;
}
