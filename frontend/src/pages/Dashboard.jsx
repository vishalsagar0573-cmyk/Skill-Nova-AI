import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, 
  PieChart, Pie, Cell 
} from 'recharts';
import { 
  UploadCloud, CheckCircle2, Loader2, Target, TrendingUp, AlertCircle, 
  BookOpen, Sparkles, User, Zap, RefreshCw, Award, ArrowUpRight, 
  ChevronRight, Calendar, Layers, ShieldCheck, Activity, Bell, 
  Check, Info, X, ExternalLink, Play, RotateCcw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { uploadResume, getJobMatches, getCourseRecommendations, getLearningPath, updateStepProgress, updateCapstoneStatus } from '../services/api';
import { 
  DashboardCard, IntelligenceCard, CircularProgress, ChartCard, 
  QuickActionCard, RoadmapTimeline 
} from '../components/dashboard/DashboardComponents';
import { useTheme } from '../context/ThemeContext';

export default function Dashboard() {
  const { isDark } = useTheme();

  const activeTooltipStyle = isDark ? {
    backgroundColor: '#1D1D1D',
    border: '1px solid rgba(198, 161, 106, 0.35)',
    borderRadius: '16px',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
    padding: '10px 14px',
    color: '#F5F0E8',
  } : {
    backgroundColor: '#FFFCF6',
    border: '1px solid #DCCBB1',
    borderRadius: '16px',
    boxShadow: '0 8px 30px rgba(32, 35, 51, 0.08)',
    padding: '10px 14px',
    color: '#202333',
  };

  const [dashboardData, setDashboardData] = useState(null);
  const [mlPrediction, setMlPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Resume upload modal & processing state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadStep, setUploadStep] = useState('idle'); // 'idle' | 'uploading' | 'analyzing' | 'complete'
  const [uploadError, setUploadError] = useState('');

  // Section 4 active skill filter for recommendations
  const [activeSkillFilter, setActiveSkillFilter] = useState('all');

  // Interactive completed tasks state
  const [completedTasks, setCompletedTasks] = useState({});
  const [learningPathData, setLearningPathData] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setError('');
      const res = await axios.get('http://localhost:8000/api/dashboard');
      if (res.data) {
        setDashboardData(res.data);
      }
      
      // Fetch XGBoost ML prediction only if competency scores exist
      if (res.data?.competency_scores) {
        try {
          const mlRes = await axios.post('http://localhost:8000/api/ml/predict');
          setMlPrediction(mlRes.data);
        } catch (mlErr) {
          console.warn("ML Prediction status:", mlErr?.response?.data?.detail || "Not evaluated yet");
          setMlPrediction(null);
        }
      } else {
        setMlPrediction(null);
      }

      // Fetch Learning Path only if skill gap analysis exists for this student
      if (res.data?.skill_gap) {
        try {
          const lpRes = await getLearningPath();
          if (lpRes) {
            setLearningPathData(lpRes);
          }
        } catch (lpErr) {
          console.warn("Learning Path status:", lpErr?.response?.data?.detail || "Not initialized");
        }
      } else {
        setLearningPathData(null);
      }
    } catch (e) {
      console.error("Dashboard fetch error:", e);
      setError('Unable to load career intelligence data. Ensure the backend server is running.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (!selected.type.includes('pdf')) {
        setUploadError('Please select a PDF document for accurate NLP resume entity extraction.');
        setFile(null);
        return;
      }
      setFile(selected);
      setUploadError('');
    }
  };

  const handleProcessUpload = async () => {
    if (!file) return;
    try {
      setUploadStep('uploading');
      setUploadError('');
      const uploadRes = await uploadResume(file);
      
      setUploadStep('analyzing');
      const matches = await getJobMatches(1);
      
      const missingSkillsSet = new Set();
      if (Array.isArray(matches)) {
        matches.forEach(job => {
          if (Array.isArray(job.missing_skills)) {
            job.missing_skills.forEach(skill => {
              const skillName = typeof skill === 'object' ? skill.skill : skill;
              if (skillName) missingSkillsSet.add(skillName);
            });
          }
        });
      }

      const missingSkillsArray = Array.from(missingSkillsSet);
      if (missingSkillsArray.length > 0) {
        await getCourseRecommendations(missingSkillsArray);
      }

      setUploadStep('complete');
      setTimeout(() => {
        setUploadModalOpen(false);
        setUploadStep('idle');
        setFile(null);
        fetchDashboard();
      }, 1200);
    } catch (err) {
      console.error(err);
      setUploadError(err.response?.data?.detail || 'An error occurred during resume NLP processing.');
      setUploadStep('idle');
    }
  };

  const toggleTaskCompletion = (idx) => {
    setCompletedTasks(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const getPlanStatus = (plan, idx) => {
    if (completedTasks[idx] !== undefined) {
      return completedTasks[idx] ? 'Completed' : 'Not Started';
    }
    if (learningPathData) {
      if (plan.task && plan.task.toLowerCase().includes('capstone')) {
        return learningPathData.capstone_project?.status || 'Not Started';
      }
      if (learningPathData.stages) {
        for (const stage of learningPathData.stages) {
          for (const step of stage.steps || []) {
            if (plan.skill && step.skill.toLowerCase() === plan.skill.toLowerCase()) {
              return step.step_status || 'Not Started';
            }
            if (plan.resource_url && (step.primary_resource?.url === plan.resource_url || (step.supplementary_resources || []).some(s => s.url === plan.resource_url))) {
              return step.step_status || 'Not Started';
            }
          }
        }
      }
    }
    return plan.status || 'Not Started';
  };

  const handleTogglePlan = async (plan, idx) => {
    const current = getPlanStatus(plan, idx);
    const nextStatus = current === 'Completed' ? 'Not Started' : (current === 'In Progress' ? 'Completed' : 'In Progress');
    
    setCompletedTasks(prev => ({
      ...prev,
      [idx]: nextStatus === 'Completed'
    }));

    try {
      if (plan.task && plan.task.toLowerCase().includes('capstone')) {
        const res = await updateCapstoneStatus(nextStatus);
        if (res) setLearningPathData(res);
      } else if (learningPathData?.stages) {
        let targetResId = null;
        for (const stage of learningPathData.stages) {
          for (const step of stage.steps || []) {
            if ((plan.skill && step.skill.toLowerCase() === plan.skill.toLowerCase()) || 
                (plan.resource_url && (step.primary_resource?.url === plan.resource_url || (step.supplementary_resources || []).some(s => s.url === plan.resource_url)))) {
              targetResId = step.primary_resource?.id || (step.supplementary_resources?.[0]?.id);
              break;
            }
          }
          if (targetResId) break;
        }
        if (targetResId) {
          const res = await updateStepProgress(targetResId, nextStatus);
          if (res) setLearningPathData(res);
        }
      }
    } catch (e) {
      console.warn("Could not sync step status from dashboard:", e);
    }
  };

  // Helper to remove duplicate task titles
  const formatTaskTitle = (taskText) => {
    if (!taskText) return '';
    let cleaned = String(taskText).trim();
    cleaned = cleaned.replace(/^Complete\s+Complete\s+/i, 'Complete ');
    cleaned = cleaned.replace(/^Review\s+Review\s+/i, 'Review ');
    const forMatch = cleaned.match(/^(.*?)\s+for\s+([A-Za-z0-9+#.\s]+)$/i);
    if (forMatch) {
      const [, baseTitle, skillName] = forMatch;
      if (baseTitle.toLowerCase().includes(skillName.trim().toLowerCase())) {
        cleaned = baseTitle.trim();
      }
    }
    return cleaned;
  };

  // Safe data destructuring
  const profile = dashboardData?.profile || { name: 'Student', preferred_role: 'Not set', profile_completion: 0 };
  const comp = dashboardData?.competency_scores;
  const job = dashboardData?.job_compatibility;
  const gap = dashboardData?.skill_gap;
  const recommendations = dashboardData?.recommendations || {};
  const actionPlan = dashboardData?.action_plan || [];
  const backendRoadmap = dashboardData?.roadmap || [];
  const systemHealth = dashboardData?.system_health || { status: "Online", services: ["NLP Engine", "ML Scorer", "DB Sync"] };
  const recentActivity = dashboardData?.recent_activity || [];

  // Top 3 XGBoost Predictions sorted descending
  const topXgbPredictions = useMemo(() => {
    if (!mlPrediction?.predictions || !Array.isArray(mlPrediction.predictions)) return [];
    return [...mlPrediction.predictions]
      .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
      .slice(0, 3);
  }, [mlPrediction]);

  // 1. Radar Chart Data
  const radarData = useMemo(() => {
    if (!comp) return [];
    return [
      { subject: 'Frontend', score: Math.round(comp.frontend || 0) },
      { subject: 'Backend', score: Math.round(comp.backend || 0) },
      { subject: 'Database', score: Math.round(comp.database || 0) },
      { subject: 'AI / ML', score: Math.round(comp.ai_ml || 0) },
      { subject: 'Programming', score: Math.round(comp.programming || 0) },
      { subject: 'Soft Skills', score: Math.round(comp.soft_skills || 0) }
    ];
  }, [comp]);

  // 2. Top 5 Job Roles Compatibility Bar Chart Data
  const topJobMatches = useMemo(() => {
    if (job?.matches && Array.isArray(job.matches) && job.matches.length > 0) {
      return [...job.matches]
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 5)
        .map(item => ({
          role: item.role,
          score: Math.round(item.score || 0)
        }));
    }
    if (job?.best_match && job.best_match !== 'None') {
      return [{
        role: job.best_match,
        score: Math.round(job.compatibility_score || 0)
      }];
    }
    return [];
  }, [job]);

  // 3. Skill Gap Breakdown Donut Chart Data
  const pieData = useMemo(() => {
    if (!gap?.missing_skills_prioritized || !Array.isArray(gap.missing_skills_prioritized) || gap.missing_skills_prioritized.length === 0) {
      return [];
    }
    const counts = { high: 0, medium: 0, low: 0 };
    gap.missing_skills_prioritized.forEach(item => {
      const imp = (item.importance || 'medium').toLowerCase();
      if (counts[imp] !== undefined) counts[imp]++;
      else counts.medium++;
    });

    const colors = { 
      high: isDark ? '#C6A16A' : '#B58B52', 
      medium: isDark ? '#D4AF78' : '#C6A16A', 
      low: isDark ? '#4A4035' : '#DCCDB8' 
    };
    return [
      { name: 'High Priority', key: 'high', value: counts.high, color: colors.high },
      { name: 'Medium Priority', key: 'medium', value: counts.medium, color: colors.medium },
      { name: 'Low Priority', key: 'low', value: counts.low, color: colors.low },
    ].filter(item => item.value > 0);
  }, [gap, isDark]);

  const totalMissingCount = gap?.missing_skills_prioritized?.length || 0;

  // 4. Normalized 4-stage Career Roadmap
  const careerRoadmapStages = useMemo(() => {
    const defaultStages = [
      {
        stage: 1,
        title: "Foundation and Core Skills",
        description: "Master high-priority missing technical competencies and prerequisite languages.",
        status: totalMissingCount > 0 ? "In Progress" : "Completed"
      },
      {
        stage: 2,
        title: "Advanced Concepts and Tools",
        description: "Deep-dive into preferred architectural tools, cloud infrastructure, and frameworks.",
        status: "Pending"
      },
      {
        stage: 3,
        title: "Practical Projects",
        description: "Build end-to-end portfolio projects and collaborate on active GitHub repositories.",
        status: "Pending"
      },
      {
        stage: 4,
        title: "Job Readiness",
        description: "Benchmark interview performance, refine technical resume, and target role matching.",
        status: "Pending"
      }
    ];

    if (!backendRoadmap || backendRoadmap.length === 0) {
      return defaultStages;
    }

    return defaultStages.map((defStage, idx) => {
      const matched = backendRoadmap[idx];
      return {
        stage: defStage.stage,
        title: defStage.title,
        description: matched?.description || defStage.description,
        status: matched?.status || defStage.status
      };
    });
  }, [backendRoadmap, totalMissingCount]);

  // Filter recommendations based on active skill pill
  const filteredSkillsList = useMemo(() => {
    const keys = Object.keys(recommendations);
    if (activeSkillFilter === 'all') return keys;
    return keys.filter(k => k.toLowerCase() === activeSkillFilter.toLowerCase());
  }, [recommendations, activeSkillFilter]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[85vh] text-center p-6">
        <div className={`p-4 rounded-3xl border mb-4 animate-pulse ${
          isDark 
            ? 'bg-[#C6A16A]/10 border-[#C6A16A]/20' 
            : 'bg-[#B58B52]/10 border-[#B58B52]/20'
        }`}>
          <Loader2 className={`w-12 h-12 animate-spin ${
            isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'
          }`} />
        </div>
        <h2 className={`text-xl font-bold mb-1 ${
          isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
        }`}>Loading Career Intelligence...</h2>
        <p className={`text-sm max-w-sm ${
          isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
        }`}>Synchronizing Unified Competency Profile, TF-IDF Job Matches & XGBoost Predictions.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 md:px-8 md:py-8 max-w-7xl space-y-8">
      
      {/* =========================================================================
          SECTION 1: WELCOME & INTELLIGENCE STATUS SECTION
          ========================================================================= */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.35 }}
        className={`p-6 md:p-8 rounded-3xl border transition-all ${
          isDark
            ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.18)] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.5)]'
            : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-[0_4px_20px_-2px_rgba(32,35,51,0.05)]'
        }`}
      >
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${
                isDark ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
              }`}>
                <span className={`w-2 h-2 rounded-full animate-pulse ${
                  isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'
                }`} />
                Live Analysis Active
              </span>
              <span className={`text-xs hidden sm:inline ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>•</span>
              <span className={`text-xs font-medium hidden sm:inline ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>AI Engines Synchronized</span>
            </div>

            <h1 className={`font-display text-3xl md:text-4xl font-extrabold tracking-tight ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              Welcome back, <span className="gradient-text">{profile.name || 'Candidate'}</span>
            </h1>

            <div className="pt-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={`text-xs font-semibold ${
                  isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                }`}>Preferred Career Goal:</span>
                <span className={`font-bold px-3 py-1 rounded-xl flex items-center gap-1.5 border ${
                  isDark 
                    ? 'bg-[#252525] border-[rgba(198,161,106,0.25)] text-[#F5F0E8]' 
                    : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]'
                }`}>
                  <Target className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                  {profile.preferred_role && profile.preferred_role !== 'Not set' ? profile.preferred_role : 'Target Role Not Specified'}
                </span>
                <Link 
                  to="/student-profile" 
                  className={`text-xs underline underline-offset-4 ml-1 transition-colors font-medium ${
                    isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                  }`}
                >
                  Change goal
                </Link>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => setUploadModalOpen(true)}
              className="bg-gradient-to-r from-[#C6A16A] to-[#B58B52] hover:opacity-95 text-[#111111] font-bold px-5 py-2.5 rounded-xl shadow-md border border-[#D4AF78]/40 transition-all flex items-center gap-2 text-sm"
            >
              <UploadCloud className="w-4 h-4" />
              Upload Resume
            </button>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className={`px-4 py-2.5 rounded-xl border shadow-sm transition-all flex items-center gap-2 text-sm font-semibold disabled:opacity-50 ${
                isDark 
                  ? 'bg-[#252525] hover:bg-[#1D1D1D] text-[#F5F0E8] border-[rgba(198,161,106,0.25)]' 
                  : 'bg-[#F0E7D9] hover:bg-white text-[#202333] border-[#DCCBB1]'
              }`}
              title="Refresh intelligence metrics"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''} ${
                isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
              }`} />
              <span>{refreshing ? 'Refreshing...' : 'Sync Data'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-[#A04A4A]/15 border border-[#A04A4A]/30 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#A04A4A]" />
            <span>{error}</span>
          </div>
        )}
      </motion.div>


      {/* =========================================================================
          SECTION 2: CAREER INTELLIGENCE OVERVIEW (4 KEY CARDS)
          ========================================================================= */}
      <section className="space-y-3">
        <div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Sparkles className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
              Career Intelligence Overview
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
              Core indicators derived from validated backend models and analytical engines
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Card 1: Profile Completion */}
          <IntelligenceCard
            title="Profile Completion"
            subtitle="Profile completeness"
            icon={User}
            delay={0.05}
            actionLink="/student-profile"
            actionText="Update Profile"
          >
            <div className="py-1">
              <div className="flex items-center justify-between">
                <div>
                  <div className={`text-3xl font-extrabold tracking-tight ${
                    isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                  }`}>
                    {profile.profile_completion || 0}%
                  </div>
                  <span className={`text-xs font-medium block mt-1 ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>
                    {profile.profile_completion >= 80 ? 'Optimal for evaluation' : 'Additional details recommended'}
                  </span>
                </div>
                <CircularProgress 
                  percentage={profile.profile_completion || 0} 
                  size={68} 
                  strokeWidth={6} 
                />
              </div>
              <p className={`text-xs mt-3 leading-relaxed ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>
                Evaluated across personal, academic, project, and skill profile inputs.
              </p>
            </div>
          </IntelligenceCard>

          {/* Card 2: Best Job Description Match (TF-IDF + Cosine Similarity) */}
          <IntelligenceCard
            title="Best Job Description Match"
            subtitle="Textual Similarity"
            icon={Target}
            delay={0.1}
            algorithmTag="TF-IDF"
            actionLink="/job-compatibility"
            actionText="View Job Matches"
          >
            <div className="py-1">
              {job?.best_match && job.best_match !== 'None' ? (
                <>
                  <div className={`text-lg font-bold leading-snug mb-1 truncate ${
                    isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                  }`} title={job.best_match}>
                    {job.best_match}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-3xl font-black ${
                      isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                    }`}>{Math.round(job.compatibility_score || 0)}%</span>
                    <span className={`text-xs font-medium ${
                      isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                    }`}>Textual Similarity</span>
                  </div>
                  <p className={`text-xs mt-2 leading-relaxed ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>
                    Resume-to-job description similarity (TF-IDF + Cosine).
                  </p>
                </>
              ) : (
                <div className="py-2">
                  <span className={`text-sm font-semibold block ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>Not Analyzed</span>
                  <span className={`text-xs ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>Calculate job compatibility to discover matched roles</span>
                </div>
              )}
            </div>
          </IntelligenceCard>

          {/* Card 3: AI Career Prediction (XGBoost) */}
          <IntelligenceCard
            title="AI Career Prediction"
            subtitle="Model Confidence"
            icon={TrendingUp}
            delay={0.15}
            algorithmTag="XGBoost"
            actionLink="/career-prediction"
            actionText="View Competencies"
          >
            <div className="py-1">
              {topXgbPredictions.length > 0 ? (
                <div className="space-y-3">
                  {/* #1 Top Prediction */}
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                        isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                      }`}>
                        <span>🥇 #1 Predicted Role</span>
                      </span>
                    </div>
                    <div className={`text-lg font-bold leading-snug truncate ${
                      isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                    }`} title={topXgbPredictions[0].role}>
                      {topXgbPredictions[0].role}
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className={`text-2xl font-black ${
                        isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                      }`}>
                        {topXgbPredictions[0].confidence}%
                      </span>
                      <span className={`text-xs font-semibold ${
                        isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                      }`}>Model Confidence</span>
                    </div>
                    <p className={`text-xs mt-1.5 leading-relaxed ${
                      isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                    }`}>
                      Based on 11 competency features.
                    </p>
                  </div>

                  {/* Runner-up predictions (#2 and #3) - Crisp and highly readable */}
                  {topXgbPredictions.length > 1 && (
                    <div className={`pt-2 border-t space-y-1.5 ${
                      isDark ? 'border-[rgba(198,161,106,0.15)]' : 'border-[#DCCBB1]'
                    }`}>
                      <div className={`text-[11px] font-semibold uppercase tracking-wider ${
                        isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                      }`}>
                        Alternative Predictions:
                      </div>
                      <div className="space-y-1.5">
                        {topXgbPredictions.slice(1, 3).map((pred, i) => (
                          <div 
                            key={pred.role || i} 
                            className={`flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-xl border transition-colors ${
                              isDark
                                ? 'bg-[#252525] border-[rgba(198,161,106,0.2)] text-[#F5F0E8]'
                                : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]'
                            }`}
                          >
                            <span className="font-medium leading-snug truncate" title={pred.role}>
                              {i === 0 ? '🥈 #2' : '🥉 #3'} {pred.role}
                            </span>
                            <span className={`font-bold text-xs shrink-0 whitespace-nowrap ${
                              isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                            }`}>
                              {pred.confidence}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-2">
                  <span className={`text-sm font-semibold block ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>Pending Evaluation</span>
                  <span className={`text-xs ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>Generate Unified Competency Profile to run XGBoost model</span>
                </div>
              )}
            </div>
          </IntelligenceCard>

          {/* Card 4: Career Readiness */}
          <IntelligenceCard
            title="Career Readiness"
            subtitle="Target Role Evaluation"
            icon={Award}
            delay={0.2}
            algorithmTag="Readiness Index"
            actionLink="/skill-gap"
            actionText="View Skill Gap"
          >
            <div className="py-1">
              <div className="flex items-center justify-between">
                <div>
                  {gap?.career_readiness_score != null ? (
                    <>
                      <div className={`text-3xl font-extrabold tracking-tight ${
                        isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                      }`}>
                        {Math.round(gap.career_readiness_score)}%
                      </div>
                      <span className={`text-xs font-semibold block mt-1 ${
                        isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                      }`}>
                        {gap.career_readiness_score >= 80 ? 'Interview Ready' : gap.career_readiness_score >= 60 ? 'Accelerated Candidate' : gap.career_readiness_score >= 40 ? 'Developing Candidate' : 'Foundational'}
                      </span>
                    </>
                  ) : (
                    <div>
                      <span className={`text-sm font-semibold block ${
                        isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                      }`}>Not Evaluated</span>
                      <span className={`text-xs ${
                        isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                      }`}>Pending Skill Gap Analysis</span>
                    </div>
                  )}
                </div>
                <CircularProgress 
                  percentage={gap?.career_readiness_score != null ? Math.round(gap.career_readiness_score) : 0} 
                  size={68} 
                  strokeWidth={6} 
                />
              </div>
              <p className={`text-xs mt-3 leading-relaxed ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>
                Readiness for {profile.preferred_role && profile.preferred_role !== 'Not set' ? profile.preferred_role : 'Target Role'}.
              </p>
            </div>
          </IntelligenceCard>

        </div>
      </section>


      {/* =========================================================================
          SECTION 3: CAREER ANALYTICS (3 CORE CHARTS)
          ========================================================================= */}
      <section className="space-y-3">
        <div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Activity className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
              Career Analytics
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
              Multi-dimensional evaluation of technical competencies, lexical match distribution, and skill gaps
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Chart 1: Competency Radar Chart */}
          <ChartCard
            title="Competency Radar"
            subtitle="Domain mastery scores across 6 core technical pillars"
            icon={Zap}
            delay={0.1}
            headerRight={
              <Link to="/competency-profile" className={`text-xs flex items-center gap-1 font-semibold ${
                isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
              }`}>
                Inspect <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            {radarData.length > 0 ? (
              <div className="w-full flex flex-col justify-between h-full">
                <ResponsiveContainer width="100%" height={240}>
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke={isDark ? "rgba(198, 161, 106, 0.2)" : "#DCCBB1"} />
                    <PolarAngleAxis 
                      dataKey="subject" 
                      tick={{ fill: isDark ? '#B5ADA1' : '#625B50', fontSize: 11, fontWeight: 600 }} 
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar 
                      name="Domain Mastery" 
                      dataKey="score" 
                      stroke={isDark ? "#C6A16A" : "#B58B52"} 
                      strokeWidth={2} 
                      fill={isDark ? "#C6A16A" : "#B58B52"}
                      fillOpacity={0.35}
                      dot={{ r: 3, fill: isDark ? '#D4AF78' : '#B58B52', stroke: isDark ? '#1D1D1D' : '#FFFFFF' }} 
                    />
                    <Tooltip 
                      contentStyle={activeTooltipStyle} 
                      formatter={(val) => [`${val}/100`, 'Mastery Score']} 
                    />
                  </RadarChart>
                </ResponsiveContainer>

                <div className={`flex items-center justify-between pt-2 border-t text-xs ${
                  isDark ? 'border-[rgba(198,161,106,0.15)] text-[#B5ADA1]' : 'border-[#DCCBB1] text-[#625B50]'
                }`}>
                  <span>Overall Competency:</span>
                  <span className={`font-bold px-2 py-0.5 rounded-md border ${
                    isDark ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                  }`}>
                    {Math.round(comp?.overall || 0)} / 100
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-center p-4">
                <AlertCircle className={`w-8 h-8 mb-2 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`} />
                <p className={`text-sm font-semibold ${isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}`}>Competency profile not generated</p>
                <Link to="/competency-profile" className={`text-xs mt-2 font-medium ${
                  isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                }`}>
                  Calculate Competency Scores &rarr;
                </Link>
              </div>
            )}
          </ChartCard>

          {/* Chart 2: Top 5 Job Roles Compatibility Bar Chart */}
          <ChartCard
            title="Top 5 Job Roles Compatibility"
            subtitle="Text-based lexical similarity (TF-IDF + Cosine)"
            icon={Target}
            delay={0.15}
            headerRight={
              <Link to="/job-compatibility" className={`text-xs flex items-center gap-1 font-semibold ${
                isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
              }`}>
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            {topJobMatches.length > 0 ? (
              <div className="w-full flex flex-col justify-between h-full">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart 
                    data={topJobMatches} 
                    layout="vertical" 
                    margin={{ top: 10, right: 35, left: 0, bottom: 5 }}
                  >
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis 
                      dataKey="role" 
                      type="category" 
                      tickLine={false} 
                      axisLine={false} 
                      width={120} 
                      tick={{ fontSize: 11, fill: isDark ? '#B5ADA1' : '#625B50' }} 
                    />
                    <Tooltip 
                      contentStyle={activeTooltipStyle} 
                      formatter={(val) => [`${val}%`, 'TF-IDF Compatibility']} 
                      cursor={{ fill: isDark ? 'rgba(198, 161, 106, 0.06)' : 'rgba(0, 0, 0, 0.03)' }} 
                    />
                    <Bar 
                      dataKey="score" 
                      fill={isDark ? "#C6A16A" : "#B58B52"} 
                      radius={[0, 6, 6, 0]} 
                      barSize={18} 
                      label={{ 
                        position: 'right', 
                        fill: isDark ? '#D4AF78' : '#B58B52', 
                        fontSize: 11, 
                        fontWeight: 700, 
                        formatter: (val) => `${val}%` 
                      }} 
                    />
                  </BarChart>
                </ResponsiveContainer>

                <div className={`flex items-center justify-between pt-2 border-t text-xs ${
                  isDark ? 'border-[rgba(198,161,106,0.15)] text-[#B5ADA1]' : 'border-[#DCCBB1] text-[#625B50]'
                }`}>
                  <span>Best Matched Role:</span>
                  <span className={`font-extrabold ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`}>
                    {topJobMatches[0]?.role || 'N/A'} ({topJobMatches[0]?.score || 0}%)
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-center p-4">
                <AlertCircle className={`w-8 h-8 mb-2 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`} />
                <p className={`text-sm font-semibold ${isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}`}>No job matches evaluated</p>
                <Link to="/job-compatibility" className={`text-xs mt-2 font-medium ${
                  isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                }`}>
                  Run Job Compatibility Engine &rarr;
                </Link>
              </div>
            )}
          </ChartCard>

          {/* Chart 3: Skill Gap Breakdown Donut Chart */}
          <ChartCard
            title="Skill Gap Breakdown"
            subtitle="Prioritized missing skills distribution by urgency"
            icon={AlertCircle}
            delay={0.2}
            headerRight={
              <Link to="/skill-gap" className={`text-xs flex items-center gap-1 font-semibold ${
                isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
              }`}>
                Details <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            {pieData.length > 0 ? (
              <div className="w-full flex flex-col justify-between h-full">
                <div className="relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie 
                        data={pieData} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius={55} 
                        outerRadius={75} 
                        paddingAngle={5} 
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.color} 
                            stroke={isDark ? "#1D1D1D" : "#FFFFFF"} 
                            strokeWidth={2} 
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={activeTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Center callout */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className={`text-2xl font-black ${
                      isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                    }`}>{totalMissingCount}</span>
                    <span className={`text-[10px] uppercase font-bold tracking-wider ${
                      isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                    }`}>Total Gaps</span>
                  </div>
                </div>

                <div className={`grid grid-cols-3 gap-2 pt-3 border-t text-center ${
                  isDark ? 'border-[rgba(198,161,106,0.15)]' : 'border-[#DCCBB1]'
                }`}>
                  {pieData.map((item, idx) => (
                    <div key={idx} className={`p-2 rounded-xl border ${
                      isDark 
                        ? 'bg-[#252525] border-[rgba(198,161,106,0.18)]' 
                        : 'bg-[#F0E7D9] border-[#DCCBB1]'
                    }`}>
                      <div className="flex items-center justify-center gap-1.5 mb-0.5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className={`text-[11px] font-semibold ${
                          isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                        }`}>{item.name.replace(' Priority', '')}</span>
                      </div>
                      <span className={`text-sm font-bold ${
                        isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                      }`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-center p-4">
                <CheckCircle2 className={`w-8 h-8 mb-2 ${isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'}`} />
                <p className={`text-sm font-semibold ${isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}`}>No missing skills detected</p>
                <p className={`text-xs mt-1 max-w-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                  Your profile meets the target role requirements or analysis has not been calculated yet.
                </p>
                <Link to="/skill-gap" className={`text-xs mt-3 font-medium ${
                  isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                }`}>
                  Review Skill Gap Analysis &rarr;
                </Link>
              </div>
            )}
          </ChartCard>

        </div>
      </section>


      {/* =========================================================================
          SECTION 4: AI CAREER INSIGHTS
          ========================================================================= */}
      <section className="space-y-4">
        <div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Zap className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
              AI Career Insights
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
              Actionable intelligence for bridgeable skill deficits, curated resources, and structured actions
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Sub-section A: Important Missing Skills */}
          <div className="lg:col-span-1 space-y-4">
            <DashboardCard 
              title="Prioritized Missing Skills" 
              subtitle="Ranked by target role deficit impact"
              icon={AlertCircle}
              badge={totalMissingCount > 0 ? `${totalMissingCount} Identified` : 'None'}
            >
              {gap?.missing_skills_prioritized && gap.missing_skills_prioritized.length > 0 ? (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {gap.missing_skills_prioritized.map((item, idx) => {
                    const isHigh = item.importance === 'high';
                    const isMedium = item.importance === 'medium';
                    const isSelected = activeSkillFilter.toLowerCase() === item.skill.toLowerCase();

                    return (
                      <div 
                        key={idx}
                        onClick={() => setActiveSkillFilter(item.skill)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                          isSelected
                            ? isDark
                              ? 'bg-[#C6A16A]/20 border-[#C6A16A]/50 shadow-sm'
                              : 'bg-[#986D32]/15 border-[#986D32]/50 shadow-sm'
                            : isDark
                              ? 'bg-[#252525] border-[rgba(198,161,106,0.18)] hover:border-[#C6A16A]/40'
                              : 'bg-[#F0E7D9] border-[#DCCBB1] hover:border-[#986D32]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${
                            isHigh 
                              ? isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'
                              : isMedium 
                                ? isDark ? 'bg-[#D4AF78]' : 'bg-[#C6A16A]'
                                : isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                          }`} />
                          <div>
                            <span className={`font-bold text-sm block transition-colors ${
                              isDark 
                                ? 'text-[#F5F0E8] group-hover:text-[#D4AF78]' 
                                : 'text-[#202333] group-hover:text-[#7E5824]'
                            }`}>
                              {item.skill}
                            </span>
                            <span className={`text-[11px] ${
                              isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                            }`}>
                              Impact: -{item.points || 10} pts
                            </span>
                          </div>
                        </div>

                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          isHigh 
                            ? isDark ? 'bg-[#C6A16A]/20 text-[#D4AF78] border-[#C6A16A]/40' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                            : isMedium 
                              ? isDark 
                                ? 'bg-[#D4AF78]/15 text-[#D4AF78] border-[#D4AF78]/30' 
                                : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                              : isDark 
                                ? 'bg-[#252525] text-[#B5ADA1] border-[rgba(198,161,106,0.2)]' 
                                : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                        }`}>
                          {item.importance}
                        </span>
                      </div>
                    );
                  })}

                  <div className="pt-2 text-center">
                    <button 
                      onClick={() => setActiveSkillFilter('all')}
                      className={`text-xs transition-colors underline ${
                        isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                      }`}
                    >
                      Show all recommended resources
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <CheckCircle2 className={`w-10 h-10 mx-auto mb-2 ${
                    isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'
                  }`} />
                  <p className={`text-sm font-semibold ${isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}`}>No Critical Gaps Detected</p>
                  <p className={`text-xs mt-1 max-w-xs mx-auto ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                    Your evaluated competency matches or exceeds all baseline criteria for {profile.preferred_role || 'the target role'}.
                  </p>
                </div>
              )}
            </DashboardCard>
          </div>

          {/* Sub-section B: Personalized Improvement Suggestions */}
          <div className="lg:col-span-2 space-y-4">
            <DashboardCard 
              title="Personalized Learning Recommendations" 
              subtitle="Curated courses, verified documentations, and certifications"
              icon={BookOpen}
              headerRight={
                <Link to="/skill-gap" className={`text-xs font-semibold flex items-center gap-1 ${
                  isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                }`}>
                  Full Catalog &rarr;
                </Link>
              }
            >
              {Object.keys(recommendations).length > 0 ? (
                <div className="space-y-4">
                  {/* Skill filter pills */}
                  <div className={`flex flex-wrap gap-2 pb-2 border-b ${
                    isDark ? 'border-[rgba(198,161,106,0.15)]' : 'border-[#DCCBB1]'
                  }`}>
                    <button
                      onClick={() => setActiveSkillFilter('all')}
                      className={`text-xs px-3 py-1 rounded-full font-semibold transition-all border ${
                        activeSkillFilter === 'all'
                          ? 'bg-gradient-to-r from-[#C6A16A] to-[#B58B52] text-[#111111] font-bold border-[#D4AF78]/40 shadow-sm'
                          : isDark
                            ? 'bg-[#252525] text-[#B5ADA1] hover:text-[#F5F0E8] border-[rgba(198,161,106,0.2)]'
                            : 'bg-[#F0E7D9] text-[#625B50] hover:text-[#202333] border-[#DCCBB1]'
                      }`}
                    >
                      All Skills ({Object.keys(recommendations).length})
                    </button>
                    {Object.keys(recommendations).map((sk, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSkillFilter(sk)}
                        className={`text-xs px-3 py-1 rounded-full font-semibold transition-all border ${
                          activeSkillFilter.toLowerCase() === sk.toLowerCase()
                            ? 'bg-gradient-to-r from-[#C6A16A] to-[#B58B52] text-[#111111] font-bold border-[#D4AF78]/40 shadow-sm'
                            : isDark
                              ? 'bg-[#252525] text-[#B5ADA1] hover:text-[#F5F0E8] border-[rgba(198,161,106,0.2)]'
                              : 'bg-[#F0E7D9] text-[#625B50] hover:text-[#202333] border-[#DCCBB1]'
                        }`}
                      >
                        {sk}
                      </button>
                    ))}
                  </div>

                  {/* Resource cards grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {filteredSkillsList.flatMap(skillKey => 
                      (recommendations[skillKey] || []).map((res, rIdx) => (
                        <a 
                          href={res.url} 
                          target="_blank" 
                          rel="noreferrer" 
                          key={`${skillKey}-${rIdx}`} 
                          className={`p-4 rounded-2xl border transition-all flex flex-col justify-between group ${
                            isDark
                              ? 'bg-[#252525] border-[rgba(198,161,106,0.18)] hover:border-[#C6A16A]/50'
                              : 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#986D32]/50 hover:bg-[#F0E7D9] shadow-xs'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                isDark ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                              }`}>
                                {skillKey}
                              </span>
                              <span className={`text-[10px] font-medium ${
                                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                              }`}>
                                {res.difficulty || 'All levels'}
                              </span>
                            </div>

                            <h4 className={`font-bold text-sm transition-colors line-clamp-2 mb-1 ${
                              isDark 
                                ? 'text-[#F5F0E8] group-hover:text-[#D4AF78]' 
                                : 'text-[#202333] group-hover:text-[#7E5824]'
                            }`}>
                              {res.title}
                            </h4>
                          </div>

                          <div className={`flex items-center justify-between pt-3 border-t text-xs mt-2 ${
                            isDark ? 'border-[rgba(198,161,106,0.15)] text-[#B5ADA1]' : 'border-[#DCCBB1] text-[#625B50]'
                          }`}>
                            <span className="flex items-center gap-1.5 text-[11px]">
                              <Layers className={`w-3.5 h-3.5 ${isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'}`} />
                              {res.provider || 'Resource'}
                            </span>
                            <span className={`font-semibold flex items-center gap-1 text-[11px] group-hover:underline ${
                              isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                            }`}>
                              Launch <ExternalLink className="w-3 h-3" />
                            </span>
                          </div>
                        </a>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <BookOpen className={`w-10 h-10 mx-auto mb-2 ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`} />
                  <p className={`text-sm font-semibold ${isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}`}>No Learning Recommendations Pending</p>
                  <p className={`text-xs mt-1 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>Run Skill Gap Analysis on your profile to generate targeted resources.</p>
                </div>
              )}
            </DashboardCard>
          </div>

        </div>

        {/* Sub-section C: Recommended Next Actions */}
        <DashboardCard 
          title="Recommended Next Actions" 
          subtitle="Chronological execution plan generated from gap points and resource durations"
          icon={Calendar}
        >
          {actionPlan.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`border-b font-display text-xs uppercase tracking-wider ${
                    isDark 
                      ? 'border-[rgba(198,161,106,0.25)] text-[#D4AF78]' 
                      : 'border-[#DCCBB1] text-[#7E5824] font-bold'
                  }`}>
                    <th className="pb-3 px-3 font-semibold">Status</th>
                    <th className="pb-3 px-3 font-semibold">Timeline</th>
                    <th className="pb-3 px-3 font-semibold">Task & Recommended Material</th>
                    <th className="pb-3 px-3 font-semibold">Priority</th>
                    <th className="pb-3 px-3 font-semibold">Est. Time</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${
                  isDark ? 'divide-[rgba(198,161,106,0.15)]' : 'divide-[#DCCBB1]'
                }`}>
                  {actionPlan.slice(0, 6).map((plan, idx) => {
                    const status = getPlanStatus(plan, idx);
                    const isDone = status === 'Completed';
                    const isInProg = status === 'In Progress';
                    const isHigh = plan.priority === 'high';
                    return (
                      <tr 
                        key={idx} 
                        className={`transition-colors group ${
                          isDone ? 'opacity-60' : ''
                        } ${
                          isDark ? 'hover:bg-[#252525]/60' : 'hover:bg-[#F0E7D9]/60'
                        }`}
                      >
                        <td className="py-3 px-3 whitespace-nowrap">
                          <button
                            onClick={() => handleTogglePlan(plan, idx)}
                            className="inline-flex items-center gap-1.5 focus:outline-none"
                            title={`Status: ${status}. Click to cycle status.`}
                          >
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border transition-all flex items-center gap-1 ${
                              isDone 
                                ? isDark
                                  ? 'bg-[#C6A16A]/20 text-[#D4AF78] border-[#C6A16A]/40' 
                                  : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                                : isInProg 
                                  ? isDark
                                    ? 'bg-[#C6A16A]/20 text-[#D4AF78] border-[#C6A16A]/40 animate-pulse'
                                    : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold animate-pulse'
                                  : isDark
                                    ? 'bg-[#252525] text-[#B5ADA1] border-[rgba(198,161,106,0.2)]'
                                    : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                            }`}>
                              {isDone ? <Check className="w-3 h-3" /> : isInProg ? <Play className="w-2.5 h-2.5 fill-current" /> : null}
                              {status}
                            </span>
                          </button>
                        </td>
                        <td className={`py-3 px-3 font-bold whitespace-nowrap ${
                          isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                        }`}>
                          Week {plan.week}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`block ${
                            isDone 
                              ? isDark ? 'line-through text-[#B5ADA1]' : 'line-through text-[#625B50]' 
                              : isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                          }`}>
                            {formatTaskTitle(plan.task)}
                          </span>
                          {plan.resource_url && (
                            <a 
                              href={plan.resource_url} 
                              target="_blank" 
                              rel="noreferrer" 
                              className={`text-xs inline-flex items-center gap-1 mt-0.5 transition-opacity ${
                                isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
                              }`}
                            >
                              Open material <ArrowUpRight className="w-3 h-3" />
                            </a>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            isHigh 
                              ? isDark
                                ? 'bg-[#C6A16A]/20 text-[#D4AF78] border-[#C6A16A]/40' 
                                : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                              : isDark
                                ? 'bg-[#D4AF78]/15 text-[#D4AF78] border-[#D4AF78]/30'
                                : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                          }`}>
                            {plan.priority || 'medium'}
                          </span>
                        </td>
                        <td className={`py-3 px-3 text-xs whitespace-nowrap ${
                          isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                        }`}>
                          {plan.estimated_hours ? `${plan.estimated_hours}h` : 'Self-paced'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={`py-8 text-center text-sm ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
              No immediate actions scheduled. All verified milestones are up to date!
            </div>
          )}
        </DashboardCard>
      </section>


      {/* =========================================================================
          SECTION 5: CAREER ROADMAP (4 SEQUENTIAL STAGES)
          ========================================================================= */}
      <section className="space-y-3">
        <div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Award className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
              Career Roadmap
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
              Structured progression through the 4 stages of job readiness
            </p>
          </div>
          <Link to="/skill-gap" className={`text-xs font-semibold flex items-center gap-1 ${
            isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'
          }`}>
            Track Roadmap &rarr;
          </Link>
        </div>

        <RoadmapTimeline stages={careerRoadmapStages} />
      </section>


      {/* =========================================================================
          PLATFORM UTILITIES & QUICK ACTIONS DOCK
          ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        <div className="lg:col-span-2">
          <QuickActionCard 
            title="Career Intelligence Navigation" 
            actions={[
              { label: 'Student Profile', to: '/student-profile', icon: User, description: 'Academic records, USN, LeetCode & links' },
              { label: 'Upload Resume', to: '/profile', icon: UploadCloud, description: 'Parse PDF/DOCX for NLP skill extraction' },
              { label: 'Unified Competency', to: '/competency-profile', icon: Activity, description: 'Merged skill vectors and domain mastery' },
              { label: 'Job Compatibility', to: '/job-compatibility', icon: Target, description: 'TF-IDF cosine similarity match evaluation' },
              { label: 'Skill Gap Analysis', to: '/skill-gap', icon: Zap, description: 'Readiness scores, learning catalog & roadmap' }
            ]} 
          />
        </div>

        <div className="lg:col-span-1 space-y-6">
          {/* System Health */}
          <DashboardCard title="System Health" icon={ShieldCheck}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className={isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}>Platform Status</span>
                <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                  isDark ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'
                  }`} />
                  {systemHealth.status || 'All Systems Online'}
                </span>
              </div>
              <div className={`pt-2 border-t ${
                isDark ? 'border-[rgba(198,161,106,0.15)]' : 'border-[#DCCBB1]'
              }`}>
                <span className={`text-xs block mb-2 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                  Integrated Micro-Engines:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(systemHealth.services || ["NLP Engine", "ML Scorer", "DB Sync"]).map((svc, i) => (
                    <span key={i} className={`text-[11px] px-2.5 py-1 rounded-lg font-medium border ${
                      isDark 
                        ? 'bg-[#252525] border-[rgba(198,161,106,0.2)] text-[#F5F0E8]' 
                        : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]'
                    }`}>
                      {svc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </DashboardCard>

          {/* Recent Activity */}
          <DashboardCard title="Recent Activity" icon={Bell}>
            <div className="space-y-3">
              {recentActivity.length > 0 ? (
                recentActivity.map((act, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'
                    }`} />
                    <div>
                      <p className={`text-xs font-semibold ${isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'}`}>{act.action}</p>
                      <p className={`text-[11px] ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>{act.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className={`text-xs italic ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>No recent log entries.</p>
              )}
            </div>
          </DashboardCard>
        </div>
      </section>


      {/* =========================================================================
          RESUME UPLOAD / RE-ANALYZE MODAL
          ========================================================================= */}
      <AnimatePresence>
        {uploadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-8 rounded-3xl max-w-lg w-full border relative overflow-hidden shadow-2xl ${
                isDark 
                  ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.3)] text-[#F5F0E8]' 
                  : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333]'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-display text-xl font-bold flex items-center gap-2 ${
                  isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                }`}>
                  <UploadCloud className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                  NLP Resume Analyzer
                </h3>
                <button 
                  onClick={() => { setUploadModalOpen(false); setUploadStep('idle'); setFile(null); }}
                  className={`p-1 rounded-lg transition-colors ${
                    isDark ? 'text-[#B5ADA1] hover:text-[#F5F0E8] hover:bg-[#252525]' : 'text-[#625B50] hover:text-[#202333] hover:bg-[#F0E7D9]'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {uploadStep === 'idle' && (
                <div>
                  <p className={`text-xs mb-6 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                    Upload your PDF resume. Our NLP pipeline extracts technical skills, projects, and experiences to refresh your Unified Competency vector.
                  </p>

                  <div className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-colors mb-4 ${
                    isDark 
                      ? 'border-[rgba(198,161,106,0.3)] bg-[#252525] hover:bg-[#252525]/80' 
                      : 'border-[#DCCBB1] bg-[#F0E7D9] hover:bg-[#F0E7D9]/80'
                  }`}>
                    <UploadCloud className={`w-12 h-12 mb-3 opacity-90 ${
                      isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                    }`} />
                    <p className={`text-sm font-semibold mb-1 ${
                      isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                    }`}>
                      {file ? file.name : 'Select or drop your PDF resume here'}
                    </p>
                    <p className={`text-xs mb-4 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>Accepts PDF documents up to 10MB</p>

                    <input 
                      type="file" 
                      id="dashboard-modal-upload" 
                      accept=".pdf" 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                    <label 
                      htmlFor="dashboard-modal-upload" 
                      className={`font-semibold px-6 py-2 rounded-xl text-xs cursor-pointer border transition-colors ${
                        isDark 
                          ? 'bg-[#1D1D1D] hover:bg-[#252525] text-[#F5F0E8] border-[rgba(198,161,106,0.3)]' 
                          : 'bg-[#FFFCF6] hover:bg-[#F0E7D9] text-[#202333] border-[#DCCBB1]'
                      }`}
                    >
                      {file ? 'Change File' : 'Browse Computer'}
                    </label>
                  </div>

                  {uploadError && (
                    <div className="mb-4 p-3 rounded-xl bg-[#A04A4A]/15 border border-[#A04A4A]/30 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-[#A04A4A]" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  <div className="flex justify-end gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => { setUploadModalOpen(false); setFile(null); }}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        isDark ? 'text-[#B5ADA1] hover:text-[#F5F0E8]' : 'text-[#625B50] hover:text-[#202333]'
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleProcessUpload}
                      disabled={!file}
                      className="bg-gradient-to-r from-[#C6A16A] to-[#B58B52] disabled:opacity-50 text-[#111111] font-bold px-6 py-2 rounded-xl text-xs transition-all shadow-md border border-[#D4AF78]/40"
                    >
                      Process & Analyze
                    </button>
                  </div>
                </div>
              )}

              {(uploadStep === 'uploading' || uploadStep === 'analyzing') && (
                <div className="py-12 flex flex-col items-center text-center">
                  <Loader2 className={`w-12 h-12 animate-spin mb-4 ${
                    isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                  }`} />
                  <h4 className={`font-display text-lg font-bold mb-1 ${
                    isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                  }`}>
                    {uploadStep === 'uploading' ? 'Extracting NLP Resume Entities...' : 'Computing Multi-Model Compatibility...'}
                  </h4>
                  <p className={`text-xs max-w-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                    Normalizing skill ontologies and preparing vectors for XGBoost and TF-IDF matching.
                  </p>
                </div>
              )}

              {uploadStep === 'complete' && (
                <div className="py-12 flex flex-col items-center text-center">
                  <CheckCircle2 className={`w-12 h-12 mb-4 animate-bounce ${
                    isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'
                  }`} />
                  <h4 className={`font-display text-lg font-bold mb-1 ${
                    isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                  }`}>Analysis Complete!</h4>
                  <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>Dashboard is synchronizing with updated competency scores.</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
