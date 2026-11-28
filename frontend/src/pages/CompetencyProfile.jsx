import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Network, Loader2, BrainCircuit, CheckCircle2, ChevronRight, 
  User, Briefcase, Code2, BookOpen, BarChart3, Calculator, 
  RefreshCw, Sparkles, Award, GraduationCap, Layers, ArrowUpRight,
  Search, ShieldCheck, Activity, Calendar
} from 'lucide-react';
import axios from 'axios';
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, 
  PolarRadiusAxis, Radar, Tooltip 
} from 'recharts';
import { CircularProgress } from '../components/dashboard/DashboardComponents';
import { useTheme } from '../context/ThemeContext';

export default function CompetencyProfile() {
  const { isDark } = useTheme();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState('');
  const [calcError, setCalcError] = useState('');
  const [skillSearch, setSkillSearch] = useState('');
  const [activeEvidenceTab, setActiveEvidenceTab] = useState('projects'); // 'projects' | 'experience' | 'education'
  const [pipelineStatus, setPipelineStatus] = useState({
    job_matching: false,
    recommendation: false,
    ml_prediction: false
  });

  useEffect(() => {
    fetchProfile();
    checkPipeline();
  }, []);

  const checkPipeline = async () => {
    try {
      const dashRes = await axios.get('http://localhost:8000/api/dashboard');
      setPipelineStatus(prev => ({
        ...prev,
        job_matching: !!dashRes.data?.job_compatibility,
        recommendation: !!dashRes.data?.recommendations
      }));
    } catch (e) {
      console.error("Dashboard check failed:", e);
    }
    
    try {
      const mlRes = await axios.post('http://localhost:8000/api/ml/predict');
      setPipelineStatus(prev => ({
        ...prev,
        ml_prediction: !!mlRes.data?.predictions || !!mlRes.data?.ml_best_role
      }));
    } catch (e) {
      console.error("ML check failed:", e);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/competency-profile/me');
      if (response.data) {
        setProfile(response.data);
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Failed to load competency profile data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const response = await axios.post('http://localhost:8000/api/competency-profile/generate');
      setProfile(response.data);
      checkPipeline();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to synthesize profile. Please ensure you have completed your Student Profile.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCalculateScores = async () => {
    setCalculating(true);
    setCalcError('');
    try {
      const response = await axios.post('http://localhost:8000/api/competency-profile/calculate');
      setProfile(response.data);
    } catch (err) {
      setCalcError(err.response?.data?.detail || 'Failed to calculate competency scores.');
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-3">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="font-display text-sm font-semibold text-text-secondary">Loading Competency Profile...</p>
      </div>
    );
  }

  // Empty State: Profile Not Generated Yet
  if (!profile) {
    return (
      <div className="container mx-auto p-4 md:p-8 max-w-4xl min-h-[85vh] flex flex-col items-center justify-center text-center">
        <div className="glass-card p-8 md:p-14 rounded-3xl border border-border shadow-2xl relative overflow-hidden max-w-2xl w-full">
          <div className="absolute top-[-20%] left-[-10%] w-72 h-72 bg-primary/15 rounded-full blur-[90px] -z-10" />
          <div className="w-20 h-20 rounded-3xl bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto mb-6 shadow-md text-primary">
            <Network className="w-10 h-10" />
          </div>
          
          <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/15 px-3 py-1 rounded-full border border-primary/30 inline-block mb-3 font-display">
            Multi-Source Aggregation
          </span>

          <h2 className="font-display text-3xl font-extrabold text-text-main mb-3">
            Unified <span className="gradient-text">Competency Profile</span>
          </h2>
          <p className="text-text-secondary mb-8 text-sm md:text-base leading-relaxed max-w-lg mx-auto">
            Merge your Student Profile inputs with your parsed resume data. SkillNova AI normalizes skill tokens into a standardized ontology and generates a structured competency map for career matching and XGBoost evaluation.
          </p>
          
          {error && (
            <div className="text-red-500 mb-6 p-4 bg-red-500/10 rounded-2xl border border-red-500/20 text-xs md:text-sm">
              {error}
            </div>
          )}
          
          <button 
            onClick={handleGenerate}
            disabled={generating}
            className="bg-gradient-to-r from-primary to-primary-hover disabled:opacity-50 text-white font-bold py-3.5 px-8 rounded-xl shadow-md transition-all flex items-center justify-center gap-2.5 mx-auto text-sm"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Aggregating Multi-Source Data...</span>
              </>
            ) : (
              <>
                <BrainCircuit className="w-4 h-4 text-white" />
                <span>Generate Unified Profile</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  const data = profile.competency_json || {};
  const overallScoreVal = profile.overall_score ?? profile.overall_competency_score;

  // Deduplicate and structure professional experience entries
  const structuredInternships = Array.isArray(data.internships) ? data.internships : [];
  const coveredCompanies = new Set(
    structuredInternships
      .filter(item => typeof item === 'object' && item !== null)
      .map(item => (item.company || '').toLowerCase().trim())
      .filter(name => name.length >= 2)
  );

  const rawExperienceItems = (Array.isArray(data.experience) ? data.experience : []).filter(rawExp => {
    if (typeof rawExp !== 'string') return false;
    const lower = rawExp.toLowerCase();
    for (const comp of coveredCompanies) {
      if (lower.includes(comp)) return false;
    }
    return true;
  });

  const totalExperienceCount = structuredInternships.length + rawExperienceItems.length;

  // Radar chart data for the core structured competency dimensions
  const radarData = [
    { subject: 'Frontend', score: Math.round(profile.frontend_score || 0) },
    { subject: 'Backend', score: Math.round(profile.backend_score || 0) },
    { subject: 'Database', score: Math.round(profile.database_score || 0) },
    { subject: 'AI/ML', score: Math.round(profile.ai_ml_score || 0) },
    { subject: 'Data Science', score: Math.round(profile.data_science_score || 0) },
    { subject: 'Cloud', score: Math.round(profile.cloud_score || 0) },
    { subject: 'Programming', score: Math.round(profile.programming_score || 0) },
    { subject: 'Soft Skills', score: Math.round(profile.soft_skill_score || 0) },
  ];

  // Competency domain items for progress bars
  const domainScores = [
    { label: "Overall Competency", score: overallScoreVal, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.overall_score || "Weighted aggregated competency score across technical and soft skill metrics." },
    { label: "Programming & Core", score: profile.programming_score, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.programming_score || "Data structures, algorithms, coding platform scores, and core syntax." },
    { label: "Frontend Engineering", score: profile.frontend_score, color: "bg-gradient-to-r from-secondary to-primary", expl: profile.score_explanations?.frontend_score || "UI/UX libraries, modern web frameworks, markup, and styling toolchains." },
    { label: "Backend Engineering", score: profile.backend_score, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.backend_score || "Server architectures, RESTful APIs, microservices, and server-side runtimes." },
    { label: "Database Systems", score: profile.database_score, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.database_score || "Relational SQL, NoSQL document stores, ORMs, and query optimization." },
    { label: "AI & Machine Learning", score: profile.ai_ml_score, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.ai_ml_score || "Supervised/unsupervised models, deep learning, NLP, and model evaluation." },
    { label: "Data Science & Analytics", score: profile.data_science_score, color: "bg-gradient-to-r from-secondary to-primary", expl: profile.score_explanations?.data_science_score || "Data manipulation, statistics, visualization, and exploratory data analysis." },
    { label: "Cloud & DevOps", score: profile.cloud_score, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.cloud_score || "Containerization, cloud providers (AWS/GCP), CI/CD, and deployment tools." },
    { label: "Professional Soft Skills", score: profile.soft_skill_score, color: "bg-gradient-to-r from-primary to-secondary", expl: profile.score_explanations?.soft_skill_score || "Collaboration, technical communication, agile methodologies, and problem solving." },
  ];

  const filteredSkills = (data.skills || []).filter(s => 
    s.toLowerCase().includes(skillSearch.toLowerCase())
  );

  const customTooltipStyle = {
    backgroundColor: isDark ? '#1D1D1D' : '#FFFFFF',
    borderColor: isDark ? 'rgba(198, 161, 106, 0.4)' : '#DCCBB1',
    borderRadius: '12px',
    boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.5)' : '0 4px 20px rgba(0, 0, 0, 0.08)',
    color: isDark ? '#F5F0E8' : '#202333',
    fontSize: '12px',
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl space-y-8">
      {/* Header & Global Actions */}
      <div className={`flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-2'
      }`}>
        <div>
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-2 font-display border ${
            isDark ? 'bg-primary/15 border-primary/30 text-primary' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>
            <Network className="w-3.5 h-3.5 text-primary" />
            <span>Multi-Source Competency Aggregation</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-text-main leading-tight tracking-tight">
            Unified <span className="gradient-text">Competency Profile & Domain Scoring</span>
          </h1>
          <p className="text-text-secondary mt-1 text-sm md:text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> 
            <span>Merged & normalized from Student Profile inputs and parsed resume signals.</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={handleGenerate}
            disabled={generating}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border text-xs md:text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
              isDark
                ? 'bg-[#252525] hover:bg-[#303030] border-[rgba(198,161,106,0.3)] text-[#F5F0E8]'
                : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] border-[#DCCBB1] text-[#202333]'
            }`}
            title="Re-sync data from Student Profile and Resume"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <RefreshCw className="w-4 h-4 text-primary" />}
            <span>{generating ? 'Syncing...' : 'Re-sync Data'}</span>
          </button>

          <button 
            onClick={handleCalculateScores}
            disabled={calculating}
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-hover text-xs md:text-sm font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {calculating ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Calculator className="w-4 h-4 text-white" />}
            <span>{calculating ? 'Calculating...' : (overallScoreVal != null ? 'Recalculate Scores' : 'Calculate Scores')}</span>
          </button>
        </div>
      </div>

      {calcError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-500">
          {calcError}
        </div>
      )}

      {/* Top 3 KPI Intelligence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Candidate Meta Overview */}
        <div className="glass-card rounded-3xl p-6 border border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] -z-10" />
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted font-display">Candidate Meta</span>
              <h3 className="font-display text-base font-bold text-text-main">Academic & Career Focus</h3>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <p className="text-xs text-text-muted mb-1 font-medium font-display">Preferred Target Role</p>
              <div className="font-bold text-sm text-primary bg-primary/15 px-3 py-1.5 rounded-xl border border-primary/30 inline-block font-display">
                {data.preferred_job_role || 'General Software Engineering'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className={`p-3 rounded-2xl border ${
                isDark 
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' 
                  : 'bg-[#F0E7D9] border-[#DCCBB1]'
              }`}>
                <span className="text-[11px] text-text-secondary block font-medium">CGPA Metric</span>
                <span className="text-lg font-extrabold text-text-main font-display">{data.cgpa || 'N/A'}</span>
              </div>
              <div className={`p-3 rounded-2xl border ${
                isDark 
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' 
                  : 'bg-[#F0E7D9] border-[#DCCBB1]'
              }`}>
                <span className="text-[11px] text-text-secondary block font-medium">DSA Level</span>
                <span className="text-lg font-extrabold text-text-main capitalize font-display">{data.dsa_level || 'Beginner'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-text-secondary">
              <span>Verified Skills: <strong className="text-text-main">{data.skills?.length || 0}</strong></span>
              <span>Projects: <strong className="text-text-main">{data.projects?.length || 0}</strong></span>
            </div>
          </div>
        </div>

        {/* Overall Competency Score Gauge */}
        <div className="glass-card-ai rounded-3xl p-6 border border-border relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-primary/20 border border-primary/35 text-primary">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted font-display">Overall Score</span>
                <h3 className="font-display text-base font-bold text-text-main">Unified Competency</h3>
              </div>
            </div>

            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border font-display bg-primary/20 text-primary border-primary/40">
              {overallScoreVal != null ? 'Evaluated' : 'Pending'}
            </span>
          </div>

          <div className="my-2 flex justify-center">
            <CircularProgress 
              percentage={overallScoreVal || 0}
              size={120}
              strokeWidth={9}
              color="indigo"
              label="Competency Index"
              subtitle="11-feature baseline"
            />
          </div>

          <p className="text-[11px] text-text-secondary leading-relaxed pt-2 border-t border-border text-center">
            {overallScoreVal != null 
              ? 'Derived from multidimensional rubric evaluated across projects, skills, DSA, and academics.' 
              : 'Click "Calculate Scores" above to generate your multidimensional index.'}
          </p>
        </div>

        {/* Pipeline Readiness Card */}
        <div className="glass-card rounded-3xl p-6 border border-border relative overflow-hidden">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted font-display">Data Integrity</span>
              <h3 className="font-display text-base font-bold text-text-main">Pipeline Status</h3>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center py-1 border-b border-border">
              <span className="text-text-secondary">Student Profile</span>
              <span className="flex items-center gap-1.5 text-primary font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-border">
              <span className="text-text-secondary">Resume Uploaded</span>
              {profile.resume_uploaded ? (
                <span className="flex items-center gap-1.5 text-primary font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Present
                </span>
              ) : (
                <span className="text-text-muted italic">Pending</span>
              )}
            </div>
            <div className="flex justify-between items-center py-1 border-b border-border">
              <span className="text-text-secondary">Document Parsed</span>
              {profile.resume_parsed ? (
                <span className="flex items-center gap-1.5 text-primary font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Extracted
                </span>
              ) : (
                <span className="text-text-muted italic">Pending</span>
              )}
            </div>
            <div className="flex justify-between items-center py-1 border-b border-border">
              <span className="text-text-secondary">ML Career Classifier</span>
              {pipelineStatus.ml_prediction ? (
                <span className="flex items-center gap-1.5 text-primary font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Inferred
                </span>
              ) : (
                <span className="text-text-muted italic">Pending</span>
              )}
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-text-secondary">TF-IDF Role Matching</span>
              {pipelineStatus.job_matching ? (
                <span className="flex items-center gap-1.5 text-primary font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Scored
                </span>
              ) : (
                <span className="text-text-muted italic">Pending</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section: Radar Chart + Domain Scores Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Radar Chart */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 border border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/15 text-primary border border-primary/30">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-text-main">Competency Radar</h3>
                  <p className="text-xs text-text-secondary">Normalized 8-dimension mastery distribution</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-primary bg-primary/15 border border-primary/30 px-2.5 py-0.5 rounded-full font-display">
                Full Spectrum
              </span>
            </div>

            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <defs>
                    <radialGradient id="compRadarGrad">
                      <stop offset="0%" stopColor={isDark ? '#C6A16A' : '#B58B52'} stopOpacity={0.6} />
                      <stop offset="100%" stopColor={isDark ? '#D4AF78' : '#C6A16A'} stopOpacity={0.15} />
                    </radialGradient>
                  </defs>
                  <PolarGrid stroke={isDark ? "rgba(198, 161, 106, 0.2)" : "rgba(181, 139, 82, 0.25)"} />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: isDark ? '#DCCDB8' : '#4A463F', fontSize: 11, fontWeight: 600 }} 
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar 
                    name="Mastery Score" 
                    dataKey="score" 
                    stroke={isDark ? "#C6A16A" : "#B58B52"} 
                    strokeWidth={2} 
                    fill="url(#compRadarGrad)" 
                    dot={{ r: 3, fill: isDark ? '#D4AF78' : '#B58B52', stroke: isDark ? '#C6A16A' : '#9E743D' }} 
                  />
                  <Tooltip 
                    contentStyle={customTooltipStyle} 
                    formatter={(val) => [`${val}%`, 'Mastery Level']} 
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-secondary">
            <span>Model Dimension: 8 Domains</span>
            <span className="text-primary font-semibold font-display">Normalized Scale (0-100)</span>
          </div>
        </div>

        {/* Detailed Domain Scores List */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 md:p-7 border border-border">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/15 text-primary border border-primary/30">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-text-main">Domain Mastery Breakdown</h3>
                <p className="text-xs text-text-secondary">Granular scoring with algorithmic evaluation rationales</p>
              </div>
            </div>
          </div>

          {overallScoreVal != null ? (
            <div className="space-y-4">
              {domainScores.map((item, idx) => (
                <div key={idx} className="group">
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-text-main font-semibold flex items-center gap-2 font-display">
                      <span className="w-2 h-2 rounded-full bg-primary" />
                      {item.label}
                    </span>
                    <span className="font-extrabold text-primary font-display">
                      {Math.round(item.score || 0)}%
                    </span>
                  </div>

                  <div className={`w-full rounded-full h-2 overflow-hidden mb-1 border ${
                    isDark 
                      ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' 
                      : 'bg-[#F0E7D9] border-[#DCCBB1]'
                  }`}>
                    <div 
                      style={{ width: `${item.score || 0}%` }}
                      className={`h-full rounded-full ${item.color} transition-all duration-700`}
                    />
                  </div>

                  {item.expl && (
                    <p className="text-[11px] text-text-secondary leading-tight transition-opacity">
                      {item.expl}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className={`p-8 text-center rounded-2xl border ${
              isDark ? 'bg-[#252525]/80 border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
            }`}>
              <p className="text-sm text-text-secondary mb-3">Scores have not been calculated yet for this profile.</p>
              <button
                onClick={handleCalculateScores}
                disabled={calculating}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-primary to-primary-hover text-white text-xs font-bold transition-all shadow-md"
              >
                {calculating ? 'Calculating...' : 'Run Competency Calculation'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Normalized Skills Cloud */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-text-main">Normalized Skills Taxonomy</h3>
              <p className="text-xs text-text-secondary">
                Standardized technical and domain skill entities extracted from multi-source inputs ({data.skills?.length || 0} recognized)
              </p>
            </div>
          </div>

          {/* Skill Search Filter */}
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input 
              type="text" 
              placeholder="Search extracted skills..." 
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              className="glass-input pl-9 pr-4 py-2 text-xs rounded-xl"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredSkills.map((skill, idx) => (
            <span 
              key={idx} 
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-default ${
                isDark
                  ? 'bg-[#252525] text-[#F5F0E8] border-[rgba(198,161,106,0.25)] hover:border-[#C6A16A]/50 hover:bg-[#303030]'
                  : 'bg-[#F0E7D9] text-[#202333] border-[#DCCBB1] hover:border-[#B58B52]/50 hover:bg-[#EAE2D5]'
              }`}
            >
              {skill}
            </span>
          ))}
          {filteredSkills.length === 0 && (
            <p className="text-xs text-text-secondary italic py-2">
              {skillSearch ? 'No skills matched your filter.' : 'No skills recorded in this profile.'}
            </p>
          )}
        </div>
      </div>

      {/* Multi-Source Evidence Section (Projects, Experience, Education) */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-border">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-primary/15 border border-primary/30 text-primary">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-text-main">Multi-Source Portfolio Evidence</h3>
              <p className="text-xs text-text-secondary">Unified projects, professional experiences, and educational credentials</p>
            </div>
          </div>

          {/* Tab Selector */}
          <div className={`flex items-center gap-1.5 p-1 rounded-2xl border ${
            isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
          }`}>
            {[
              { id: 'projects', label: 'Projects', count: data.projects?.length || 0 },
              { id: 'experience', label: 'Experience', count: totalExperienceCount },
              { id: 'education', label: 'Education & Certs', count: (data.education?.length || 0) + (data.certifications?.length || 0) },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveEvidenceTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeEvidenceTab === tab.id
                    ? 'bg-gradient-to-r from-primary to-primary-hover text-white shadow-sm'
                    : isDark
                      ? 'text-[#B5ADA1] hover:text-[#F5F0E8] hover:bg-[#303030]'
                      : 'text-[#625F58] hover:text-[#202333] hover:bg-[#EAE2D5]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  activeEvidenceTab === tab.id 
                    ? 'bg-black/20 text-white' 
                    : isDark ? 'bg-[#1D1D1D] text-[#8C8478]' : 'bg-[#F0E7D9] text-[#625B50]'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeEvidenceTab === 'projects' && (
            <div key="projects" className="space-y-4">
              {data.projects && data.projects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.projects.map((proj, idx) => (
                    <div 
                      key={idx} 
                      className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                        isDark 
                          ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)] hover:border-[#C6A16A]/40' 
                          : 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#7E5824]/50 hover:bg-[#F0E7D9] shadow-xs'
                      }`}
                    >
                      {typeof proj === 'string' ? (
                        <p className="text-xs text-text-main leading-relaxed">{proj}</p>
                      ) : (
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className="font-display font-bold text-sm text-text-main">{proj.project_name}</h4>
                            <span className="text-[10px] font-semibold text-primary bg-primary/15 px-2 py-0.5 rounded-md border border-primary/30 font-display">
                              Verified
                            </span>
                          </div>
                          {proj.technology && (
                            <div className="mb-2">
                              <span className="text-xs text-primary font-medium">{proj.technology}</span>
                            </div>
                          )}
                          <p className="text-xs text-text-secondary leading-relaxed">{proj.description}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-secondary italic py-4 text-center">No projects recorded in competency map.</p>
              )}
            </div>
          )}

          {activeEvidenceTab === 'experience' && (
            <div key="experience" className="space-y-3">
              {totalExperienceCount > 0 ? (
                <div className="space-y-3">
                  {structuredInternships.map((intern, idx) => {
                    if (typeof intern === 'string') {
                      return (
                        <div key={`int-${idx}`} className={`p-4 rounded-2xl border transition-all flex items-start gap-2.5 ${
                          isDark ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)]' : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-xs'
                        }`}>
                          <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <p className="text-xs text-text-main leading-relaxed">{intern}</p>
                        </div>
                      );
                    }

                    const isOngoing = (intern.start_date && !intern.end_date) || (intern.duration && intern.duration.toLowerCase().includes('present'));

                    return (
                      <div key={`int-${idx}`} className={`p-5 rounded-2xl border transition-all space-y-3 ${
                        isDark ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)] hover:border-[#C6A16A]/40' : 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#7E5824]/50 hover:bg-[#F0E7D9] shadow-xs'
                      }`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                          <div>
                            <h4 className="font-display font-bold text-sm text-text-main">{intern.role || 'Corporate Experience'}</h4>
                            <span className="text-xs text-primary font-semibold">{intern.company || 'Enterprise Partner'}</span>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-2">
                            {isOngoing && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-primary bg-primary/15 border border-primary/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                Ongoing
                              </span>
                            )}

                            {intern.start_date && intern.end_date ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-text-main bg-card-secondary border border-border">
                                <Calendar className="w-3 h-3 text-primary" />
                                {intern.start_date} – {intern.end_date}
                              </span>
                            ) : intern.start_date && !intern.end_date ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-primary bg-primary/15 border border-primary/30">
                                <Calendar className="w-3 h-3 text-primary" />
                                {intern.start_date} – Present
                              </span>
                            ) : intern.duration ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-text-secondary bg-card-secondary border border-border">
                                <Calendar className="w-3 h-3 text-primary" />
                                {intern.duration}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {intern.description && (
                          <p className="text-xs text-text-secondary leading-relaxed">{intern.description}</p>
                        )}
                      </div>
                    );
                  })}

                  {rawExperienceItems.map((exp, idx) => (
                    <div key={`exp-${idx}`} className={`p-4 rounded-2xl border border-l-4 border-l-primary space-y-1 ${
                      isDark ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)]' : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-xs'
                    }`}>
                      <span className="text-[10px] uppercase font-bold text-primary tracking-wider block font-display">Additional Resume Experience</span>
                      <p className="text-xs text-text-main leading-relaxed">{exp}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-secondary italic py-4 text-center">No experience or internships recorded.</p>
              )}
            </div>
          )}

          {activeEvidenceTab === 'education' && (
            <div key="education" className="space-y-4">
              {/* Education section */}
              {data.education && data.education.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3 flex items-center gap-2 font-display">
                    <GraduationCap className="w-4 h-4 text-primary" /> Academic History
                  </h4>
                  <div className="space-y-2">
                    {data.education.map((edu, idx) => (
                      <div key={idx} className={`p-3.5 rounded-xl border text-xs text-text-main flex items-center gap-2.5 ${
                        isDark ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)]' : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-xs'
                      }`}>
                        <GraduationCap className="w-4 h-4 text-primary shrink-0" />
                        <span>{edu}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications section */}
              {data.certifications && data.certifications.length > 0 ? (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3 flex items-center gap-2 font-display">
                    <Award className="w-4 h-4 text-primary" /> Professional Certifications
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data.certifications.map((cert, idx) => (
                      <div key={idx} className={`p-4 rounded-xl border flex items-start gap-3 ${
                        isDark ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.2)]' : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-xs'
                      }`}>
                        <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0">
                          <Award className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          {typeof cert === 'string' ? (
                            <p className="text-xs font-semibold text-text-main">{cert}</p>
                          ) : (
                            <>
                              <h5 className="font-display font-bold text-xs text-text-main mb-0.5">{cert.certificate_name}</h5>
                              <p className="text-[11px] text-text-secondary">{cert.platform}</p>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                (!data.education || data.education.length === 0) && (
                  <p className="text-xs text-text-secondary italic py-4 text-center">No certifications or education recorded.</p>
                )
              )}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
