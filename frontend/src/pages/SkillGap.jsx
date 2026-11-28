import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Loader2, TrendingUp, AlertCircle, BookOpen, Clock, Calendar, 
  CheckCircle2, ChevronRight, Activity, Zap, Map, Layers, 
  ExternalLink, Target, RefreshCw, Sparkles, Filter, ShieldCheck,
  AlertTriangle, ArrowUpRight, RotateCcw, Check, Brain, ArrowRight
} from 'lucide-react';
import axios from 'axios';
import { CircularProgress } from '../components/dashboard/DashboardComponents';
import SimpleLearningPath from '../components/learning_path/SimpleLearningPath';
import { useTheme } from '../context/ThemeContext';

export default function SkillGap() {
  const { isDark } = useTheme();
  const [skillGap, setSkillGap] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [mlPrediction, setMlPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [selectedSkillFilter, setSelectedSkillFilter] = useState('all');
  const [roadmapViewMode, setRoadmapViewMode] = useState('simple_path'); // 'simple_path' | 'weekly_timeline'

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [gapRes, profileRes] = await Promise.allSettled([
        axios.get('http://localhost:8000/api/skill-gap/me'),
        axios.get('http://localhost:8000/api/student-profile/me')
      ]);

      let profileData = null;
      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        profileData = profileRes.value.data;
        setStudentProfile(profileData);
      }

      let gapData = null;
      if (gapRes.status === 'fulfilled' && gapRes.value?.data) {
        gapData = gapRes.value.data;
      }

      // If gapData is marked stale by the backend (profile role changed), refresh via calculation endpoint cleanly
      if (gapData?.is_stale && profileData?.preferred_job_role) {
        try {
          const syncRes = await axios.post('http://localhost:8000/api/skill-gap/calculate', {
            target_role: profileData.preferred_job_role,
            sync_to_profile: false
          });
          gapData = syncRes.data;
        } catch (syncErr) {
          console.warn("Auto-sync of stale gap data failed:", syncErr);
        }
      }

      setSkillGap(gapData);

      // Fetch XGBoost ML predictions for current logged-in user
      try {
        const mlRes = await axios.post('http://localhost:8000/api/ml/predict');
        if (mlRes.data) {
          setMlPrediction(mlRes.data);
        }
      } catch (mlErr) {
        console.warn("ML Prediction status:", mlErr?.response?.data?.detail || "Not evaluated yet");
        setMlPrediction(null);
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Failed to load career intelligence data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (targetRoleOverride = null, syncToProfile = false) => {
    setAnalyzing(true);
    setError('');
    try {
      const payload = {};
      if (targetRoleOverride) {
        payload.target_role = targetRoleOverride;
        payload.sync_to_profile = syncToProfile;
      }
      const response = await axios.post('http://localhost:8000/api/skill-gap/calculate', payload);
      setSkillGap(response.data);
      if (syncToProfile && targetRoleOverride) {
        setStudentProfile(prev => prev ? { ...prev, preferred_job_role: targetRoleOverride } : null);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze skill gap. Please ensure your Competency Profile and Job Compatibility analysis are generated first.');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-3">
        <Loader2 className={`w-10 h-10 animate-spin ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        <p className="font-display text-sm font-semibold text-slate-600 dark:text-[#A7A29A]">Loading Skill Gap Analysis...</p>
      </div>
    );
  }

  // Empty State: Analysis not yet run
  if (!skillGap) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-4xl min-h-[85vh] flex flex-col items-center justify-center text-center">
        <div className="glass-card p-8 md:p-14 rounded-3xl border border-[#B88952]/25 shadow-2xl relative overflow-hidden max-w-2xl w-full">
          <div className="absolute top-[-20%] left-[-10%] w-72 h-72 bg-[#B88952]/15 rounded-full blur-[90px] -z-10" />
          <div className={`w-20 h-20 rounded-3xl border flex items-center justify-center mx-auto mb-6 shadow-md ${
            isDark 
              ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
              : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <Activity className="w-10 h-10" />
          </div>
          
          <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border inline-block mb-3 font-display ${
            isDark 
              ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' 
              : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'
          }`}>
            Target Role Benchmarking
          </span>

          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-[#F3EBDD] mb-3">
            Skill Gap <span className="gradient-text">Engine</span>
          </h2>
          <p className="text-slate-600 dark:text-[#DCCDB8] mb-8 text-sm md:text-base leading-relaxed max-w-lg mx-auto">
            Benchmark your unified competencies against industry target requirements. Identify missing prerequisites, compute exact deficiency ratios, and generate an actionable week-by-week learning roadmap.
          </p>
          
          {error && (
            <div className="text-[#F16C83] mb-6 p-4 bg-[#F16C83]/10 rounded-2xl border border-[#F16C83]/20 text-xs md:text-sm">
              {error}
            </div>
          )}
          
          <button 
            onClick={() => handleAnalyze(studentProfile?.preferred_job_role || null, false)}
            disabled={analyzing}
            className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] disabled:opacity-50 text-[#F3EBDD] font-bold py-3.5 px-8 rounded-xl shadow-[0_4px_20px_rgba(184,137,82,0.35)] border border-[#D4AF78]/40 transition-all flex items-center justify-center gap-2.5 mx-auto text-sm"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#F3EBDD]" />
                <span>Benchmarking Missing Skills...</span>
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4 text-[#F3EBDD]" />
                <span>Analyze Skill Gap & Generate Plan</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // Calculate Priority Counts & Total Estimated Hours
  const missingSkills = skillGap.missing_skills_json || [];
  const highPriorityGaps = missingSkills.filter(s => s.importance === 'high');
  const mediumPriorityGaps = missingSkills.filter(s => s.importance === 'medium');
  const lowPriorityGaps = missingSkills.filter(s => s.importance === 'low');

  const actionPlans = skillGap.action_plan_json || [];
  const totalEstHours = actionPlans.reduce((acc, curr) => acc + (Number(curr.estimated_hours) || 0), 0);

  // Grouped resources
  const resourcesMap = skillGap.recommended_resources_json || {};
  const resourceSkillKeys = Object.keys(resourcesMap);

  const activeRole = skillGap.target_role || studentProfile?.preferred_job_role || 'General Software Engineering';
  const profileRole = studentProfile?.preferred_job_role;
  const isDifferentFromProfile = profileRole && activeRole.trim().toLowerCase() !== profileRole.trim().toLowerCase();

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl space-y-8">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold mb-2 font-display ${
            isDark 
              ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
              : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <Target className="w-3.5 h-3.5" />
            <span>Target Role Benchmark Engine</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-[#F3EBDD] flex items-center gap-3">
            Skill Gap <span className="gradient-text">& Career Readiness</span>
          </h1>
          
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm md:text-base">
            <span className="text-text-secondary">Active Targeting Role:</span>
            <span className={`font-display font-bold px-3 py-0.5 rounded-lg border ${
              isDark 
                ? 'text-[#F5F0E8] bg-[#252525] border-[rgba(198,161,106,0.3)]' 
                : 'text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]'
            }`}>
              {activeRole}
            </span>

            {/* Profile Preference Reset Action */}
            {isDifferentFromProfile && (
              <div className="flex items-center gap-2 ml-1">
                <span className="text-xs text-text-secondary">| Saved Profile Preference:</span>
                <span className="text-xs font-semibold text-primary bg-primary/15 border border-primary/30 px-2 py-0.5 rounded-md font-display">
                  {profileRole}
                </span>
                <button
                  onClick={() => handleAnalyze(profileRole, true)}
                  disabled={analyzing}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                    isDark
                      ? 'bg-[#252525] hover:bg-[#303030] text-[#D4AF78] border-[rgba(198,161,106,0.3)]'
                      : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#7E5824] border-[#DCCBB1] font-semibold'
                  }`}
                  title="Reset active target role back to your saved profile preference"
                >
                  <RotateCcw className="w-3 h-3 text-primary" />
                  <span>Reset to Profile Preference</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={() => handleAnalyze(activeRole, false)}
          disabled={analyzing}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs md:text-sm font-bold shadow-[0_4px_20px_rgba(184,137,82,0.35)] border border-[#D4AF78]/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {analyzing ? <Loader2 className="w-4 h-4 animate-spin text-[#F3EBDD]" /> : <RefreshCw className="w-4 h-4 text-[#F3EBDD]" />}
          <span>{analyzing ? 'Recalculating Gap...' : 'Recalculate Gap'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#F16C83]/10 border border-[#F16C83]/30 text-xs text-[#F16C83]">
          {error}
        </div>
      )}

      {/* Top 3 Metric Intelligence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Career Readiness Score */}
        <div 
          className="glass-card-career rounded-3xl p-6 border border-[#B88952]/35 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-2xl border ${
                isDark 
                  ? 'bg-[#B88952]/20 border-[#B88952]/35 text-[#D4AF78]' 
                  : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
              }`}>
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#625B50] dark:text-[#A7A29A] font-display">Preparedness Metric</span>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#F3EBDD]">Career Readiness</h3>
              </div>
            </div>

            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border font-display ${
              isDark 
                ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/35' 
                : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
            }`}>
              Rule-Based
            </span>
          </div>

          <div className="my-2 flex justify-center">
            <CircularProgress 
              percentage={skillGap.career_readiness_score || 0}
              size={120}
              strokeWidth={9}
              color="gold"
              label="Readiness Index"
              subtitle="Industry threshold"
            />
          </div>

          <p className="text-[11px] text-slate-600 dark:text-[#A7A29A] leading-relaxed pt-2 border-t border-[#B88952]/15 text-center">
            Calculated by evaluating normalized competencies against industry baseline requirements for <strong className="text-slate-900 dark:text-[#F3EBDD] font-display">{activeRole}</strong>.
          </p>
        </div>

        {/* Card 2: Overall Skill Gap Deficiency */}
        <div 
          className="glass-card rounded-3xl p-6 border border-[#B88952]/25 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#F16C83]/15 border border-[#F16C83]/25 text-[#F16C83]">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#625B50] dark:text-[#A7A29A] font-display">Deficiency Ratio</span>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#F3EBDD]">Overall Skill Gap</h3>
              </div>
            </div>

            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F16C83]/15 text-[#F16C83] border border-[#F16C83]/30 font-display">
              Deficit
            </span>
          </div>

          <div className="my-2 flex justify-center">
            <CircularProgress 
              percentage={skillGap.overall_gap_percentage || 0}
              size={120}
              strokeWidth={9}
              color="rose"
              label="Competency Gap"
              subtitle="Skills to acquire"
            />
          </div>

          <p className="text-[11px] text-slate-600 dark:text-[#A7A29A] leading-relaxed pt-2 border-t border-[#B88952]/15 text-center">
            Proportion of <strong className="text-slate-900 dark:text-[#F3EBDD] font-display">{activeRole}</strong> prerequisite skills that require structured learning intervention.
          </p>
        </div>

        {/* Card 3: Priority Gaps & Action Time */}
        <div 
          className="glass-card rounded-3xl p-6 border border-[#B88952]/25 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2.5 rounded-2xl border ${
              isDark 
                ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
                : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
            }`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#625B50] dark:text-[#A7A29A] font-display">Intervention Effort</span>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#F3EBDD]">Learning Distribution</h3>
            </div>
          </div>

          <div className="space-y-3">
            <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
              isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
            }`}>
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#F16C83]" /> High Priority Blockers
              </span>
              <span className="text-xs font-bold text-[#F16C83] font-display">{highPriorityGaps.length} skills</span>
            </div>

            <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
              isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
            }`}>
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" /> Medium Priority Core
              </span>
              <span className="text-xs font-bold text-primary font-display">{mediumPriorityGaps.length} skills</span>
            </div>

            <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
              isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
            }`}>
              <span className="text-xs text-text-secondary flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-secondary" /> Recommended Electives
              </span>
              <span className="text-xs font-bold text-secondary font-display">{lowPriorityGaps.length} skills</span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#B88952]/15 flex items-center justify-between text-xs text-slate-600 dark:text-[#A7A29A]">
            <span>Estimated Roadmap Commitment:</span>
            <span className={`font-extrabold font-display ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>{totalEstHours} hours</span>
          </div>
        </div>
      </div>

      {/* Navigation link to dedicated AI Career Prediction module */}
      <div className="p-4 rounded-2xl glass-card border border-[#B88952]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl border ${
            isDark 
              ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' 
              : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-slate-900 dark:text-[#F3EBDD] text-sm">Dedicated AI Career Prediction Module</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border font-display ${
                isDark 
                  ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/35' 
                  : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
              }`}>
                XGBoost Model
              </span>
            </div>
            <p className="text-slate-600 dark:text-[#A7A29A] mt-0.5">
              Explore your top-3 predicted career roles, relative confidence scores, and 11 input features on the dedicated prediction page.
            </p>
          </div>
        </div>
        <Link 
          to="/career-prediction" 
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] font-bold border border-[#D4AF78]/40 shadow-[0_4px_16px_rgba(184,137,82,0.3)] transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
        >
          <span>Open Career Prediction</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Prioritized Missing Skills Badges */}
      <motion.div 
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-border mb-8 shadow-lg"
      >
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-text-main">Prioritized Missing Skills</h3>
              <p className="text-xs text-text-secondary">Key competencies required for {skillGap.target_role} categorized by criticality</p>
            </div>
          </div>
          <span className="text-xs text-text-secondary">
            Total Gaps: <strong className="text-primary font-bold">{missingSkills.length}</strong>
          </span>
        </div>

        {missingSkills.length > 0 ? (
          <div className="space-y-4">
            {/* High Priority Cluster */}
            {highPriorityGaps.length > 0 && (
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F16C83] block mb-2 font-display">
                  Critical Prerequisite Skills (High Priority)
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {highPriorityGaps.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="px-3.5 py-1.5 rounded-xl bg-[#F16C83]/10 border border-[#F16C83]/30 text-xs font-bold text-[#F16C83] flex items-center gap-2 hover:bg-[#F16C83]/20 transition-all cursor-default"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#F16C83]" />
                      <span>{item.skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Medium Priority Cluster */}
            {mediumPriorityGaps.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary block mb-2 font-display">
                  Important Supporting Toolkits (Medium Priority)
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {mediumPriorityGaps.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="px-3.5 py-1.5 rounded-xl bg-primary/15 border border-primary/35 text-xs font-bold text-primary flex items-center gap-2 hover:bg-primary/25 transition-all cursor-default"
                    >
                      <Zap className="w-3.5 h-3.5 text-primary" />
                      <span>{item.skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Low Priority Cluster */}
            {lowPriorityGaps.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary block mb-2 font-display">
                  Recommended Additions (Low Priority)
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {lowPriorityGaps.map((item, idx) => (
                    <div 
                      key={idx} 
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-default ${
                        isDark 
                          ? 'bg-white/[0.04] border-[rgba(198,161,106,0.2)] text-[#DCCDB8]' 
                          : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#625F58]'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 text-primary" />
                      <span>{item.skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className={`p-6 text-center rounded-2xl border ${
            isDark ? 'bg-[#252525]/50 border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
          }`}>
            <CheckCircle2 className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm font-semibold text-text-main">No major skill gaps identified!</p>
            <p className="text-xs text-text-secondary">Your unified competency profile fully matches the baseline requirements for {skillGap.target_role}.</p>
          </div>
        )}
      </motion.div>

      {/* Career Roadmap Timeline */}
      <motion.div 
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-border mb-8 shadow-lg"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
            <Map className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-display text-text-main">Sequential Career Roadmap</h3>
            <p className="text-xs text-text-secondary">Four structured stages from core foundation to interview readiness</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {skillGap.career_roadmap_json?.map((stage, idx) => {
            const isCompleted = stage.status === 'Completed';
            const isInProgress = stage.status === 'In Progress';
            const stageNum = stage.stage || idx + 1;

            return (
              <div 
                key={idx}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  isInProgress 
                    ? isDark
                      ? 'bg-[#C6A16A]/15 border-[#D4AF78]/50 shadow-[0_0_24px_rgba(198,161,106,0.25)]' 
                      : 'bg-[#FFFCF6] border-[#986D32]/60 shadow-[0_0_20px_rgba(152,109,50,0.12)] ring-1 ring-[#986D32]/30'
                    : isCompleted 
                      ? isDark
                        ? 'bg-[#252525] border-[rgba(198,161,106,0.3)] shadow-sm' 
                        : 'bg-[#F0E7D9] border-[#DCCBB1] shadow-sm'
                      : isDark
                        ? 'bg-[#1D1D1D]/70 border-[rgba(198,161,106,0.1)] opacity-75'
                        : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border font-display ${
                      isInProgress 
                        ? isDark
                          ? 'bg-primary/20 text-primary border-primary/50'
                          : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                        : isCompleted 
                          ? isDark
                            ? 'bg-primary/10 text-primary border-primary/30'
                            : 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30'
                          : isDark
                            ? 'bg-card-secondary text-text-muted border-border'
                            : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                    }`}>
                      Stage {stageNum}
                    </span>

                    <span className={`text-xs font-bold ${
                      isInProgress 
                        ? isDark ? 'text-primary' : 'text-[#7E5824]'
                        : isCompleted 
                          ? isDark ? 'text-text-main' : 'text-emerald-800'
                          : isDark ? 'text-text-muted' : 'text-[#625B50]'
                    }`}>
                      {stage.status || 'Pending'}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-text-main mb-2 leading-snug">
                    {stage.title}
                  </h4>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {stage.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${
                      isInProgress 
                        ? isDark ? 'bg-primary shadow-[0_0_8px_currentColor]' : 'bg-[#986D32] shadow-[0_0_8px_rgba(152,109,50,0.5)]'
                        : isCompleted ? (isDark ? 'bg-secondary' : 'bg-emerald-600') : (isDark ? 'bg-gray-400' : 'bg-[#DCCBB1]')
                    }`} />
                    <span className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold">
                      {isCompleted ? 'Achieved' : isInProgress ? 'Active Focus' : 'Upcoming'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Learning Path & Action Plan Navigation Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
        <div className={`flex items-center p-1.5 rounded-2xl border shadow-md ${
          isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.25)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
        }`}>
          <button
            onClick={() => setRoadmapViewMode('simple_path')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              roadmapViewMode === 'simple_path'
                ? isDark
                  ? 'bg-gradient-to-r from-primary to-primary-hover text-white shadow-md'
                  : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] text-white shadow-md'
                : isDark ? 'text-[#B5ADA1] hover:text-[#F5F0E8]' : 'text-[#625B50] hover:text-[#202333]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Learning Folio</span>
          </button>
          <button
            onClick={() => setRoadmapViewMode('weekly_timeline')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              roadmapViewMode === 'weekly_timeline'
                ? isDark
                  ? 'bg-gradient-to-r from-primary to-primary-hover text-white shadow-md'
                  : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] text-white shadow-md'
                : isDark ? 'text-[#B5ADA1] hover:text-[#F5F0E8]' : 'text-[#625B50] hover:text-[#202333]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Weekly Curriculum Schedule</span>
          </button>
        </div>

        <span className="text-xs text-text-secondary">
          Target: <strong className="text-text-main font-bold">{skillGap.target_role}</strong>
        </span>
      </div>

      {roadmapViewMode === 'simple_path' ? (
        <div className="mb-8">
          <SimpleLearningPath 
            targetRole={skillGap.target_role} 
            onProgressUpdated={loadData} 
          />
        </div>
      ) : (
        /* Structured Action Plan Table */
        <motion.div 
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-6 md:p-8 border border-border mb-8 shadow-lg"
        >
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-display text-text-main">Structured Curriculum Plan</h3>
                <p className="text-xs text-text-secondary">Milestone schedule with verified study hours and learning tasks</p>
              </div>
            </div>
            <span className="text-xs text-text-secondary">
              Total Commitment: <strong className="text-primary font-bold">{totalEstHours} Hours</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-text-secondary text-xs uppercase tracking-wider font-semibold">
                  <th className="pb-3.5 px-4 font-display">Timeline</th>
                  <th className="pb-3.5 px-4 font-display">Curriculum Objective</th>
                  <th className="pb-3.5 px-4 font-display">Priority</th>
                  <th className="pb-3.5 px-4 font-display">Est. Hours</th>
                  <th className="pb-3.5 px-4 text-right font-display">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {actionPlans.map((plan, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.03] transition-colors group">
                    <td className="py-4 px-4 font-bold text-slate-900 dark:text-[#F3EBDD] whitespace-nowrap">
                      Week {plan.week}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-slate-900 dark:text-[#F3EBDD] mb-0.5">{plan.task}</p>
                      {plan.resource_url && (
                        <a 
                          href={plan.resource_url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className={`text-[11px] inline-flex items-center gap-1 transition-colors underline-offset-2 hover:underline font-semibold ${
                            isDark 
                              ? 'text-[#D4AF78] hover:text-[#F3EBDD]' 
                              : 'text-[#7E5824] hover:text-[#202333]'
                          }`}
                        >
                          Launch Direct Learning Link <ChevronRight className="w-3 h-3 text-[#B88952]" />
                        </a>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider border ${
                        plan.priority === 'high' 
                          ? 'bg-[#F16C83]/15 text-[#F16C83] border-[#F16C83]/30' 
                          : plan.priority === 'medium' 
                            ? isDark
                              ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40' 
                              : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
                            : isDark ? 'bg-white/5 text-[#DCCDB8] border-white/10' : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                      }`}>
                        {plan.priority}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-[#A7A29A] font-semibold whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#B88952]" /> {plan.estimated_hours}h
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {plan.resource_url ? (
                        <a 
                          href={plan.resource_url} 
                          target="_blank" 
                          rel="noreferrer"
                          className={`p-1.5 rounded-lg inline-flex items-center gap-1 transition-all border ${
                            isDark 
                              ? 'bg-white/5 hover:bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/20 hover:border-[#D4AF78]/40' 
                              : 'bg-[#7E5824]/10 hover:bg-[#7E5824]/20 text-[#7E5824] border-[#7E5824]/30 hover:border-[#7E5824]'
                          }`}
                          title="Open Resource"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-slate-600 dark:text-[#A7A29A]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {actionPlans.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-600 dark:text-slate-400 italic">
                      No action plan required. You're already well prepared for this role!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Curated Recommended Learning Resources */}
      <motion.div 
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 md:p-8 border border-border shadow-lg"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-display text-text-main">Curated Learning Resources</h3>
              <p className="text-xs text-text-secondary">Verified courseware and documentation aligned with missing competencies</p>
            </div>
          </div>

          {/* Skill Filter Pills */}
          {resourceSkillKeys.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedSkillFilter('all')}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                  selectedSkillFilter === 'all'
                    ? isDark
                      ? 'bg-gradient-to-r from-primary to-primary-hover text-white border-primary shadow-sm'
                      : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] text-white border-[#986D32] shadow-sm'
                    : isDark
                      ? 'text-[#B5ADA1] hover:text-[#F5F0E8] bg-[#252525] border-[rgba(198,161,106,0.2)]'
                      : 'text-[#625B50] hover:text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]'
                }`}
              >
                All Skills
              </button>
              {resourceSkillKeys.map((skill) => (
                <button
                  key={skill}
                  onClick={() => setSelectedSkillFilter(skill)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all border ${
                    selectedSkillFilter === skill
                      ? isDark
                        ? 'bg-gradient-to-r from-primary to-primary-hover text-white border-primary shadow-sm'
                        : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] text-white border-[#986D32] shadow-sm'
                      : isDark
                        ? 'text-[#B5ADA1] hover:text-[#F5F0E8] bg-[#252525] border-[rgba(198,161,106,0.2)]'
                        : 'text-[#625B50] hover:text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Resources Grid */}
        <div className="space-y-6">
          {Object.entries(resourcesMap)
            .filter(([skill]) => selectedSkillFilter === 'all' || selectedSkillFilter === skill)
            .map(([skill, resources], sIdx) => (
              <div key={sIdx} className="space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <h4 className="text-sm font-bold font-display text-text-main flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Skill Focus: <span className="text-primary">{skill}</span>
                  </h4>
                  <span className="text-xs text-text-secondary">{resources.length} verified paths</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map((res, rIdx) => (
                    <a 
                      href={res.url} 
                      target="_blank" 
                      rel="noreferrer" 
                      key={rIdx} 
                      className="block group"
                    >
                      <div className={`p-5 rounded-2xl border transition-all h-full flex flex-col justify-between relative overflow-hidden ${
                        isDark
                          ? 'bg-[#252525]/70 border-[rgba(198,161,106,0.2)] hover:border-[#D4AF78]/50 hover:bg-[#252525]'
                          : 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#986D32]/50 hover:bg-[#F0E7D9] shadow-sm'
                      }`}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-bl-full -z-10 group-hover:scale-125 transition-transform" />

                        <div>
                          <div className="flex justify-between items-center mb-2.5">
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border font-display ${
                              isDark
                                ? 'text-primary bg-primary/20 border-primary/40'
                                : 'text-[#7E5824] bg-[#986D32]/10 border-[#986D32]/30'
                            }`}>
                              {res.type || 'Course'}
                            </span>
                            <span className={`text-[11px] font-semibold ${
                              isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                            }`}>
                              {res.difficulty || 'All Levels'}
                            </span>
                          </div>

                          <h5 className={`font-bold text-sm mb-2 line-clamp-2 transition-colors ${
                            isDark 
                              ? 'text-[#F5F0E8] group-hover:text-primary' 
                              : 'text-[#202333] group-hover:text-[#7E5824]'
                          }`}>
                            {res.title}
                          </h5>

                          <p className={`text-xs line-clamp-2 leading-relaxed mb-4 ${
                            isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                          }`}>
                            {res.description}
                          </p>
                        </div>

                        <div className={`pt-3 border-t flex items-center justify-between text-xs ${
                          isDark ? 'border-border text-text-secondary' : 'border-[#DCCBB1] text-[#625B50]'
                        }`}>
                          <span className="flex items-center gap-1.5">
                            <Layers className={`w-3.5 h-3.5 ${isDark ? 'text-primary' : 'text-[#7E5824]'}`} />
                            <strong className={`font-medium ${isDark ? 'text-text-main' : 'text-[#202333]'}`}>{res.provider || 'Platform'}</strong>
                          </span>

                          <span className={`font-semibold flex items-center gap-1 ${
                            isDark ? 'text-primary' : 'text-[#7E5824]'
                          }`}>
                            <Clock className={`w-3.5 h-3.5 ${isDark ? 'text-primary' : 'text-[#7E5824]'}`} /> {res.duration}h
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ))}

          {resourceSkillKeys.length === 0 && (
            <p className="text-xs text-text-secondary italic text-center py-6">
              No specific resources required. You are ready for your target role!
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

