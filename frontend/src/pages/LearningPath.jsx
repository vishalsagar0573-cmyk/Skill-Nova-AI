import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Target, 
  CheckCircle2, 
  Loader2, 
  Calendar, 
  ArrowLeft,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import SimpleLearningPath from '../components/learning_path/SimpleLearningPath';
import { useTheme } from '../context/ThemeContext';

export default function LearningPath() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [targetRole, setTargetRole] = useState(null);
  const [readinessScore, setReadinessScore] = useState(0);

  useEffect(() => {
    fetchTargetRole();
  }, []);

  const fetchTargetRole = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/skill-gap/me');
      if (res.data) {
        setTargetRole(res.data.target_role || null);
        setReadinessScore(res.data.career_readiness_score || 0);
      }
    } catch (err) {
      console.warn('Skill gap endpoint warning:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePathSynced = (pathData) => {
    if (pathData?.target_role && !targetRole) {
      setTargetRole(pathData.target_role);
    }
    if (pathData?.career_readiness_score !== undefined) {
      setReadinessScore(pathData.career_readiness_score);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] gap-3">
        <Loader2 className={`w-10 h-10 animate-spin ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        <p className="text-sm font-semibold text-slate-600 dark:text-[#A7A29A]">
          Loading Personalized Learning Folio...
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl">
      {/* Header & Global Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold mb-2 shadow-sm ${
            isDark 
              ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
              : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <BookOpen className="w-3.5 h-3.5" />
            <span>Curated Curriculum & Milestone Tracker</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display text-slate-900 dark:text-[#F3EBDD] flex items-center gap-3">
            Personalized <span className="font-display italic gradient-text">Learning Folio</span>
          </h1>
          <p className={`mt-1 text-sm md:text-base flex items-center gap-2 ${
            isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
          }`}>
            <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
            <span>Targeting <strong className={`font-semibold ${isDark ? 'text-[#F3EBDD]' : 'text-[#202333]'}`}>{targetRole || 'your target role'}</strong> with verified primary & supplementary resources.</span>
          </p>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/skill-gap"
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border text-xs md:text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-sm ${
              isDark 
                ? 'bg-[#222222]/80 hover:bg-[#222222] border-[#B88952]/30 text-[#DCCDB8] hover:text-[#F3EBDD]' 
                : 'bg-[#FFFCF6] hover:bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]'
            }`}
          >
            <ArrowLeft className={`w-4 h-4 ${isDark ? 'text-[#B88952]' : 'text-[#7E5824]'}`} />
            <span>Back to Skill Gap</span>
          </Link>

          <Link
            to="/career-prediction"
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#986D32] to-[#B58B52] dark:from-[#B88952] dark:to-[#A07340] hover:opacity-95 text-white dark:text-[#F3EBDD] text-xs md:text-sm font-bold border border-[#B58B52]/40 shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Career Prediction</span>
          </Link>
        </div>
      </div>

      {/* Embedded SimpleLearningPath Component */}
      <div className="mb-8">
        <SimpleLearningPath 
          targetRole={targetRole} 
          onProgressUpdated={handlePathSynced} 
        />
      </div>
    </div>
  );
}
