import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * ThemeToggle Component
 * Renders the segmented pill theme switch: [ (Moon) Dark | Light (Sun) ]
 * 
 * - Dark Mode: #252525 background with #C6A16A gold active pill
 * - Light Mode: #F0E7D9 background with white active pill & #202333 text
 * - Identical dimensions, padding, font weights, and icon sizes across both themes
 */
export default function ThemeToggle({ size = 'md', className = '' }) {
  const { isDark, setTheme } = useTheme();

  return (
    <div 
      className={`inline-flex items-center p-1 rounded-full border transition-colors select-none ${
        isDark 
          ? 'bg-[#252525] border-[rgba(198,161,106,0.25)]' 
          : 'bg-[#F0E7D9] border-[#DCCBB1]'
      } ${className}`}
      role="radiogroup"
      aria-label="Color theme selector"
    >
      {/* Dark Option */}
      <button
        type="button"
        role="radio"
        aria-checked={isDark}
        onClick={() => setTheme('dark')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 focus:outline-none ${
          isDark
            ? 'bg-gradient-to-r from-[#C6A16A] to-[#B58B52] text-[#111111] font-bold shadow-sm'
            : 'text-[#625B50] hover:text-[#202333]'
        }`}
        title="Switch to Dark Theme"
      >
        <Moon className={`w-3.5 h-3.5 transition-transform duration-200 ${isDark ? 'scale-110 text-[#111111]' : ''}`} />
        <span>Dark</span>
      </button>

      {/* Light Option */}
      <button
        type="button"
        role="radio"
        aria-checked={!isDark}
        onClick={() => setTheme('light')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 focus:outline-none ${
          !isDark
            ? 'bg-[#FFFCF6] text-[#202333] font-bold border border-[#DCCBB1] shadow-sm'
            : 'text-[#B5ADA1] hover:text-[#F5F0E8]'
        }`}
        title="Switch to Light Theme"
      >
        <Sun className={`w-3.5 h-3.5 transition-transform duration-200 ${!isDark ? 'scale-110 text-[#986D32]' : ''}`} />
        <span>Light</span>
      </button>
    </div>
  );
}
