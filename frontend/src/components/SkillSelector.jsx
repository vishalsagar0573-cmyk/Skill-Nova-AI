import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Check, Plus, X, Sparkles, AlertCircle, Layers } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const SKILL_CATEGORIES = {
  Programming: [
    'Python', 'Java', 'JavaScript', 'TypeScript', 'C', 'C++', 'C#', 
    'R', 'Go', 'PHP', 'Ruby', 'Kotlin', 'Swift'
  ],
  Frontend: [
    'HTML', 'CSS', 'React', 'Angular', 'Vue.js', 'Next.js', 
    'Bootstrap', 'Tailwind CSS'
  ],
  Backend: [
    'Node.js', 'Express.js', 'FastAPI', 'Django', 'Flask', 
    'Spring Boot', 'ASP.NET', 'REST APIs', 'GraphQL'
  ],
  Database: [
    'MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Oracle', 
    'Redis', 'Firebase'
  ],
  'AI / ML': [
    'Machine Learning', 'Deep Learning', 'Artificial Intelligence', 
    'Natural Language Processing', 'Computer Vision', 'TensorFlow', 
    'PyTorch', 'Scikit-learn', 'Generative AI', 'Large Language Models'
  ],
  Cloud: [
    'AWS', 'Microsoft Azure', 'Google Cloud', 'Docker', 
    'Kubernetes', 'CI/CD'
  ],
  Tools: [
    'Git', 'GitHub', 'Linux', 'Postman', 'VS Code', 
    'Jupyter Notebook', 'Figma', 'Power BI', 'Tableau'
  ],
};

const ALL_PREDEFINED_SKILLS = Object.values(SKILL_CATEGORIES).flat();

/**
 * SkillSelector Component
 * Provides an interactive, searchable, category-filtered multi-select skill & technology picker.
 *
 * @param {string} value - Comma-separated string of selected skills (e.g. "Python, React, FastAPI")
 * @param {function} onChange - Callback triggered with updated comma-separated string
 * @param {string} label - Input label (e.g. "Technical Skills" or "Technologies Used")
 * @param {string} type - 'skills' | 'technologies' (controls text context)
 * @param {string} placeholder - Search bar placeholder
 * @param {string} customPlaceholder - Custom skill input placeholder
 */
