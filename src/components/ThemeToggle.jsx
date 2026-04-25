import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 border-2 backdrop-blur-sm"
      style={{
        background: isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.7)',
        borderColor: isDark ? '#00ffff' : '#0066cc',
        color: isDark ? '#00ffff' : '#0066cc',
        boxShadow: isDark ? '0 0 10px rgba(0, 255, 255, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.2)'
      }}
    >
      <span className="text-lg">{isDark ? '☀️' : '🌙'}</span>
      <span className="font-mono text-sm">{isDark ? 'LIGHT' : 'DARK'}</span>
    </button>
  );
}
