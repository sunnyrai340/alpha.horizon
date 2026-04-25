import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API_KEY = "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";

export default function ChatAssistant({ movies }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "🎬 Hi! I'm your AI movie assistant. Ask me anything like:\n• 'Suggest a fun action movie'\n• 'What should I watch tonight?'\n• 'Movies like Interstellar'\n• 'Best drama with high rating'"
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = async (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Local AI fallback - works offline
    const findMoviesByCriteria = (criteria) => {
      return movies
        .filter(m => {
          let match = true;
          if (criteria.genre) match = match && m.genre.toLowerCase().includes(criteria.genre);
          if (criteria.mood) match = match && m.mood?.some(mood => mood.includes(criteria.mood));
          if (criteria.industry) match = match && m.industry.toLowerCase().includes(criteria.industry);
          if (criteria.minRating) match = match && m.rating >= criteria.minRating;
          return match;
        })
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
    };

    // Try API first, fallback to local if fails
    try {
      console.log('Sending request to OpenRouter API...');
      
      const response = await fetch("https://api.openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.href,
          "X-Title": "Film Fusion Movie App"
        },
        body: JSON.stringify({
          model: "meta-llama/llama-3.1-8b-instruct:free",
          messages: [
            { role: "system", content: "You are a helpful movie assistant" },
            { role: "user", content: userMessage }
          ],
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      console.log('API Response:', data);
      
      return data.choices?.[0]?.message?.content;
    } catch (error) {
      console.log('API failed, using local AI fallback:', error.message);
      
      // Local AI logic - smart pattern matching
      let genre = null, mood = null, industry = null, minRating = null;
      
      // Extract genre
      if (lowerMessage.includes('action')) genre = 'action';
      else if (lowerMessage.includes('comedy') || lowerMessage.includes('funny')) genre = 'comedy';
      else if (lowerMessage.includes('drama')) genre = 'drama';
      else if (lowerMessage.includes('sci-fi') || lowerMessage.includes('scifi') || lowerMessage.includes('science')) genre = 'sci-fi';
      else if (lowerMessage.includes('thriller')) genre = 'thriller';
      else if (lowerMessage.includes('horror')) genre = 'horror';
      
      // Extract mood
      if (lowerMessage.includes('fun') || lowerMessage.includes('funny')) mood = 'fun';
      else if (lowerMessage.includes('emotional')) mood = 'emotional';
      else if (lowerMessage.includes('dark')) mood = 'dark';
      else if (lowerMessage.includes('intense')) mood = 'intense';
      else if (lowerMessage.includes('epic')) mood = 'epic';
      else if (lowerMessage.includes('mass')) mood = 'mass';
      
      // Extract industry
      if (lowerMessage.includes('bollywood')) industry = 'bollywood';
      else if (lowerMessage.includes('hollywood')) industry = 'hollywood';
      else if (lowerMessage.includes('south')) industry = 'south';
      
      // Extract rating
      if (lowerMessage.includes('high rating') || lowerMessage.includes('best')) minRating = 8.0;
      else if (lowerMessage.includes('good')) minRating = 7.5;
      
      const recommendations = findMoviesByCriteria({ genre, mood, industry, minRating });
      
      if (recommendations.length === 0) {
        // Default recommendations
        const defaults = movies.sort((a, b) => b.rating - a.rating).slice(0, 3);
        return `🎬 Here are some top-rated movies you might enjoy:\n\n` +
          defaults.map((m, i) => `${i + 1}. **${m.title}** (${m.genre}, ⭐${m.rating})\n   ${m.description}`).join('\n\n') +
          `\n\nTry asking for specific genres like "action", "comedy", or moods like "emotional", "intense"!`;
      }
      
      let response = `🎯 Based on your request, here are my top recommendations:\n\n`;
      response += recommendations.map((m, i) => 
        `${i + 1}. **${m.title}** (${m.genre}, ${m.runtime}, ⭐${m.rating})\n   ${m.description}\n   Mood: ${m.mood?.join(', ')}`
      ).join('\n\n');
      
      response += `\n\n💡 All of these match what you're looking for! Which one interests you?`;
      
      return response;
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) {
      if (!input.trim()) {
        setShowError(true);
        setTimeout(() => setShowError(false), 2000);
      }
      return;
    }

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    const aiResponse = await generateAIResponse(userMessage);
    
    setMessages(prev => [...prev, { role: "assistant", content: aiResponse }]);
    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full shadow-2xl flex items-center justify-center text-3xl hover:shadow-cyan-500/50 transition-all"
        style={{ boxShadow: '0 0 30px rgba(0, 255, 255, 0.5)' }}
      >
        {isOpen ? "✕" : "🤖"}
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-2rem)] h-[500px] bg-gray-900 border-2 border-cyan-500 rounded-2xl shadow-2xl flex flex-col"
            style={{ boxShadow: '0 0 40px rgba(0, 255, 255, 0.3)' }}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-700 bg-gradient-to-r from-cyan-900 to-purple-900 rounded-t-xl">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>🤖</span>
                <span>AI Movie Assistant</span>
              </h3>
              <p className="text-sm text-cyan-300 mt-1">Powered by AI • Ask anything!</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl p-3 ${
                      msg.role === "user"
                        ? "bg-gradient-to-r from-cyan-600 to-purple-600 text-white"
                        : "bg-gray-800 text-gray-200 border border-gray-700"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-800 rounded-xl p-3 border border-gray-700">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-700">
              {showError && (
                <div className="mb-2 px-3 py-2 bg-red-900 border border-red-500 rounded-lg animate-glitch-color">
                  <p className="text-sm text-red-300">⚠️ Please type a message first!</p>
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about movies..."
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 text-sm"
                  disabled={isLoading}
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg font-medium disabled:opacity-50 hover:from-cyan-400 hover:to-purple-400 transition-all animate-glitch-color"
                >
                  Send
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
