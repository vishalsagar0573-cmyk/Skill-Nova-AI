import React from 'react';
import { Link } from 'react-router-dom';

/**
 * SkillNovaLogo Component
 * Renders the redesigned official SkillNova AI brand logo.
 * 
 * Master assets:
 * - /assets/skillnova-logo.svg (Vector SVG)
 * - /assets/skillnova-logo.png (1040x240 High-Res Anti-Aliased RGBA PNG)
 * 
 * Features:
 * - Abstract geometric 'S' mark + upward career growth vector + AI nova starburst
 * - Dual-tone Antique Gold (#C6A16A / #D4AF78)
 * - 100% transparent background (no artificial dark boxes or containers)
 * - High contrast and crystal clarity in both Dark Mode and Light Mode
 */
export default function SkillNovaLogo({ 
  size = 'md', 
  to = '/', 
  className = '', 
  withLink = true,
  alt = 'SkillNova AI' 
}) {
  const sizeClasses = {
    xs: 'h-6 sm:h-7',
    sm: 'h-7 sm:h-8',
    md: 'h-8 sm:h-9 md:h-10',
    lg: 'h-10 sm:h-11 md:h-12',
    xl: 'h-12 sm:h-14 md:h-16',
  };

  const selectedHeight = sizeClasses[size] || sizeClasses.md;

  const imageElement = (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/assets/skillnova-logo.png"
        alt={alt}
        className={`w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02] ${selectedHeight}`}
        loading="eager"
        decoding="async"
      />
    </div>
  );

  if (!withLink) {
    return imageElement;
  }

  return (
    <Link 
      to={to} 
      className="inline-flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A16A] rounded-lg transition-opacity hover:opacity-90"
      aria-label="SkillNova AI Home"
    >
      {imageElement}
    </Link>
  );
}
