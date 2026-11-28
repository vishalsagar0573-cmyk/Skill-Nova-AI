import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Target, Loader2, Trophy, CheckCircle2, XCircle, Briefcase, 
  ChevronRight, Calculator, AlertTriangle, RefreshCw, Sparkles,
  BarChart3, ShieldCheck
} from 'lucide-react';
import axios from 'axios';
import { CircularProgress } from '../components/dashboard/DashboardComponents';
import { useTheme } from '../context/ThemeContext';

export default function JobCompatibility() {
  const { isDark } = useTheme();
  const [compatibility, setCompatibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCompatibility();
  }, []);

  const fetchCompatibility = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/job-compatibility/me');
      if (response.data) {
        setCompatibility(response.data);
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Failed to load job compatibility data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    setCalculating(true);
    setError('');
    try {
      const response = await axios.post('http://localhost:8000/api/job-compatibility/calculate');
      setCompatibility(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to calculate compatibility. Ensure your Competency Profile is generated first.');
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-3">
        <Loader2 className={`w-10 h-10 animate-spin ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        <p className="font-display text-sm font-semibold text-[#625B50] dark:text-[#A7A29A]">Loading Job Compatibility Data...</p>
      </div>
    );
  }

  if (!compatibility) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-4xl min-h-[85vh] flex flex-col items-center justify-center text-center">
        <div className="glass-card p-8 md:p-14 rounded-3xl border border-[#B88952]/25 shadow-2xl relative overflow-hidden max-w-2xl w-full">
          <div className="absolute top-[-20%] left-[-10%] w-72 h-72 bg-[#B88952]/15 rounded-full blur-[90px] -z-10" />
          <div className={`w-20 h-20 rounded-3xl border flex items-center justify-center mx-auto mb-6 shadow-md ${
            isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <Target className="w-10 h-10" />
          </div>

          <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border inline-block mb-3 font-display ${
            isDark ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'
          }`}>
            Lexical Similarity Matching
          </span>

          <h2 className="font-display text-3xl font-extrabold text-[#202333] dark:text-[#F3EBDD] mb-3">
            Job Compatibility <span className="gradient-text">Engine</span>
          </h2>
          <p className="text-[#625B50] dark:text-[#DCCDB8] mb-8 text-sm md:text-base leading-relaxed max-w-lg mx-auto">
            Evaluate your Unified Competency Profile against standard market role requirements using TF-IDF text-based lexical similarity matching with cosine similarity scoring.
          </p>
          
          {error && (
            <div className="text-[#F16C83] mb-6 p-4 bg-[#F16C83]/10 rounded-2xl border border-[#F16C83]/20 text-xs md:text-sm">
              {error}
            </div>
          )}
          
          <button 
            onClick={handleCalculate}
            disabled={calculating}
            className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] disabled:opacity-50 text-[#F3EBDD] font-bold py-3.5 px-8 rounded-xl shadow-[0_4px_20px_rgba(184,137,82,0.35)] border border-[#D4AF78]/40 transition-all flex items-center justify-center gap-2.5 mx-auto text-sm"
          >
            {calculating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#F3EBDD]" />
                <span>Running TF-IDF Cosine Matching...</span>
              </>
            ) : (
              <>
                <Calculator className="w-4 h-4 text-[#F3EBDD]" />
                <span>Calculate Compatibility</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  const scoreVal = compatibility.compatibility_score || 0;

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold mb-2 font-display ${
            isDark 
              ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
              : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <Target className="w-3.5 h-3.5" />
            <span>TF-IDF • Text-Based Lexical Similarity</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-[#202333] dark:text-[#F3EBDD] flex items-center gap-3">
            Job <span className="gradient-text">Compatibility Analysis</span>
          </h1>
          <p className="text-[#625B50] dark:text-[#DCCDB8] mt-1 text-sm md:text-base flex items-center gap-2">
            <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> 
            <span>Lexical similarity computed against industry standard role competencies.</span>
          </p>
        </div>

        {/* Action Button */}
        <button 
          onClick={handleCalculate}
          disabled={calculating}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs md:text-sm font-bold shadow-[0_4px_20px_rgba(184,137,82,0.35)] border border-[#D4AF78]/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {calculating ? <Loader2 className="w-4 h-4 animate-spin text-[#F3EBDD]" /> : <RefreshCw className="w-4 h-4 text-[#F3EBDD]" />}
          <span>{calculating ? 'Recalculating...' : 'Recalculate Compatibility'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#F16C83]/10 border border-[#F16C83]/30 text-xs text-[#F16C83]">
          {error}
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Best Match Card & Evaluated Roles */}
        <div className="lg:col-span-5 space-y-6">
          {/* Best Match Card */}
          <div className="glass-card-career rounded-3xl p-6 md:p-8 border border-[#D4AF78]/40 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-40 h-40 bg-[#B88952]/15 rounded-full blur-[60px] -z-10" />
            
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider font-display border ${
                  isDark 
                    ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40' 
                    : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
                }`}>
                  <Trophy className="w-3.5 h-3.5" /> Best Match
                </span>
                <span className="text-xs font-semibold text-[#625B50] dark:text-[#A7A29A] font-display">Cosine Similarity</span>
              </div>

              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-[#202333] dark:text-[#F3EBDD] mb-1">
                {compatibility.best_role}
              </h2>
              <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mb-6">Highest lexical alignment with your normalized competency profile</p>
            </div>

            <div className="flex justify-center my-2">
              <CircularProgress 
                percentage={scoreVal}
                size={140}
                strokeWidth={10}
                color="gold"
                label="Lexical Match"
                subtitle="TF-IDF Cosine Score"
              />
            </div>

            <div className="pt-4 border-t border-[#B88952]/15 mt-4 text-center">
              <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">
                Evaluated across technical skill frequencies, keywords, and domain terminology.
              </p>
            </div>
          </div>

          {/* All Evaluated Roles */}
          <div className="glass-card rounded-3xl p-6 border border-[#B88952]/25">
            <div className="flex items-center gap-2.5 mb-5">
              <div className={`p-2 rounded-xl border ${
                isDark 
                  ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
                  : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
              }`}>
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD]">Role Compatibility Rankings</h3>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Full TF-IDF score comparison across target roles</p>
              </div>
            </div>

            <div className="space-y-4">
              {compatibility.matches?.map((match, idx) => {
                const isTop = match.role === compatibility.best_role;
                return (
                  <div key={idx} className="group">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className={`font-semibold font-display ${
                        isTop 
                          ? isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]' 
                          : 'text-[#202333] dark:text-[#F3EBDD]'
                      }`}>
                        {match.role}
                      </span>
                      <span className={`font-display font-bold ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>{Math.round(match.score)}%</span>
                    </div>
                    <div className={`w-full rounded-full h-2 overflow-hidden border ${
                      isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
                    }`}>
                      <div 
                        style={{ width: `${match.score}%` }}
                        className={`h-full rounded-full transition-all duration-700 ${
                          isTop 
                            ? 'bg-gradient-to-r from-primary to-secondary' 
                            : 'bg-gradient-to-r from-[#8E6334] to-primary'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Reasoning, Matched & Missing Skills */}
        <div className="lg:col-span-7 space-y-6">
          {/* Recommendation Reasons */}
          <div className="glass-card rounded-3xl p-6 md:p-8 border border-[#B88952]/25">
            <div className="flex items-center gap-3 mb-5">
              <div className={`p-2.5 rounded-2xl border ${
                isDark 
                  ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
                  : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
              }`}>
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Recommendation Rationale</h3>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Algorithmic factors driving compatibility with {compatibility.best_role}</p>
              </div>
            </div>

            <div className="space-y-3">
              {compatibility.recommendation_reason?.map((reason, idx) => (
                <div 
                  key={idx} 
                  className={`p-4 rounded-2xl border flex items-start gap-3 transition-colors ${
                    isDark 
                      ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)] hover:border-[#C6A16A]/40' 
                      : 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#7E5824]/50 hover:bg-[#F0E7D9] shadow-xs'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-text-main leading-relaxed">{reason}</p>
                </div>
              ))}
              {(!compatibility.recommendation_reason || compatibility.recommendation_reason.length === 0) && (
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A] italic py-2">No recommendation rationale recorded.</p>
              )}
            </div>
          </div>

          {/* Matched vs Missing Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matched Skills */}
            <div className="glass-card rounded-3xl p-6 border border-[#B88952]/25">
              <div className="flex items-center gap-2.5 mb-4">
                <div className={`p-2 rounded-xl border ${
                  isDark 
                    ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
                    : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
                }`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#202333] dark:text-[#F3EBDD]">Matched Skills</h3>
                  <p className="text-[11px] text-[#625B50] dark:text-[#A7A29A]">Aligned with role prerequisites ({compatibility.matched_skills?.length || 0})</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {compatibility.matched_skills?.map((skill, idx) => (
                  <span 
                    key={idx} 
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}
                  >
                    <CheckCircle2 className="w-3 h-3 text-current" /> {skill}
                  </span>
                ))}
                {(!compatibility.matched_skills || compatibility.matched_skills.length === 0) && (
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A] italic py-2">No matched skills identified.</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="glass-card rounded-3xl p-6 border border-[#B88952]/25">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2 rounded-xl bg-[#F16C83]/15 border border-[#F16C83]/25 text-[#F16C83]">
                  <XCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#202333] dark:text-[#F3EBDD]">Missing Skills</h3>
                  <p className="text-[11px] text-[#625B50] dark:text-[#A7A29A]">Identified gaps for target role ({compatibility.missing_skills?.length || 0})</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {compatibility.missing_skills?.map((item, idx) => {
                  const skillName = typeof item === 'object' ? item.skill : item;
                  const importance = typeof item === 'object' ? item.importance : 'medium';
                  const isHigh = importance === 'high';
                  
                  return (
                    <span 
                      key={idx} 
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                        isHigh 
                          ? 'bg-[#F16C83]/15 text-[#F16C83] border-[#F16C83]/30' 
                          : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                      }`}
                      title={`Importance: ${importance}`}
                    >
                      {isHigh ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />} 
                      {skillName}
                    </span>
                  );
                })}
                {(!compatibility.missing_skills || compatibility.missing_skills.length === 0) && (
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A] italic py-2">No missing skills! Excellent fit.</p>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

