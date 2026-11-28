import React from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * AppBackground Component
 * Renders the Luxury Digital Library & Glowing AI Brain atmosphere for SkillNova AI.
 * 
 * - Dark Mode: Cinematic deep charcoal foundation with realistic bookshelves, glowing neural
 *   brain connections, and warm architectural lighting.
 * - Light Mode: Clean ivory atmospheric veil preserving the library shelves and neural network
 *   geometry with high contrast and zero visual noise for dashboard cards.
 */
export default function AppBackground() {
  const { isDark } = useTheme();

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Base Solid Color Foundation */}
      <div 
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark ? 'bg-[#111111]' : 'bg-[#F3EDE2]'
        }`} 
      />

      {/* Realistic Library Bookshelves & Glowing AI Brain Image */}
      <picture className="absolute inset-0 w-full h-full">
        <source srcSet="/skillnova-library-brain-bg.webp" type="image/webp" />
        <img 
          src="/skillnova-library-brain-bg.jpg" 
          alt="" 
          className={`w-full h-full object-cover object-center transition-all duration-700 ${
            isDark 
              ? 'opacity-45 mix-blend-luminosity brightness-90 contrast-125' 
              : 'opacity-32 mix-blend-multiply brightness-[1.01] contrast-[1.10]'
          }`}
        />
      </picture>

      {/* Atmospheric Lighting Overlays */}
      {isDark ? (
        <>
          {/* Dark Architectural Lighting and Warm Gold Ambient Overlays */}
          <div 
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background: 'radial-gradient(ellipse at 50% 35%, rgba(198, 161, 106, 0.14) 0%, rgba(17, 17, 17, 0.50) 55%, rgba(17, 17, 17, 0.92) 100%)'
            }}
          />
          {/* Subtle center neural glow */}
          <div 
            className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[550px] rounded-full blur-[140px] pointer-events-none opacity-30"
            style={{
              background: 'radial-gradient(circle, rgba(198, 161, 106, 0.35) 0%, rgba(35, 25, 15, 0.1) 70%, transparent 100%)'
            }}
          />
        </>
      ) : (
        <>
          {/* Warm Ivory Atmosphere Veil for Crisp High-Contrast Light Mode */}
          <div 
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              background: 'radial-gradient(ellipse at 50% 35%, rgba(243, 237, 226, 0.55) 0%, rgba(243, 237, 226, 0.85) 60%, #F3EDE2 100%)'
            }}
          />
          {/* Warm golden ambient highlight radiating from neural network center */}
          <div 
            className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[480px] rounded-full blur-[140px] pointer-events-none opacity-28"
            style={{
              background: 'radial-gradient(circle, rgba(181, 139, 82, 0.28) 0%, rgba(152, 109, 50, 0.10) 50%, transparent 75%)'
            }}
          />
        </>
      )}
    </div>
  );
}
