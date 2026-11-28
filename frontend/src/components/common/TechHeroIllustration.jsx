import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Cpu, GraduationCap, Briefcase, Sparkles, TrendingUp } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function TechHeroIllustration() {
  const { isDark } = useTheme();

  return (
    <div className="relative w-full max-w-lg lg:max-w-xl mx-auto flex items-center justify-center py-6 select-none">
      {/* Ambient background glow */}
      <div 
        className="absolute inset-0 rounded-full blur-[90px] pointer-events-none transition-all duration-500 bg-gradient-to-tr from-[#B88952]/20 via-[#D4AF78]/15 to-[#35291F]/30" 
      />

      {/* Floating Badge 1: Top-Left Code </>, floating animation */}
      <motion.div
        animate={{ y: [-6, 6, -6], rotate: [-2, 2, -2] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-1 -left-2 sm:left-4 z-20 flex items-center gap-2 px-3.5 py-2 rounded-2xl border backdrop-blur-xl shadow-xl ${
          isDark ? 'border-[#B88952]/30 bg-[#171717]/90 text-[#D4AF78]' : 'border-[#DCCBB1] bg-[#FFFCF6]/95 text-[#7E5824]'
        }`}
      >
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono font-bold text-sm ${
          isDark ? 'bg-[#B88952]/15' : 'bg-[#7E5824]/10'
        }`}>
          <Code2 className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        </div>
        <span className="text-xs font-semibold tracking-wide font-display">Clean Code</span>
      </motion.div>

      {/* Floating Badge 2: Top-Right AI Microchip */}
      <motion.div
        animate={{ y: [6, -6, 6], rotate: [1, -2, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        className={`absolute -top-3 right-2 sm:right-6 z-20 flex items-center gap-2 px-3.5 py-2 rounded-2xl border backdrop-blur-xl shadow-xl ${
          isDark ? 'border-[#B88952]/30 bg-[#171717]/90 text-[#D4AF78]' : 'border-[#DCCBB1] bg-[#FFFCF6]/95 text-[#7E5824]'
        }`}
      >
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${
          isDark ? 'bg-[#B88952]/15' : 'bg-[#7E5824]/10'
        }`}>
          <Cpu className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        </div>
        <span className="text-xs font-semibold tracking-wide font-display">AI Scoring</span>
      </motion.div>

      {/* Floating Badge 3: Bottom-Left Graduation Cap */}
      <motion.div
        animate={{ y: [5, -5, 5], rotate: [-1, 2, -1] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className={`absolute -bottom-2 -left-3 sm:left-2 z-20 flex items-center gap-2 px-3.5 py-2 rounded-2xl border backdrop-blur-xl shadow-xl ${
          isDark ? 'border-[#B88952]/30 bg-[#171717]/90 text-[#DCCDB8]' : 'border-[#DCCBB1] bg-[#FFFCF6]/95 text-[#625B50]'
        }`}
      >
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${
          isDark ? 'bg-[#B88952]/15' : 'bg-[#7E5824]/10'
        }`}>
          <GraduationCap className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        </div>
        <span className="text-xs font-semibold tracking-wide">120+ Curated Folios</span>
      </motion.div>

      {/* Floating Badge 4: Bottom-Right Career Matches */}
      <motion.div
        animate={{ y: [-5, 5, -5], rotate: [2, -1, 2] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className={`absolute -bottom-2 -right-3 sm:right-4 z-20 flex items-center gap-2 px-3.5 py-2 rounded-2xl border backdrop-blur-xl shadow-xl ${
          isDark ? 'border-[#B88952]/30 bg-[#171717]/90 text-[#F3EBDD]' : 'border-[#DCCBB1] bg-[#FFFCF6]/95 text-[#202333]'
        }`}
      >
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${
          isDark ? 'bg-[#B88952]/15' : 'bg-[#7E5824]/10'
        }`}>
          <Briefcase className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        </div>
        <span className="text-xs font-semibold tracking-wide font-display">14 Career Roles</span>
      </motion.div>

      {/* Isometric/Perspective Laptop Device */}
      <div className="relative w-full z-10 flex flex-col items-center">
        {/* Laptop Screen Bezel */}
        <div 
          className={`w-[86%] sm:w-[84%] aspect-[16/10] rounded-2xl sm:rounded-3xl border-2 p-2 sm:p-3 relative transition-all duration-300 shadow-2xl ${
            isDark 
              ? 'bg-[#171717] border-[#B88952]/30 shadow-[0_20px_60px_rgba(0,0,0,0.8)]' 
              : 'bg-[#22201D] border-[#DCCBB1] shadow-[0_20px_50px_rgba(32,35,51,0.18)]'
          }`}
        >
          {/* Camera Dot */}
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#B88952]/40" />

          {/* Screen Inner Display Area */}
          <div 
            className={`w-full h-full rounded-xl sm:rounded-2xl overflow-hidden p-3 sm:p-4 flex flex-col justify-between border relative ${
              isDark ? 'bg-[#0e0e0e] border-[#B88952]/20' : 'bg-[#F8F4EC] border-[#DCCBB1]'
            }`}
          >
            {/* Top Display Window Controls & Title */}
            <div className="flex items-center justify-between pb-2 border-b border-[#B88952]/15">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F16C83]/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF78]/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#B88952]/80 inline-block" />
              </div>
              <div className={`flex items-center gap-1 text-[10px] font-mono ${
                isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
              }`}>
                <Sparkles className={`w-3 h-3 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                <span>skillnova.dashboard.live</span>
              </div>
              <div className="w-12 h-2 rounded-full bg-[#B88952]/20" />
            </div>

            {/* Display Content: Simulated Interactive Dashboard */}
            <div className="grid grid-cols-12 gap-2.5 py-1.5 flex-1 items-center">
              {/* Left Widget: Domain Competency Bars */}
              <div className={`col-span-7 rounded-xl p-2.5 space-y-2 border ${
                isDark ? 'bg-[#171717]/80 border-[#B88952]/20' : 'bg-[#FFFCF6] border-[#DCCBB1]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold font-display ${
                    isDark ? 'text-[#F3EBDD]' : 'text-[#202333]'
                  }`}>Domain Readiness</span>
                  <span className={`text-[9px] font-bold ${
                    isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                  }`}>96% Optimal</span>
                </div>
                <div className="space-y-1.5">
                  <div>
                    <div className={`flex justify-between text-[8px] mb-0.5 ${
                      isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                    }`}>
                      <span>Programming</span>
                      <span>92%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#B88952] to-[#D4AF78] rounded-full w-[92%]" />
                    </div>
                  </div>
                  <div>
                    <div className={`flex justify-between text-[8px] mb-0.5 ${
                      isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                    }`}>
                      <span>Backend & Database</span>
                      <span>88%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#A07340] to-[#D4AF78] rounded-full w-[88%]" />
                    </div>
                  </div>
                  <div>
                    <div className={`flex justify-between text-[8px] mb-0.5 ${
                      isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                    }`}>
                      <span>Cloud & DevOps</span>
                      <span>84%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#B88952] to-[#F3EBDD] rounded-full w-[84%]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Widget: Radial Career Prediction Meter */}
              <div className={`col-span-5 rounded-xl p-2.5 flex flex-col items-center justify-center text-center h-full border ${
                isDark ? 'bg-[#171717]/80 border-[#B88952]/20' : 'bg-[#FFFCF6] border-[#DCCBB1]'
              }`}>
                <div className={`w-12 h-12 rounded-full border-4 border-[#B88952] flex items-center justify-center mb-1 ${
                  isDark ? 'border-t-[#D4AF78]' : 'border-t-[#7E5824]'
                }`}>
                  <TrendingUp className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                </div>
                <span className={`text-[10px] font-bold font-display leading-tight ${
                  isDark ? 'text-[#F3EBDD]' : 'text-[#202333]'
                }`}>Data Engineer</span>
                <span className={`text-[8px] ${
                  isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                }`}>Top Match • 88%</span>
              </div>
            </div>

            {/* Bottom Status Ticker */}
            <div className={`pt-2 border-t border-[#B88952]/15 flex items-center justify-between text-[9px] ${
              isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
            }`}>
              <span className="flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                  isDark ? 'bg-[#D4AF78]' : 'bg-[#7E5824]'
                }`} />
                <span>11 XGBoost Features Synchronized</span>
              </span>
              <span className={`font-semibold ${
                isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
              }`}>Ready for Review</span>
            </div>
          </div>
        </div>

        {/* Laptop Base & Keyboard Well */}
        <div 
          className="w-[98%] sm:w-[96%] h-3.5 sm:h-4 rounded-b-xl border-t-0 border border-[#B88952]/30 transition-all duration-300 relative shadow-xl bg-gradient-to-b from-[#222222] to-[#171717]"
        >
          {/* Laptop Base Opening Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 sm:w-20 h-1 sm:h-1.5 rounded-b-md bg-[#35291F]" />
        </div>

        {/* Floor Glow Reflection */}
        <div 
          className="w-[80%] h-4 -mt-1 rounded-full blur-md bg-[#B88952]/25"
        />
      </div>
    </div>
  );
}
