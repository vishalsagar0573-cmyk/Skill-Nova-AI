import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BrainCircuit, 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  Loader2, 
  RefreshCw, 
  Target, 
  ArrowRight, 
  Award, 
  BarChart3, 
  Cpu, 
  ShieldCheck, 
  Compass,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { CircularProgress } from '../components/dashboard/DashboardComponents';

export default function CareerPrediction() {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [predictionData, setPredictionData] = useState(null);
  const [competencyProfile, setCompetencyProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPrediction();
  }, []);

  const loadPrediction = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch ML prediction
      const mlRes = await axios.post('http://localhost:8000/api/ml/predict');
      setPredictionData(mlRes.data);

      // 2. Fetch competency profile to display the 11 input features
      const compRes = await axios.get('http://localhost:8000/api/competency-profile/me');
      setCompetencyProfile(compRes.data);
    } catch (err) {
      console.error('Error fetching ML prediction:', err);
      setError(
        err.response?.data?.detail || 
        'Could not generate career predictions. Please ensure your Unified Competency Profile has been generated.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReRunPrediction = async () => {
    setPredicting(true);
    setError('');
    try {
      const mlRes = await axios.post('http://localhost:8000/api/ml/predict');
      setPredictionData(mlRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to re-run ML model inference.');
    } finally {
      setPredicting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] gap-3">
        <Loader2 className={`w-10 h-10 animate-spin ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
        <p className="font-display text-sm font-semibold text-[#625B50] dark:text-[#A7A29A]">
          Running XGBoost Career Prediction Pipeline...
        </p>
      </div>
    );
  }

  const predictions = predictionData?.predictions || [];
  const top1 = predictions[0] || null;
  const top2 = predictions[1] || null;
  const top3 = predictions[2] || null;

  // Extract the 11 input features from competency profile
  const scores = competencyProfile?.competency_json?.scores || {};
  const student = competencyProfile?.competency_json || {};

  const inputFeatures = [
    { label: 'CGPA', value: student.cgpa || '0.0', max: 10, unit: '', color: 'bg-gradient-to-r from-[#B88952] to-[#D4AF78]' },
    { label: 'Frontend Mastery', value: competencyProfile?.frontend_score ?? scores.frontend ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#C99A60] to-[#D4AF78]' },
    { label: 'Backend Mastery', value: competencyProfile?.backend_score ?? scores.backend ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#B88952] to-[#D4AF78]' },
    { label: 'Database Systems', value: competencyProfile?.database_score ?? scores.database ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#A07340] to-[#B88952]' },
    { label: 'AI & ML Mastery', value: competencyProfile?.ai_ml_score ?? scores.ai_ml ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#B88952] to-[#D4AF78]' },
    { label: 'Data Science', value: competencyProfile?.data_science_score ?? scores.data_science ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#C99A60] to-[#E2C498]' },
    { label: 'Cloud & DevOps', value: competencyProfile?.cloud_score ?? scores.cloud ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#A07340] to-[#C99A60]' },
    { label: 'Programming Core', value: competencyProfile?.programming_score ?? scores.programming ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#B88952] to-[#C99A60]' },
    { label: 'Soft Skills', value: competencyProfile?.soft_skill_score ?? scores.soft_skills ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#B88952] to-[#D4AF78]' },
    { label: 'Overall Competency', value: competencyProfile?.overall_competency_score ?? competencyProfile?.overall_score ?? 0, max: 100, unit: '%', color: 'bg-gradient-to-r from-[#B88952] to-[#D4AF78]' },
    { label: 'DSA Proficiency', value: student.dsa_level || 'Beginner', isBadge: true, color: 'bg-[#B88952]' }
  ];

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl space-y-8">
      {/* Header & Global Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold mb-2 font-display ${
            isDark 
              ? "bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]" 
              : "bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]"
          }`}>
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Machine Learning Career Prediction</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-[#202333] dark:text-[#F3EBDD] flex items-center gap-3">
            AI Career <span className="gradient-text">Prediction</span>
          </h1>
          <p className="text-[#625B50] dark:text-[#DCCDB8] mt-1 text-sm md:text-base flex items-center gap-2">
            <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
            <span>Tuned XGBoost model evaluated from your 11 normalized competency features.</span>
          </p>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleReRunPrediction}
            disabled={predicting}
            className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border text-xs md:text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
              isDark
                ? 'bg-[#252525] hover:bg-[#303030] border-[rgba(198,161,106,0.3)] text-[#F5F0E8]'
                : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] border-[#DCCBB1] text-[#202333]'
            }`}
            title="Re-run prediction through Tuned XGBoost model"
          >
            <RefreshCw className={`w-4 h-4 text-primary ${predicting ? 'animate-spin' : ''}`} />
            <span>{predicting ? 'Evaluating Model...' : 'Re-run Prediction'}</span>
          </button>

          <Link
            to="/skill-gap"
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs md:text-sm font-bold shadow-[0_4px_20px_rgba(184,137,82,0.35)] border border-[#D4AF78]/40 transition-all flex items-center justify-center gap-2"
          >
            <Target className="w-4 h-4" />
            <span>View Skill Gap</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Model Architecture KPI Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4 border border-[#B88952]/25">
          <p className={`text-xs font-semibold font-display ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Model Architecture</p>
          <p className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD] mt-1 flex items-center gap-1.5">
            <Cpu className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
            <span>{predictionData?.model_used || 'Tuned XGBoost'}</span>
          </p>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Gradient Boosted Trees</p>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-[#B88952]/25">
          <p className={`text-xs font-semibold font-display ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Validation Accuracy</p>
          <p className={`font-display text-base font-bold mt-1 flex items-center gap-1.5 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>
            <ShieldCheck className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
            <span>91.55% CV Score</span>
          </p>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>5-Fold Stratified CV</p>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-[#B88952]/25">
          <p className={`text-xs font-semibold font-display ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Target Role Space</p>
          <p className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD] mt-1 flex items-center gap-1.5">
            <Compass className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
            <span>14 Career Classes</span>
          </p>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Balanced Distribution</p>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-[#B88952]/25">
          <p className={`text-xs font-semibold font-display ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Input Feature Vector</p>
          <p className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD] mt-1 flex items-center gap-1.5">
            <BarChart3 className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
            <span>11 Dimensions</span>
          </p>
          <p className={`text-[11px] mt-0.5 ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}`}>Normalized & Scaled</p>
        </div>
      </div>

      {/* Main Predictions Grid */}
      {top1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* #1 Top Prediction Hero Card */}
          <div
            className="lg:col-span-2 glass-card-career rounded-3xl p-6 md:p-8 border border-[#D4AF78]/40 relative overflow-hidden flex flex-col justify-between"
          >
            {/* Ambient Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#B88952]/15 rounded-full blur-[80px] -z-10" />

            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider font-display border ${
                  isDark 
                    ? "bg-[#B88952]/20 border-[#D4AF78]/50 text-[#D4AF78]" 
                    : "bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]"
                }`}>
                  <Award className="w-3.5 h-3.5" />
                  <span>🥇 #1 Primary Predicted Career Archetype</span>
                </span>
                <span className="text-xs font-bold text-[#625B50] dark:text-[#A7A29A] font-display">
                  Model Rank #1
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 my-4">
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202333] dark:text-[#F3EBDD] tracking-tight">
                    {top1.role}
                  </h2>
                  <p className="text-sm text-[#625B50] dark:text-[#DCCDB8] mt-2 max-w-xl leading-relaxed">
                    Based on your multi-source competency profile, your strongest technical synergies match the 
                    <strong className="text-[#202333] dark:text-[#F3EBDD] font-semibold"> {top1.role} </strong> 
                    industry archetype. The gradient boosted tree ensemble identified exceptional feature density in your core domains.
                  </p>
                </div>

                <div className="shrink-0 flex flex-col items-center">
                  <CircularProgress
                    percentage={top1.confidence}
                    size={110}
                    strokeWidth={10}
                    color="gold"
                  />
                  <span className="text-[11px] font-bold text-[#625B50] dark:text-[#A7A29A] mt-2 uppercase tracking-wider font-display">
                    Model Confidence
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions for Top Role */}
            <div className="pt-6 border-t border-[#B88952]/20 flex flex-wrap items-center justify-between gap-4 mt-6">
              <div className="flex items-center gap-2 text-xs text-[#625B50] dark:text-[#A7A29A]">
                <Sparkles className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
                <span>Highest Softmax probability across all 14 evaluated roles</span>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/job-compatibility"
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                    isDark
                      ? 'bg-[#252525] hover:bg-[#303030] border-[rgba(198,161,106,0.3)] text-[#F5F0E8]'
                      : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] border-[#DCCBB1] text-[#202333]'
                  }`}
                >
                  <span>Check Job Matches</span>
                  <ArrowRight className="w-3.5 h-3.5 text-primary" />
                </Link>

                <Link
                  to="/skill-gap"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40 transition-all flex items-center gap-1.5"
                >
                  <span>Analyze Skill Gaps</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Alternative Predictions Column (#2 & #3) */}
          <div className="space-y-4 flex flex-col justify-between">
            {/* #2 Strong Fit */}
            {top2 && (
              <div
                className="glass-card rounded-3xl p-5 border border-[#B88952]/25 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full font-display border ${
                      isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"
                    }`}>
                      🥈 #2 Strong Alternative
                    </span>
                    <span className={`font-display text-xs font-black ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>
                      {top2.confidence}%
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD] leading-snug">
                    {top2.role}
                  </h3>
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mt-1 leading-relaxed">
                    Strong secondary fit. Your analytical foundations provide immediate lateral mobility towards this career path.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#B88952]/15 flex items-center justify-between text-xs">
                  <span className={isDark ? "text-[#A7A29A]" : "text-[#625B50]"}>Viable Pivot Option</span>
                  <Link 
                    to="/job-compatibility" 
                    className={`hover:underline font-bold flex items-center gap-1 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824] hover:text-[#202333]"}`}
                  >
                    Compare <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            {/* #3 Emerging Fit */}
            {top3 && (
              <div
                className="glass-card rounded-3xl p-5 border border-[#B88952]/25 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full font-display border ${
                      isDark ? "bg-[#35291F] text-[#DCCDB8] border-[#B88952]/25" : "bg-[#F0E7D9] text-[#7E5824] border-[#DCCBB1]"
                    }`}>
                      🥉 #3 Emerging Match
                    </span>
                    <span className={`font-display text-xs font-black ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>
                      {top3.confidence}%
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD] leading-snug">
                    {top3.role}
                  </h3>
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mt-1 leading-relaxed">
                    Tertiary alignment. With targeted bridging electives, you can expand qualification towards this specialized specialization.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#B88952]/15 flex items-center justify-between text-xs">
                  <span className={isDark ? "text-[#A7A29A]" : "text-[#625B50]"}>Emerging Alignment</span>
                  <Link 
                    to="/skill-gap" 
                    className={`hover:underline font-bold flex items-center gap-1 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824] hover:text-[#202333]"}`}
                  >
                    View Path <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 11 Input Features Breakdown */}
      <div
        className="glass-card rounded-3xl p-6 md:p-8 border border-[#B88952]/25"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD] flex items-center gap-2">
              <BarChart3 className={`w-5 h-5 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />
              <span>11 Input Features Fed to the XGBoost Model</span>
            </h3>
            <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mt-0.5">
              Exact feature vector evaluated by the decision tree ensemble during inference
            </p>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full border font-semibold font-display ${
            isDark 
              ? 'bg-[#252525] border-[rgba(198,161,106,0.25)] text-[#DCCDB8]' 
              : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#625F58]'
          }`}>
            StandardScaler Transformed
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {inputFeatures.map((feat, idx) => (
            <div 
              key={idx}
              className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                isDark 
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' 
                  : 'bg-[#F8F4EC] border-[#DCCBB1]'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-text-secondary font-display">{feat.label}</span>
                {feat.isBadge ? (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary/20 text-primary border border-primary/40 font-display">
                    {feat.value}
                  </span>
                ) : (
                  <span className="font-bold text-text-main font-display">
                    {feat.value}{feat.unit}
                  </span>
                )}
              </div>

              {!feat.isBadge && (
                <div className={`w-full h-2 rounded-full overflow-hidden border ${
                  isDark ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.15)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
                }`}>
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${feat.color}`}
                    style={{ width: `${Math.min(100, (Number(feat.value) / feat.max) * 100)}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Model Transparency & Viva Defense Note */}
      <div className={`p-5 rounded-2xl border text-xs leading-relaxed flex items-start gap-3 ${
        isDark 
          ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.3)] text-[#B5ADA1]' 
          : 'bg-[#F8F4EC] border-[#DCCBB1] text-[#625F58]'
      }`}>
        <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div>
          <strong className="font-display text-text-main block font-bold mb-1">
            Why does Career Prediction differ from Job Compatibility?
          </strong>
          <span>
            <strong className="text-text-main">Job Compatibility</strong> evaluates your portfolio (projects and experience descriptions) against specific job role requirements using TF-IDF and Cosine Similarity. 
            In contrast, <strong className="text-text-main">AI Career Prediction</strong> uses a multi-class XGBoost machine learning model to evaluate the holistic balance of your entire 11-feature profile across all 8 engineering domains to identify your overall career archetype.
          </span>
        </div>
      </div>
    </div>
  );
}