export default function SkillSelector({
  value = '',
  onChange,
  label = 'Technical Skills',
  type = 'skills',
  placeholder = 'Search skills (e.g. Python, React, SQL)...',
  customPlaceholder = 'Enter a custom skill (e.g. Spring Boot)'
}) {
  const { isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [customInput, setCustomInput] = useState('');
  const [inputError, setInputError] = useState('');

  // Parse comma-separated value into array of unique trimmed strings
  const selectedSkills = useMemo(() => {
    if (!value) return [];
    const rawList = Array.isArray(value) ? value : value.split(',');
    
    // Deduplicate case-insensitively while preserving first occurrence casing
    const seen = new Set();
    const result = [];
    for (const item of rawList) {
      const trimmed = item.trim();
      if (!trimmed) continue;
      const lower = trimmed.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        result.push(trimmed);
      }
    }
    return result;
  }, [value]);

  // Categories list including 'All'
  const categories = useMemo(() => ['All', ...Object.keys(SKILL_CATEGORIES)], []);

  // Helper to check if a skill is selected (case-insensitive)
  const isSelected = (skillName) => {
    if (!skillName) return false;
    const target = skillName.trim().toLowerCase();
    return selectedSkills.some(s => s.trim().toLowerCase() === target);
  };

  // Filter available skills based on active category and search query
  const displayedSkills = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    // When searching, search across ALL skills (predefined + custom)
    if (query) {
      // Collect all candidate skills
      const allKnown = [...ALL_PREDEFINED_SKILLS, ...selectedSkills];
      const seen = new Set();
      const searchMatches = [];
      
      for (const s of allKnown) {
        const lower = s.toLowerCase();
        if (lower.includes(query) && !seen.has(lower)) {
          seen.add(lower);
          searchMatches.push(s);
        }
      }
      return searchMatches;
    }

    // When not searching, filter by active category
    if (activeCategory === 'All') {
      return Array.from(new Set(ALL_PREDEFINED_SKILLS));
    }
    return SKILL_CATEGORIES[activeCategory] || [];
  }, [activeCategory, searchQuery, selectedSkills]);

  // Toggle selection of a skill
  const handleToggleSkill = (skill) => {
    const trimmed = skill.trim();
    if (!trimmed) return;

    let updated;
    if (isSelected(trimmed)) {
      // Deselect (remove)
      updated = selectedSkills.filter(
        s => s.trim().toLowerCase() !== trimmed.toLowerCase()
      );
    } else {
      // Select (add)
      // Check if canonical casing exists in predefined list
      const canonicalMatch = ALL_PREDEFINED_SKILLS.find(
        s => s.toLowerCase() === trimmed.toLowerCase()
      );
      const skillToAdd = canonicalMatch || trimmed;
      updated = [...selectedSkills, skillToAdd];
    }

    if (onChange) {
      onChange(updated.join(', '));
    }
  };

  // Remove a selected skill
  const handleRemoveSkill = (skillToRemove) => {
    const updated = selectedSkills.filter(
      s => s.trim().toLowerCase() !== skillToRemove.trim().toLowerCase()
    );
    if (onChange) {
      onChange(updated.join(', '));
    }
  };

  // Clear all selections
  const handleClearAll = () => {
    if (onChange) {
      onChange('');
    }
  };

  // Add custom skill
  const handleAddCustomSkill = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const trimmed = customInput.trim();

    if (!trimmed) {
      setInputError(`Please enter a ${type === 'skills' ? 'skill' : 'technology'} name.`);
      setTimeout(() => setInputError(''), 2500);
      return;
    }

    // Check for duplicate (case-insensitive)
    if (isSelected(trimmed)) {
      setInputError(`"${trimmed}" is already selected.`);
      setTimeout(() => setInputError(''), 2500);
      return;
    }

    // Check if it exists in predefined list with canonical casing
    const predefinedMatch = ALL_PREDEFINED_SKILLS.find(
      s => s.toLowerCase() === trimmed.toLowerCase()
    );
    const skillToAdd = predefinedMatch || trimmed;

    const updated = [...selectedSkills, skillToAdd];
    if (onChange) {
      onChange(updated.join(', '));
    }

    setCustomInput('');
    setInputError('');
  };

  const handleCustomKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleAddCustomSkill();
    }
  };

  return (
    <div className="space-y-4 rounded-2xl bg-[#222222]/80 border border-[#B88952]/25 p-4 md:p-5">
      {/* Label and Selected Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#B88952]/20 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#B88952]" />
          <label className="text-xs font-bold text-slate-900 dark:text-[#F3EBDD] tracking-wide uppercase font-display">
            {label}
          </label>
        </div>

        <div className="flex items-center gap-2.5">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
            isDark ? 'bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
          }`}>
            {selectedSkills.length} selected
          </span>
          {selectedSkills.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="text-[11px] text-[#625B50] dark:text-[#A7A29A] hover:text-[#F16C83] transition-colors"
              title="Clear all selections"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#625B50] dark:text-[#A7A29A]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-9 py-2.5 text-xs bg-slate-50 dark:bg-[#171717] border border-slate-200 dark:border-[#B88952]/25 rounded-xl text-slate-900 dark:text-[#F3EBDD] placeholder-slate-400 dark:placeholder-[#A7A29A]/70 focus:border-[#D4AF78] focus:outline-none focus:ring-1 focus:ring-[#D4AF78]/40 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#625B50] dark:text-[#A7A29A] hover:text-slate-900 dark:hover:text-[#F3EBDD] p-0.5 rounded-md"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide text-xs">
        {categories.map((cat) => {
          const isActive = activeCategory === cat && !searchQuery.trim();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                if (searchQuery) setSearchQuery('');
              }}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-medium transition-all text-xs flex items-center gap-1.5 ${
                isActive
                  ? 'bg-gradient-to-r from-[#B88952] to-[#A07340] text-[#F3EBDD] shadow-[0_2px_10px_rgba(184,137,82,0.3)] font-semibold border border-[#D4AF78]/40 scale-[1.02]'
                  : 'bg-slate-100 dark:bg-[#171717]/80 text-slate-600 dark:text-[#DCCDB8] hover:text-[#F3EBDD] hover:bg-[#35291F] border border-slate-200 dark:border-[#B88952]/20'
              }`}
            >
              <span>{cat}</span>
              {cat !== 'All' && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive 
                    ? isDark ? 'bg-[#35291F] text-[#D4AF78]' : 'bg-[#7E5824]/10 text-[#7E5824]' 
                    : isDark ? 'bg-[#222222] text-[#A7A29A]' : 'bg-[#F0E7D9] text-[#625B50]'
                }`}>
                  {SKILL_CATEGORIES[cat]?.length || 0}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Available Skill Chips Grid/Flex */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171717]/90 border border-slate-200 dark:border-[#B88952]/25 min-h-[110px] max-h-[210px] overflow-y-auto">
        {searchQuery.trim() && (
          <div className="mb-2.5 flex items-center justify-between text-[11px] text-slate-600 dark:text-[#A7A29A] border-b border-slate-200 dark:border-[#B88952]/15 pb-1.5">
            <span>Search results across all categories ({displayedSkills.length})</span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className={`hover:underline font-semibold ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}
            >
              Reset search
            </button>
          </div>
        )}

        {displayedSkills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {displayedSkills.map((skill) => {
              const selected = isSelected(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleToggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer select-none ${
                    selected
                      ? 'bg-gradient-to-r from-[#B88952] to-[#A07340] text-[#F3EBDD] border border-[#D4AF78]/60 shadow-[0_2px_10px_rgba(184,137,82,0.25)] font-semibold scale-[1.02]'
                      : 'bg-slate-100 dark:bg-[#222222]/80 text-slate-800 dark:text-[#DCCDB8] border border-slate-200 dark:border-[#B88952]/25 hover:border-[#D4AF78]/60 hover:bg-[#35291F] hover:text-[#F3EBDD]'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-[#F3EBDD] stroke-[2.5]" />}
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-6 text-center">
            <p className="text-xs text-slate-600 dark:text-[#A7A29A] italic mb-1">
              No matching {type} found for "{searchQuery}".
            </p>
            <p className={`text-[11px] font-medium ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>
              You can add it below as a custom {type === 'skills' ? 'skill' : 'technology'}.
            </p>
          </div>
        )}
      </div>

      {/* Custom Skill Input */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={customInput}
            onChange={(e) => {
              setCustomInput(e.target.value);
              if (inputError) setInputError('');
            }}
            onKeyDown={handleCustomKeyDown}
            placeholder={customPlaceholder}
            className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-[#171717] border border-slate-200 dark:border-[#B88952]/25 rounded-xl text-slate-900 dark:text-[#F3EBDD] placeholder-slate-400 dark:placeholder-[#A7A29A]/70 focus:border-[#D4AF78] focus:outline-none focus:ring-1 focus:ring-[#D4AF78]/40 transition-all"
          />
          <button
            type="button"
            onClick={handleAddCustomSkill}
            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 shrink-0 border ${
              isDark
                ? 'bg-[#B88952]/20 hover:bg-[#B88952]/30 text-[#D4AF78] hover:text-[#F3EBDD] border-[#B88952]/40'
                : 'bg-[#7E5824]/10 hover:bg-[#7E5824]/20 text-[#7E5824] hover:text-[#202333] border-[#7E5824]/30'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* Inline Error Message */}
        <AnimatePresence>
          {inputError && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-[11px] text-[#F16C83] flex items-center gap-1 pl-1"
            >
              <AlertCircle className="w-3 h-3" />
              <span>{inputError}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Selected Skills Section */}
      <div className="pt-3 border-t border-slate-200 dark:border-[#B88952]/20 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600 dark:text-[#DCCDB8] flex items-center gap-1.5 font-display">
            <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
            Selected {type === 'skills' ? 'Skills' : 'Technologies'} ({selectedSkills.length})
          </span>
          {selectedSkills.length > 0 && (
            <span className="text-[11px] text-[#625B50] dark:text-[#A7A29A]">Click chip X to remove</span>
          )}
        </div>

        {selectedSkills.length > 0 ? (
          <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-slate-50 dark:bg-[#171717]/90 border border-slate-200 dark:border-[#B88952]/25 min-h-[50px] max-h-[140px] overflow-y-auto">
            {selectedSkills.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-[#B88952]/25 to-[#D4AF78]/15 border border-[#B88952]/40 text-slate-900 dark:text-[#F3EBDD] text-xs font-semibold shadow-[0_2px_8px_rgba(184,137,82,0.15)] group"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className={`p-0.5 rounded-full transition-colors ${
                    isDark 
                      ? 'hover:bg-[#35291F] text-[#D4AF78] hover:text-[#F3EBDD]' 
                      : 'hover:bg-[#EAE2D5] text-[#7E5824] hover:text-[#202333]'
                  }`}
                  title={`Remove ${skill}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-white/[0.01] border border-dashed border-slate-200 dark:border-[#B88952]/20 text-center">
            <p className="text-xs text-[#625B50] dark:text-[#A7A29A] italic">
              No {type} selected yet. Select from the categories above or enter custom {type}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

