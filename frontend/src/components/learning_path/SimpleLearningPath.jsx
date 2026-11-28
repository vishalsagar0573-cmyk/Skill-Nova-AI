import { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, Circle, Clock, ExternalLink, ChevronDown, ChevronUp, 
  Layers, Sparkles, BookOpen, FileText, Globe, GraduationCap, 
  Play, RotateCcw, Award, Check, AlertCircle, ArrowUpRight, FolderGit2,
  Shield
} from 'lucide-react';
import { getLearningPath, updateStepProgress, updateCapstoneStatus } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import EvidenceDrawer, { EvidenceBadge } from './EvidenceDrawer';
import MentorReviewQueue from './MentorReviewQueue';
import { useTheme } from '../../context/ThemeContext';

export default function SimpleLearningPath({ targetRole, onProgressUpdated }) {
  const { isDark } = useTheme();
  const { user } = useContext(AuthContext) || {};
  const [learningPath, setLearningPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [expandedAlternatives, setExpandedAlternatives] = useState({});
  const [selectedEvidenceItem, setSelectedEvidenceItem] = useState(null);
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState(false);
  const [isReviewQueueOpen, setIsReviewQueueOpen] = useState(false);

  const isMentorUser = Boolean(
    user?.email && (
      user.email === 'admin@skillnova.ai' ||
      user.email.toLowerCase().includes('mentor') ||
      user.email.toLowerCase().includes('faculty') ||
      user.email.toLowerCase().includes('admin')
    )
  );

  useEffect(() => {
    loadLearningPath();
  }, [targetRole]);

  const loadLearningPath = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getLearningPath();
      setLearningPath(data);
    } catch (err) {
      console.error('Failed to load learning path:', err);
      setError('Unable to load learning path. Please ensure your Skill Gap analysis is calculated.');
    } finally {
      setLoading(false);
    }
  };

  const toggleAlternative = (skill) => {
    setExpandedAlternatives(prev => ({
      ...prev,
      [skill]: !prev[skill]
    }));
  };

  const handleStepStatusChange = async (step, newStatus, resourceIdOverride = null) => {
    const targetResourceId = resourceIdOverride || step.primary_resource?.id;
    if (!targetResourceId) return;

    setUpdatingId(targetResourceId);
    setError('');

    // Optimistic state snapshot for rollback
    const prevPath = learningPath;

    try {
      // Optimistic update
      setLearningPath(current => {
        if (!current) return current;
        const newStages = current.stages.map(stage => ({
          ...stage,
          steps: stage.steps.map(s => {
            if (s.skill === step.skill) {
              const updatedStatus = newStatus;
              let isStepCompleted = updatedStatus === 'Completed';
              let isStepInProgress = updatedStatus === 'In Progress';
              return {
                ...s,
                step_status: updatedStatus,
                is_completed: isStepCompleted,
                is_in_progress: isStepInProgress,
                primary_resource: s.primary_resource ? {
                  ...s.primary_resource,
                  status: (s.primary_resource.id === targetResourceId) ? newStatus : s.primary_resource.status
                } : null,
                supplementary_resources: (s.supplementary_resources || []).map(sup => (
                  sup.id === targetResourceId ? { ...sup, status: newStatus } : sup
                ))
              };
            }
            return s;
          })
        }));

        // Recalculate completed count
        let completed = 0;
        let inProg = 0;
        let total = current.total_steps || 1;
        newStages.forEach(st => {
          st.steps.forEach(stStep => {
            if (stStep.is_completed) completed += 1;
            else if (stStep.is_in_progress) inProg += 1;
          });
        });

        const progressPct = total > 0 
          ? Math.min(100.0, Math.round(((completed + 0.5 * inProg) / total) * 1000) / 10) 
          : 100.0;

        return {
          ...current,
          completed_steps: completed,
          in_progress_steps: inProg,
          path_progress_percentage: progressPct,
          stages: newStages
        };
      });

      // API Call
      const res = await updateStepProgress(targetResourceId, newStatus);
      if (res) {
        setLearningPath(res);
        if (onProgressUpdated) onProgressUpdated(res);
      }
    } catch (err) {
      console.error('Error updating step progress:', err);
      setError(err?.response?.data?.detail || 'Failed to update progress.');
      // Rollback
      setLearningPath(prevPath);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCapstoneStatusChange = async (newStatus) => {
    setUpdatingId('capstone');
    setError('');

    const prevPath = learningPath;

    try {
      setLearningPath(current => {
        if (!current || !current.capstone_project) return current;
        return {
          ...current,
          capstone_project: {
            ...current.capstone_project,
            status: newStatus
          }
        };
      });

      const res = await updateCapstoneStatus(newStatus);
      if (res) {
        setLearningPath(res);
        if (onProgressUpdated) onProgressUpdated(res);
      }
    } catch (err) {
      console.error('Error updating capstone status:', err);
      setError(err?.response?.data?.detail || 'Failed to update capstone status.');
      setLearningPath(prevPath);
    } finally {
      setUpdatingId(null);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Course':
        return <GraduationCap className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />;
      case 'Documentation':
        return <FileText className={`w-3.5 h-3.5 ${isDark ? 'text-[#B88952]' : 'text-[#986D32]'}`} />;
      case 'Platform':
        return <Globe className={`w-3.5 h-3.5 ${isDark ? 'text-[#DCCDB8]' : 'text-[#625B50]'}`} />;
      default:
        return <BookOpen className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />;
    }
  };

  const getDifficultyBadge = (difficulty) => {
    const diff = (difficulty || 'Beginner').toLowerCase();
    if (diff === 'beginner') {
      return isDark 
        ? 'bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30'
        : 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30 font-bold';
    }
    if (diff === 'intermediate') {
      return isDark
        ? 'bg-[#D4AF78]/15 text-[#F3EBDD] border-[#D4AF78]/40'
        : 'bg-[#986D32]/10 text-[#7E5824] border-[#986D32]/30 font-bold';
    }
    return isDark
      ? 'bg-[#F16C83]/15 text-[#F16C83] border-[#F16C83]/30'
      : 'bg-rose-500/10 text-rose-800 border-rose-500/30 font-bold';
  };

  if (loading) {
    return (
      <div className="glass-card rounded-3xl p-8 border border-border flex flex-col items-center justify-center min-h-[300px] text-center shadow-lg">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold font-display text-text-main">Generating Your Interactive Learning Folio...</p>
        <p className="text-xs text-text-secondary mt-1">Sequencing verified resources and practical milestones</p>
      </div>
    );
  }

  if (!learningPath) {
    return (
      <div className="glass-card rounded-3xl p-8 border border-border text-center shadow-lg">
        <AlertCircle className="w-10 h-10 text-primary mx-auto mb-3" />
        <h4 className="text-base font-bold font-display text-text-main">No Learning Path Generated</h4>
        <p className="text-xs text-text-secondary max-w-md mx-auto mt-1 mb-4">
          Please run a Skill Gap analysis first to identify missing competencies for {targetRole || 'your chosen role'}.
        </p>
      </div>
    );
  }

  const {
    target_role,
    total_steps,
    completed_steps,
    in_progress_steps,
    path_progress_percentage,
    total_estimated_hours,
    stages = [],
    capstone_project,
    is_role_ready
  } = learningPath;

  return (
    <div className="space-y-6">
      {/* Header Metric & Progress Summary */}
      <div className="glass-card rounded-3xl p-6 md:p-8 border border-border shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/10 to-secondary/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                {target_role}
              </span>
              {is_role_ready ? (
                <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                  isDark
                    ? 'bg-[#B88952]/20 text-[#F3EBDD] border-[#D4AF78]/40'
                    : 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30'
                }`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Role Ready
                </span>
              ) : (
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  isDark
                    ? 'bg-white/5 text-[#A7A29A] border-white/10'
                    : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                }`}>
                  {total_steps - completed_steps} Remaining Step{total_steps - completed_steps !== 1 ? 's' : ''}
                </span>
              )}
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${
                isDark
                  ? 'bg-white/5 text-[#A7A29A] border-white/10'
                  : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
              }`}>
                <Clock className={`w-3 h-3 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                {total_estimated_hours}h Curated Material
              </span>
              {isMentorUser && (
                <button
                  onClick={() => setIsReviewQueueOpen(true)}
                  className="px-3.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] border border-[#D4AF78]/40 flex items-center gap-1.5 transition-all shadow-sm"
                  title="Open Mentor Evidence Review Queue"
                >
                  <Shield className="w-3.5 h-3.5 text-[#F3EBDD]" />
                  <span>Mentor Review Queue</span>
                </button>
              )}
            </div>

            <h3 className="text-2xl font-black font-display text-[#202333] dark:text-[#F3EBDD] tracking-tight">
              Interactive Learning Folio
            </h3>
            <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mt-1 max-w-xl leading-relaxed">
              A sequenced, step-by-step roadmap from core prerequisites to hands-on capstone execution. 
              Each required step is fulfilled by completing its primary resource or any verified alternative.
            </p>
          </div>

          {/* Path Completion Gauge */}
          <div className={`flex items-center gap-5 p-4 rounded-2xl border min-w-[280px] shadow-sm ${
            isDark ? 'bg-[#252525]/80 border-[rgba(198,161,106,0.2)]' : 'bg-[#FFFCF6] border-[#DCCBB1]'
          }`}>
            <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className={isDark ? "text-white/10" : "text-gray-200"}
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-primary transition-all duration-700 ease-out"
                  strokeDasharray={`${path_progress_percentage}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-xs font-bold text-text-main">
                {Math.round(path_progress_percentage)}%
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-text-main">
                {completed_steps} of {total_steps} Steps Finished
              </div>
              <div className="text-[11px] text-text-secondary flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary" /> {completed_steps} Done
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-secondary" /> {in_progress_steps} In Progress
                </span>
              </div>
              <div className={`w-36 h-1.5 rounded-full overflow-hidden mt-1 ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                <div 
                  className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 rounded-full"
                  style={{ width: `${path_progress_percentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Role Ready Celebration Banner */}
      {is_role_ready && (
        <motion.div
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`p-6 rounded-3xl border flex items-start sm:items-center gap-4 shadow-lg ${
            isDark
              ? 'bg-gradient-to-r from-[#B88952]/20 via-[#35291F]/60 to-[#B88952]/10 border-[#D4AF78]/40'
              : 'bg-gradient-to-r from-[#7E5824]/10 via-[#F0E7D9] to-[#7E5824]/10 border-[#DCCBB1]'
          }`}
        >
          <div className={`p-3 rounded-2xl border flex-shrink-0 ${
            isDark
              ? 'bg-[#B88952]/30 text-[#D4AF78] border-[#D4AF78]/40'
              : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
          }`}>
            <Award className="w-7 h-7" />
          </div>
          <div>
            <h4 className="text-base font-bold font-display text-[#202333] dark:text-[#F3EBDD]">All Foundational Competencies Mastered!</h4>
            <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mt-0.5 leading-relaxed">
              Your profile currently satisfies all required benchmark skills for <strong className="text-[#202333] dark:text-[#F3EBDD] font-bold">{target_role}</strong>. 
              Complete the practical capstone milestone below to assemble production portfolio evidence for recruiters.
            </p>
          </div>
        </motion.div>
      )}

      {/* 4 Sequential Stages */}
      <div className="space-y-6">
        {stages.map((stage) => {
          const stageSteps = stage.steps || [];
          const stageCompletedCount = stageSteps.filter(s => s.is_completed).length;
          const isStageFinished = stageSteps.length > 0 && stageCompletedCount === stageSteps.length;

          return (
            <motion.div
              key={stage.stage}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-3xl p-6 md:p-8 border border-border shadow-lg"
            >
              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-[#B88952]/15">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl border flex items-center justify-center font-black text-sm font-display ${
                    isStageFinished
                      ? isDark ? 'bg-[#B88952]/25 border-[#D4AF78]/50 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/40 text-[#7E5824]'
                      : isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#7E5824]'
                  }`}>
                    {isStageFinished ? <Check className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> : `0${stage.stage}`}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#625B50] dark:text-[#A7A29A]">
                        Stage {stage.stage}
                      </span>
                      {isStageFinished && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isDark ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'
                        }`}>
                          Complete
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-bold font-display text-[#202333] dark:text-[#F3EBDD]">{stage.title}</h4>
                    <p className="text-xs text-[#625B50] dark:text-[#A7A29A] mt-0.5">{stage.description}</p>
                  </div>
                </div>

                <div className="text-xs font-semibold text-[#625B50] dark:text-[#A7A29A] sm:text-right">
                  <span>{stageCompletedCount} of {stageSteps.length} Step{stageSteps.length !== 1 ? 's' : ''} Done</span>
                </div>
              </div>

              {/* Step Cards List */}
              {stageSteps.length === 0 ? (
                <div className={`p-4 rounded-2xl border text-center text-xs ${
                  isDark ? 'bg-[#222222]/40 border-[#B88952]/15 text-[#A7A29A]' : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#625B50]'
                }`}>
                  No missing prerequisite skills identified in this stage.
                </div>
              ) : (
                <div className="space-y-4">
                  {stageSteps.map((step) => {
                    const primary = step.primary_resource;
                    const supplementaries = step.supplementary_resources || [];
                    const isExpanded = !!expandedAlternatives[step.skill];
                    const isUpdating = updatingId === primary?.id;

                    return (
                      <div
                        key={step.skill}
                        className={`p-5 rounded-2xl border transition-all ${
                          step.is_completed
                            ? isDark
                              ? 'bg-[#222222]/80 border-[#B88952]/40 shadow-sm'
                              : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-sm'
                            : step.is_in_progress
                              ? isDark
                                ? 'bg-[#B88952]/15 border-[#D4AF78]/50 shadow-[0_0_24px_rgba(184,137,82,0.2)]'
                                : 'bg-[#FFFCF6] border-[#986D32]/60 shadow-[0_0_20px_rgba(152,109,50,0.12)] ring-1 ring-[#986D32]/30'
                              : isDark
                                ? 'bg-[#222222]/40 border-white/5 hover:border-[#B88952]/30'
                                : 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#986D32]/50 shadow-sm'
                        }`}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          {/* Skill & Primary Resource Details */}
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#202333] dark:text-[#F3EBDD]">
                                {step.skill}
                              </span>
                              
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                step.is_completed
                                  ? isDark
                                    ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40'
                                    : 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30'
                                  : step.is_in_progress
                                    ? isDark
                                      ? 'bg-[#B88952]/30 text-[#F3EBDD] border-[#D4AF78]/50 animate-pulse'
                                      : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 animate-pulse font-bold'
                                    : isDark
                                      ? 'bg-white/5 text-[#A7A29A] border-white/10'
                                      : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1] font-semibold'
                              }`}>
                                {step.step_status}
                              </span>

                              <EvidenceBadge status={step.evidence_status || step.evidence?.status} />

                              {primary && (
                                <>
                                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                                    isDark
                                      ? 'bg-[#171717] text-[#DCCDB8] border-[#B88952]/20'
                                      : 'bg-[#F0E7D9] text-[#202333] border-[#DCCBB1] font-semibold'
                                  }`}>
                                    {getTypeIcon(primary.resource_type)}
                                    {primary.resource_type}
                                  </span>
                                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${getDifficultyBadge(primary.difficulty_level)}`}>
                                    {primary.difficulty_level}
                                  </span>
                                </>
                              )}
                            </div>

                            {primary ? (
                              <div className="space-y-1">
                                <div className="text-xs font-semibold flex items-center gap-2">
                                  <span className={`text-[11px] font-bold uppercase tracking-wider ${
                                    isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                                  }`}>
                                    Primary Resource:
                                  </span>
                                  <span className={isDark ? 'text-[#F3EBDD]' : 'text-[#202333]'}>{primary.title}</span>
                                </div>
                                <div className={`text-[11px] flex flex-wrap items-center gap-3 ${
                                  isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                                }`}>
                                  <span>Provider: <strong className={isDark ? 'text-[#F3EBDD]' : 'text-[#202333]'}>{primary.provider}</strong></span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Clock className={`w-3 h-3 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> {primary.duration_hours}h estimated
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className={`text-xs flex items-center gap-1.5 pt-1 ${
                                isDark ? 'text-[#D4AF78]/90' : 'text-[#7E5824]'
                              }`}>
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>No catalogued resource currently mapped. Included in path requirements.</span>
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center gap-2 lg:flex-shrink-0">
                            {/* Evidence / Proof-of-Work Action */}
                            <button
                              onClick={() => {
                                setSelectedEvidenceItem(step);
                                setIsEvidenceDrawerOpen(true);
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                                step.evidence_status === 'Verified'
                                  ? isDark
                                    ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40 hover:bg-[#B88952]/30'
                                    : 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30 hover:bg-emerald-500/25'
                                  : step.evidence_status === 'Pending Review'
                                    ? isDark
                                      ? 'bg-[#D4AF78]/15 text-[#D4AF78] border-[#D4AF78]/40 hover:bg-[#D4AF78]/25'
                                      : 'bg-amber-500/15 text-amber-800 border-amber-500/30 hover:bg-amber-500/25'
                                    : step.evidence_status === 'Rejected'
                                      ? isDark
                                        ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25'
                                        : 'bg-rose-500/15 text-rose-800 border-rose-500/30 hover:bg-rose-500/25'
                                      : isDark
                                        ? 'bg-[#252525] text-[#DCCDB8] border-[rgba(198,161,106,0.25)] hover:text-[#F5F0E8] hover:bg-[#35291F]'
                                        : 'bg-[#F0E7D9] text-[#202333] border-[#DCCBB1] hover:bg-[#EAE2D5]'
                              }`}
                              title="Submit Proof-of-Work repository/certificate for mentor verification"
                            >
                              <Shield className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                              <span>
                                {step.evidence_status === 'Verified'
                                  ? 'Verified Proof'
                                  : step.evidence_status === 'Pending Review'
                                    ? 'Proof Pending'
                                    : step.evidence_status === 'Rejected'
                                      ? 'Revise Proof'
                                      : 'Submit Proof'}
                              </span>
                            </button>
                            {primary && (
                              <a
                                href={primary.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                                  isDark
                                    ? 'bg-white/5 hover:bg-[#B88952]/20 text-[#F3EBDD] border-[#B88952]/25'
                                    : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#202333] border-[#DCCBB1]'
                                }`}
                              >
                                <span>Launch</span>
                                <ExternalLink className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                              </a>
                            )}

                            {primary && (
                              <button
                                disabled={isUpdating}
                                onClick={() => {
                                  if (!step.is_in_progress && !step.is_completed) {
                                    handleStepStatusChange(step, 'In Progress');
                                  } else if (step.is_in_progress) {
                                    handleStepStatusChange(step, 'Completed');
                                  } else {
                                    handleStepStatusChange(step, 'Not Started');
                                  }
                                }}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50 ${
                                  step.is_completed
                                    ? isDark
                                      ? 'bg-primary/20 hover:bg-primary/30 text-primary border border-primary/40'
                                      : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-800 border border-emerald-500/30'
                                    : step.is_in_progress
                                      ? isDark
                                        ? 'bg-gradient-to-r from-primary to-primary-hover text-white border border-primary shadow-md'
                                        : 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:opacity-95 text-white border border-emerald-600 shadow-md'
                                      : isDark
                                        ? 'bg-[#252525] hover:bg-[#303030] text-[#F5F0E8] border-[rgba(198,161,106,0.3)]'
                                        : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] hover:opacity-95 text-white border border-[#986D32] shadow-sm'
                                }`}
                              >
                                {isUpdating ? (
                                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                ) : step.is_completed ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-current" />
                                    <span>Completed</span>
                                    <RotateCcw className="w-3 h-3 opacity-60 ml-1 hover:opacity-100" title="Click to Reset" />
                                  </>
                                ) : step.is_in_progress ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Mark Complete</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-current" />
                                    <span>Start Step</span>
                                  </>
                                )}
                              </button>
                            )}

                            {supplementaries.length > 0 && (
                              <button
                                onClick={() => toggleAlternative(step.skill)}
                                className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1 ${
                                  isDark
                                    ? 'bg-white/5 hover:bg-[#B88952]/15 text-[#A7A29A] hover:text-[#F3EBDD] border-[#B88952]/20'
                                    : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#625B50] hover:text-[#202333] border-[#DCCBB1]'
                                }`}
                                title="Toggle supplementary resources"
                              >
                                <span className="text-[11px]">{supplementaries.length} alternative{supplementaries.length !== 1 ? 's' : ''}</span>
                                {isExpanded ? <ChevronUp className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> : <ChevronDown className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Supplementary Alternatives Drawer */}
                        <AnimatePresence>
                          {isExpanded && supplementaries.length > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className={`mt-4 pt-4 border-t space-y-2 overflow-hidden ${
                                isDark ? 'border-white/5' : 'border-[#DCCBB1]'
                              }`}
                            >
                              <div className={`text-[11px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 ${
                                isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                              }`}>
                                <Layers className={`w-3 h-3 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                                <span>Verified Supplementary Options (Optional - satisfy step without inflating total path)</span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {supplementaries.map((sup) => {
                                  const isSupUpdating = updatingId === sup.id;
                                  const isSupCompleted = sup.status === 'Completed';

                                  return (
                                    <div
                                      key={sup.id}
                                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                                        isDark 
                                          ? 'bg-[#252525]/60 border-[rgba(198,161,106,0.2)]' 
                                          : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-sm'
                                      }`}
                                    >
                                      <div className="space-y-0.5 min-w-0">
                                        <div className={`font-semibold truncate text-xs ${
                                          isDark ? 'text-[#F3EBDD]' : 'text-[#202333]'
                                        }`}>
                                          {sup.title}
                                        </div>
                                        <div className={`text-[11px] flex items-center gap-2 ${
                                          isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'
                                        }`}>
                                          <span>{sup.provider}</span>
                                          <span>•</span>
                                          <span>{sup.duration_hours}h</span>
                                          <span>•</span>
                                          <span className={isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}>{sup.resource_type}</span>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-1.5 flex-shrink-0">
                                        <a
                                          href={sup.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className={`p-1.5 rounded-lg border transition-all ${
                                            isDark
                                              ? 'bg-white/5 hover:bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/20'
                                              : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#202333] border-[#DCCBB1]'
                                          }`}
                                          title="Open Resource"
                                        >
                                          <ExternalLink className="w-3 h-3" />
                                        </a>

                                        <button
                                          disabled={isSupUpdating}
                                          onClick={() => {
                                            const newStatus = isSupCompleted ? 'Not Started' : 'Completed';
                                            handleStepStatusChange(step, newStatus, sup.id);
                                          }}
                                          className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                                            isSupCompleted
                                              ? isDark
                                                ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40'
                                                : 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30'
                                              : isDark
                                                ? 'bg-white/5 hover:bg-white/10 text-slate-800 dark:text-[#DCCDB8] border-white/10'
                                                : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#202333] border-[#DCCBB1]'
                                          }`}
                                        >
                                          {isSupUpdating ? '...' : isSupCompleted ? 'Satisfied' : 'Mark Done'}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          );
        })}

        {/* Stage 4: Practical Capstone Milestone Card */}
        {capstone_project && (
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass-card rounded-3xl p-6 md:p-8 border transition-all shadow-lg ${
              capstone_project.status === 'Completed'
                ? 'border-primary/50 shadow-[0_0_30px_rgba(184,137,82,0.25)]'
                : capstone_project.status === 'In Progress'
                  ? 'border-primary/45 shadow-[0_0_30px_rgba(184,137,82,0.2)]'
                  : 'border-border'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-[#B88952]/15">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl border flex items-center justify-center font-black text-sm font-display shadow-sm ${
                  isDark
                    ? 'bg-gradient-to-br from-[#B88952]/30 to-[#35291F] border-[#D4AF78]/40 text-[#D4AF78]'
                    : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
                }`}>
                  04
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#625B50] dark:text-[#A7A29A]">
                      Stage 4: Practical Capstone Milestone
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      capstone_project.status === 'Completed'
                        ? isDark
                          ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40'
                          : 'bg-emerald-500/10 text-emerald-800 border-emerald-500/30'
                        : capstone_project.status === 'In Progress'
                          ? isDark
                            ? 'bg-[#B88952]/30 text-[#F3EBDD] border-[#D4AF78]/50 animate-pulse'
                            : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold animate-pulse'
                          : isDark
                            ? 'bg-white/5 text-[#A7A29A] border-white/10'
                            : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1] font-semibold'
                    }`}>
                      {capstone_project.status}
                    </span>
                    <EvidenceBadge status={capstone_project.evidence_status || capstone_project.evidence?.status} />
                  </div>
                  <h4 className="text-lg font-bold font-display text-[#202333] dark:text-[#F3EBDD]">{capstone_project.title}</h4>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Capstone Proof-of-Work Submission Action */}
                <button
                  onClick={() => {
                    setSelectedEvidenceItem({ ...capstone_project, isCapstone: true, task_type: 'capstone' });
                    setIsEvidenceDrawerOpen(true);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                    capstone_project.evidence_status === 'Verified'
                      ? isDark
                        ? 'bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40 hover:bg-[#B88952]/30'
                        : 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30 hover:bg-emerald-500/25'
                      : capstone_project.evidence_status === 'Pending Review'
                        ? isDark
                          ? 'bg-[#D4AF78]/15 text-[#D4AF78] border-[#D4AF78]/40 hover:bg-[#D4AF78]/25'
                          : 'bg-amber-500/15 text-amber-800 border-amber-500/30 hover:bg-amber-500/25'
                        : capstone_project.evidence_status === 'Rejected'
                          ? isDark
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 hover:bg-rose-500/25'
                            : 'bg-rose-500/15 text-rose-800 border-rose-500/30 hover:bg-rose-500/25'
                          : isDark
                            ? 'bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] border border-[#D4AF78]/40 shadow-sm'
                            : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] hover:opacity-95 text-white border border-[#986D32] shadow-sm'
                  }`}
                  title="Submit Capstone project repository and deployment for mentor review"
                >
                  <Shield className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-white'}`} />
                  <span>
                    {capstone_project.evidence_status === 'Verified'
                      ? 'Verified Capstone'
                      : capstone_project.evidence_status === 'Pending Review'
                        ? 'Capstone Under Review'
                        : capstone_project.evidence_status === 'Rejected'
                          ? 'Revise Capstone'
                          : 'Submit Capstone Proof'}
                  </span>
                </button>

                <a
                  href={capstone_project.github_starter_url || 'https://github.com/new'}
                  target="_blank"
                  rel="noreferrer"
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                    isDark
                      ? 'bg-white/5 hover:bg-[#B88952]/20 text-[#F3EBDD] border-[#B88952]/25'
                      : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#202333] border-[#DCCBB1]'
                  }`}
                >
                  <FolderGit2 className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                  <span>GitHub Starter</span>
                  <ExternalLink className={`w-3 h-3 ${isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'}`} />
                </a>

                <button
                  disabled={updatingId === 'capstone'}
                  onClick={() => {
                    const next = capstone_project.status === 'Completed'
                      ? 'Not Started'
                      : capstone_project.status === 'In Progress'
                        ? 'Completed'
                        : 'In Progress';
                    handleCapstoneStatusChange(next);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50 ${
                    capstone_project.status === 'Completed'
                      ? isDark
                        ? 'bg-[#B88952]/20 hover:bg-[#B88952]/30 text-[#D4AF78] border border-[#B88952]/40'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-800 border border-emerald-500/30'
                      : capstone_project.status === 'In Progress'
                        ? isDark
                          ? 'bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] border border-[#D4AF78]/40 shadow-[0_4px_16px_rgba(184,137,82,0.3)]'
                          : 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:opacity-95 text-white border border-emerald-600 shadow-md'
                        : isDark 
                          ? 'bg-[#252525] hover:bg-[#303030] text-[#F5F0E8] border-[rgba(198,161,106,0.3)]' 
                          : 'bg-gradient-to-r from-[#986D32] to-[#B58B52] hover:opacity-95 text-white border border-[#986D32] shadow-sm'
                  }`}
                >
                  {updatingId === 'capstone' ? (
                    <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : capstone_project.status === 'Completed' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-current" />
                      <span>Capstone Finished</span>
                      <RotateCcw className="w-3 h-3 opacity-60 ml-1 hover:opacity-100" title="Reset" />
                    </>
                  ) : capstone_project.status === 'In Progress' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Capstone Complete</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Start Capstone</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className={`text-xs mb-4 leading-relaxed ${isDark ? 'text-[#A7A29A]' : 'text-[#625B50]'}`}>
              {capstone_project.description}
            </p>

            {/* Deliverables Checklist */}
            {capstone_project.deliverables && capstone_project.deliverables.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className={`text-[11px] font-bold uppercase tracking-wider ${
                  isDark ? 'text-[#DCCDB8]' : 'text-[#202333]'
                }`}>
                  Required Portfolio Deliverables
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {capstone_project.deliverables.map((deliv, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${
                        isDark 
                          ? 'bg-[#252525]/60 border-[rgba(198,161,106,0.2)] text-[#F5F0E8]' 
                          : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333] shadow-sm'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5 ${
                        isDark ? 'bg-[#B88952]/20 border-[#D4AF78]/40 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824] font-bold'
                      }`}>
                        {idx + 1}
                      </div>
                      <span className="leading-relaxed">{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Evidence Drawer Modal */}
      <EvidenceDrawer
        isOpen={isEvidenceDrawerOpen}
        onClose={() => setIsEvidenceDrawerOpen(false)}
        targetItem={selectedEvidenceItem}
        onSuccess={() => {
          loadLearningPath();
          if (onProgressUpdated) onProgressUpdated();
        }}
      />

      {/* Mentor Review Queue Modal */}
      <MentorReviewQueue
        isOpen={isReviewQueueOpen}
        onClose={() => setIsReviewQueueOpen(false)}
        onReviewComplete={() => {
          loadLearningPath();
          if (onProgressUpdated) onProgressUpdated();
        }}
      />
    </div>
  );
}
