import React, { useEffect, useState, useMemo, useCallback, useContext } from 'react';
import {
  Activity,
  Award,
  Clock,
  Cpu,
  Database,
  HardDrive,
  RefreshCw,
  Search,
  ArrowUpDown,
  AlertTriangle,
  CheckCircle2,
  Info,
  Gauge,
  Layers,
  Zap,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { AuthContext } from '../context/AuthContext';
import {
  getLatestOfflineBenchmark,
  getLatestPipelineBenchmark,
  getLatestPipelineBenchmarksByType,
  getPipelineBenchmarkHistory,
  getPipelineBenchmarkSummary,
  getPipelineStages,
} from '../services/api';
import {
  CareerModelChartsGrid,
  PipelineStagesChart,
} from '../components/benchmark/BenchmarkCharts';

const PIPELINE_LABELS = {
  '': 'All Pipelines',
  resume_upload: 'Resume Upload',
  student_profile_retrieval: 'Student Profile (Get)',
  student_profile_update: 'Student Profile (Update)',
  competency_profile_generation: 'Competency Scoring',
  career_prediction: 'Career Prediction',
  job_compatibility_calculation: 'Job Compatibility',
  skill_gap_calculation: 'Skill Gap',
  dashboard_aggregation: 'Dashboard',
  learning_path_generation: 'Learning Path',
  course_recommendation: 'Course Recommendations',
};

function formatDateTime(iso) {
  if (!iso) return 'N/A';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function formatMs(val, decimals = 2) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 'N/A';
  return `${Number(val).toFixed(decimals)} ms`;
}

function SkeletonCard({ isDark }) {
  return (
    <div
      className={`rounded-2xl p-5 border animate-pulse ${
        isDark
          ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.18)]'
          : 'bg-[#FFFCF6] border-[#DCCBB1]'
      }`}
    >
      <div className={`h-3 w-24 rounded mb-3 ${isDark ? 'bg-[#252525]' : 'bg-[#F0E7D9]'}`} />
      <div className={`h-7 w-28 rounded mb-2 ${isDark ? 'bg-[#252525]' : 'bg-[#F0E7D9]'}`} />
      <div className={`h-3 w-36 rounded ${isDark ? 'bg-[#252525]' : 'bg-[#F0E7D9]'}`} />
    </div>
  );
}

export default function AIBenchmark() {
  const { isDark } = useTheme();
  const { user } = useContext(AuthContext) || {};
  const activeUserId = user?.id ?? null;

  // Offline model benchmark state
  const [offlineState, setOfflineState] = useState({
    loading: true,
    error: null,
    available: false,
    status: 'loading',
    reason: null,
    report: null,
  });

  // Pipeline timing state (Phase 1 APIs)
  const [selectedPipeline, setSelectedPipeline] = useState('');
  const [pipelineState, setPipelineState] = useState({
    loading: true,
    error: null,
    latest: null,
    latestByType: null,
    history: [],
    summary: null,
    stages: [],
  });

  const [refreshing, setRefreshing] = useState(false);

  // Table & Model Details controls
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('accuracy');
  const [sortDir, setSortDir] = useState('desc');
  const [selectedModelName, setSelectedModelName] = useState(null);

  const fetchOfflineData = useCallback(async () => {
    try {
      const data = await getLatestOfflineBenchmark();
      if (data && data.available && data.report) {
        setOfflineState({
          loading: false,
          error: null,
          available: true,
          status: data.status || 'completed',
          reason: null,
          report: data.report,
        });
        setSelectedModelName((prev) =>
          prev && data.report.models.some((m) => m.model_name === prev)
            ? prev
            : data.report.models[0]?.model_name || null
        );
      } else {
        setOfflineState({
          loading: false,
          error: null,
          available: false,
          status: data?.status || 'not_run',
          reason: data?.reason || 'No offline benchmark results available.',
          report: null,
        });
      }
    } catch (err) {
      setOfflineState({
        loading: false,
        error: err?.response?.data?.detail || 'Failed to load offline benchmark report.',
        available: false,
        status: 'error',
        reason: null,
        report: null,
      });
    }
  }, []);

  const fetchPipelineData = useCallback(async (pipelineType) => {
    setPipelineState((prev) => ({ ...prev, loading: true, error: null }));
    const results = await Promise.allSettled([
      getLatestPipelineBenchmark(pipelineType),
      getLatestPipelineBenchmarksByType(),
      getPipelineBenchmarkHistory(pipelineType, 0, 15),
      getPipelineBenchmarkSummary(),
      getPipelineStages(),
    ]);

    const [latestRes, latestByTypeRes, historyRes, summaryRes, stagesRes] = results;
    const errors = results
      .filter((r) => r.status === 'rejected')
      .map((r) => r.reason?.response?.data?.detail || r.reason?.message)
      .filter(Boolean);

    setPipelineState((prev) => ({
      loading: false,
      error:
        errors.length === results.length
          ? errors[0] || 'Failed to load pipeline timing metrics.'
          : errors.length > 0
          ? `Partial pipeline telemetry error: ${errors[0]}`
          : null,
      latest: latestRes.status === 'fulfilled' ? latestRes.value || null : prev.latest,
      latestByType:
        latestByTypeRes.status === 'fulfilled'
          ? latestByTypeRes.value || null
          : prev.latestByType,
      history:
        historyRes.status === 'fulfilled' && Array.isArray(historyRes.value)
          ? historyRes.value
          : prev.history,
      summary: summaryRes.status === 'fulfilled' ? summaryRes.value || null : prev.summary,
      stages:
        stagesRes.status === 'fulfilled' && Array.isArray(stagesRes.value)
          ? stagesRes.value
          : prev.stages,
    }));
  }, []);

  useEffect(() => {
    fetchOfflineData();
  }, [fetchOfflineData]);

  // Reset user-scoped pipeline telemetry whenever the authenticated user changes
  useEffect(() => {
    setPipelineState({
      loading: true,
      error: null,
      latest: null,
      latestByType: null,
      history: [],
      summary: null,
      stages: [],
    });
    fetchPipelineData(selectedPipeline);
  }, [fetchPipelineData, selectedPipeline, activeUserId]);

  const handleRefreshAll = async () => {
    setRefreshing(true);
    await Promise.all([fetchOfflineData(), fetchPipelineData(selectedPipeline)]);
    setRefreshing(false);
  };

  // Surface styles matching Dark & Light theme specs
  const cardCls = isDark
    ? 'bg-[#1D1D1D] border border-[rgba(198,161,106,0.18)] text-[#F5F0E8]'
    : 'bg-[#FFFCF6] border border-[#DCCBB1] text-[#202333] shadow-sm';

  const secondaryCls = isDark
    ? 'bg-[#252525] border border-[rgba(198,161,106,0.18)]'
    : 'bg-[#F0E7D9] border border-[#DCCBB1]';

  const mutedTextCls = isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]';
  const accentTextCls = isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]';

  const models = useMemo(
    () => offlineState.report?.models || [],
    [offlineState.report]
  );

  // Derived KPI & best values from actual metrics
  const metricsSummary = useMemo(() => {
    if (!models.length) return null;
    const bestAcc = models.reduce((a, b) =>
      b.holdout_metrics.accuracy > a.holdout_metrics.accuracy ? b : a
    );
    const bestF1 = models.reduce((a, b) =>
      b.holdout_metrics.macro_f1 > a.holdout_metrics.macro_f1 ? b : a
    );
    const fastestSingle = models.reduce((a, b) =>
      b.timing.single_predict.mean_ms < a.timing.single_predict.mean_ms ? b : a
    );
    const fastestBatch = models.reduce((a, b) =>
      b.timing.batch_predict_ms < a.timing.batch_predict_ms ? b : a
    );
    const smallestModel = models.reduce((a, b) =>
      b.resources.model_size_bytes < a.resources.model_size_bytes ? b : a
    );
    const bestTrain = models.reduce((a, b) =>
      b.timing.training_time_ms < a.timing.training_time_ms ? b : a
    );

    // Deterministic balanced score (50% Macro F1 rank + 50% speed rank)
    const maxF1 = Math.max(...models.map((m) => m.holdout_metrics.macro_f1));
    const minLat = Math.min(...models.map((m) => m.timing.single_predict.mean_ms));
    const balanced = models.reduce((best, cur) => {
      const curScore =
        (cur.holdout_metrics.macro_f1 / maxF1) * 0.6 +
        (minLat / cur.timing.single_predict.mean_ms) * 0.4;
      const bestScore =
        (best.holdout_metrics.macro_f1 / maxF1) * 0.6 +
        (minLat / best.timing.single_predict.mean_ms) * 0.4;
      return curScore > bestScore ? cur : best;
    });

    return {
      bestAcc,
      bestF1,
      fastestSingle,
      fastestBatch,
      smallestModel,
      bestTrain,
      balanced,
    };
  }, [models]);

  const filteredAndSortedModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? models.filter((m) => m.model_name.toLowerCase().includes(q))
      : [...models];

    const getSortVal = (m) => {
      switch (sortBy) {
        case 'accuracy':
          return m.holdout_metrics.accuracy;
        case 'macro_f1':
          return m.holdout_metrics.macro_f1;
        case 'train_time':
          return m.timing.training_time_ms;
        case 'inference_time':
          return m.timing.single_predict.mean_ms;
        case 'model_size':
          return m.resources.model_size_bytes;
        case 'model_name':
          return m.model_name;
        default:
          return m.holdout_metrics.accuracy;
      }
    };

    filtered.sort((a, b) => {
      const va = getSortVal(a);
      const vb = getSortVal(b);
      if (typeof va === 'string') {
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return sortDir === 'asc' ? va - vb : vb - va;
    });
    return filtered;
  }, [models, searchQuery, sortBy, sortDir]);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(
        column === 'train_time' || column === 'inference_time' || column === 'model_size'
          ? 'asc'
          : 'desc'
      );
    }
  };

  const selectedModel = useMemo(
    () => models.find((m) => m.model_name === selectedModelName) || models[0] || null,
    [models, selectedModelName]
  );

  // Available pipeline options derived strictly from backend summary + stages
  const pipelineOptions = useMemo(() => {
    const keys = new Set();
    if (pipelineState.summary?.pipelines) {
      Object.keys(pipelineState.summary.pipelines).forEach((k) => keys.add(k));
    }
    pipelineState.stages.forEach((s) => {
      if (s.pipeline_type) keys.add(s.pipeline_type);
    });
    return ['', ...Array.from(keys).sort()];
  }, [pipelineState.summary, pipelineState.stages]);

  const latestPipelineSlowestStage = useMemo(() => {
    const st = pipelineState.latest?.stages || [];
    if (!st.length) return null;
    return st.reduce((a, b) => (b.duration_ms > a.duration_ms ? b : a));
  }, [pipelineState.latest]);

  const selectedPipelineAvgMs = useMemo(() => {
    if (!pipelineState.summary) return null;
    if (!selectedPipeline) return pipelineState.summary.avg_duration_ms;
    return pipelineState.summary.pipelines?.[selectedPipeline]?.avg_duration_ms ?? null;
  }, [pipelineState.summary, selectedPipeline]);

  const dsVal = offlineState.report?.dataset_validation;

  return (
    <div className="space-y-7 pb-10">
      {/* TOP SECTION: Title, Metadata & Refresh */}
      <div className={`rounded-2xl p-6 ${cardCls}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${secondaryCls} ${accentTextCls}`}
              >
                <Gauge className="w-3.5 h-3.5" />
                Model &amp; Pipeline Telemetry
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  offlineState.available
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30'
                }`}
              >
                {offlineState.available ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                Status: {offlineState.loading ? 'Loading...' : offlineState.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
              AI Benchmark Dashboard
            </h1>
            <p className={`text-sm mt-1 ${mutedTextCls}`}>
              Measure, compare and monitor the performance of SkillNova AI models and processing pipelines.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className={`px-3.5 py-2 rounded-xl text-xs ${secondaryCls}`}>
              <span className={`block text-[10px] uppercase font-semibold ${mutedTextCls}`}>
                Last Offline Model Benchmark (Global)
              </span>
              <span className="font-mono font-semibold">
                {formatDateTime(offlineState.report?.timestamp_utc)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={refreshing}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-60 ${
                isDark
                  ? 'bg-[#C6A16A] text-[#111111] hover:bg-[#D4AF78]'
                  : 'bg-[#7E5824] text-[#FFFCF6] hover:bg-[#76501F]'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh Results'}
            </button>
          </div>
        </div>

        {/* Dataset & Synthetic Evaluation Notice */}
        <div
          className={`mt-5 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${secondaryCls}`}
        >
          <div className="flex items-start sm:items-center gap-2.5">
            <Info className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${accentTextCls}`} />
            <span>
              <strong>Dataset:</strong>{' '}
              {dsVal
                ? `${dsVal.dataset_name || 'synthetic_dataset.csv'} (${dsVal.record_count?.toLocaleString()} records, ${dsVal.num_classes} career classes, ${offlineState.report?.features?.length || 11} features)`
                : 'Awaiting offline benchmark report'}
              {' — '}
              <span className={accentTextCls}>
                Career model quality metrics are evaluated on a synthetic dataset (not real-world student outcomes).
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* OFFLINE BENCHMARK ERROR / EMPTY STATE */}
      {offlineState.error && (
        <div className="rounded-2xl p-5 border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 flex items-center gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{offlineState.error}</span>
        </div>
      )}

      {!offlineState.loading && !offlineState.error && !offlineState.available && (
        <div className={`rounded-2xl p-6 text-center ${cardCls}`}>
          <AlertTriangle className={`w-8 h-8 mx-auto mb-2 ${accentTextCls}`} />
          <h3 className="text-base font-bold">Offline Benchmark Results Unavailable</h3>
          <p className={`text-sm mt-1 ${mutedTextCls}`}>
            {offlineState.reason || 'Run the offline benchmark CLI to generate career model metrics.'}
          </p>
        </div>
      )}

      {/* SECTION A — KEY PERFORMANCE INDICATORS */}
      <div>
        <h2 className="text-base font-bold font-display mb-3">
          Key Performance Indicators
        </h2>
        {offlineState.loading && pipelineState.loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} isDark={isDark} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className={`rounded-2xl p-4 ${cardCls}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Best Accuracy
                </span>
                <Award className={`w-4 h-4 ${accentTextCls}`} />
              </div>
              <p className="text-xl font-bold font-mono">
                {metricsSummary
                  ? `${(metricsSummary.bestAcc.holdout_metrics.accuracy * 100).toFixed(2)}%`
                  : 'N/A'}
              </p>
              <p className={`text-xs mt-1 truncate ${mutedTextCls}`}>
                {metricsSummary ? metricsSummary.bestAcc.model_name : 'No data'}
              </p>
            </div>

            <div className={`rounded-2xl p-4 ${cardCls}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Best Macro F1
                </span>
                <CheckCircle2 className={`w-4 h-4 ${accentTextCls}`} />
              </div>
              <p className="text-xl font-bold font-mono">
                {metricsSummary
                  ? `${(metricsSummary.bestF1.holdout_metrics.macro_f1 * 100).toFixed(2)}%`
                  : 'N/A'}
              </p>
              <p className={`text-xs mt-1 truncate ${mutedTextCls}`}>
                {metricsSummary ? metricsSummary.bestF1.model_name : 'No data'}
              </p>
            </div>

            <div className={`rounded-2xl p-4 ${cardCls}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Fastest Single Pred
                </span>
                <Zap className={`w-4 h-4 ${accentTextCls}`} />
              </div>
              <p className="text-xl font-bold font-mono">
                {metricsSummary
                  ? formatMs(metricsSummary.fastestSingle.timing.single_predict.mean_ms, 3)
                  : 'N/A'}
              </p>
              <p className={`text-xs mt-1 truncate ${mutedTextCls}`}>
                {metricsSummary ? metricsSummary.fastestSingle.model_name : 'No data'}
              </p>
            </div>

            <div className={`rounded-2xl p-4 ${cardCls}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Fastest Batch Pred
                </span>
                <Cpu className={`w-4 h-4 ${accentTextCls}`} />
              </div>
              <p className="text-xl font-bold font-mono">
                {metricsSummary
                  ? formatMs(metricsSummary.fastestBatch.timing.batch_predict_ms, 2)
                  : 'N/A'}
              </p>
              <p className={`text-xs mt-1 truncate ${mutedTextCls}`}>
                {metricsSummary ? metricsSummary.fastestBatch.model_name : 'No data'}
              </p>
            </div>

            <div className={`rounded-2xl p-4 ${cardCls}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Smallest Model
                </span>
                <HardDrive className={`w-4 h-4 ${accentTextCls}`} />
              </div>
              <p className="text-xl font-bold font-mono">
                {metricsSummary
                  ? `${metricsSummary.smallestModel.resources.model_size_mb.toFixed(4)} MB`
                  : 'N/A'}
              </p>
              <p className={`text-xs mt-1 truncate ${mutedTextCls}`}>
                {metricsSummary ? metricsSummary.smallestModel.model_name : 'No data'}
              </p>
            </div>

            <div className={`rounded-2xl p-4 ${cardCls}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Latest Overall Pipeline
                </span>
                <Activity className={`w-4 h-4 ${accentTextCls}`} />
              </div>
              <p className="text-xl font-bold font-mono">
                {pipelineState.latestByType?.overall
                  ? formatMs(pipelineState.latestByType.overall.total_duration_ms, 2)
                  : 'N/A'}
              </p>
              <p className={`text-xs mt-1 truncate ${mutedTextCls}`}>
                {pipelineState.latestByType?.overall
                  ? PIPELINE_LABELS[pipelineState.latestByType.overall.pipeline_type] ||
                    pipelineState.latestByType.overall.pipeline_type
                  : 'No successful runs'}
              </p>
            </div>
          </div>
        )}

        {/* Dedicated Latest Successful Pipeline Indicators (4 independent cards) */}
        {!pipelineState.loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
            {[
              {
                title: 'Latest Overall Pipeline',
                run: pipelineState.latestByType?.overall || null,
                fallbackName: 'All Pipelines',
              },
              {
                title: 'Latest Resume Analysis',
                run: pipelineState.latestByType?.resume_upload || null,
                fallbackName: 'Resume Upload',
              },
              {
                title: 'Latest Career Prediction',
                run: pipelineState.latestByType?.career_prediction || null,
                fallbackName: 'Career Prediction',
              },
              {
                title: 'Latest Learning Path',
                run: pipelineState.latestByType?.learning_path_generation || null,
                fallbackName: 'Learning Path',
              },
            ].map((item) => {
              const r = item.run;
              const pName = r
                ? PIPELINE_LABELS[r.pipeline_type] || r.pipeline_type
                : item.fallbackName;
              return (
                <div key={item.title} className={`rounded-2xl p-4 ${cardCls}`}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${mutedTextCls}`}>
                      {item.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        r
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : isDark
                          ? 'bg-[#252525] text-[#8C8478]'
                          : 'bg-[#F0E7D9] text-[#827A6D]'
                      }`}
                    >
                      {r ? r.status : 'N/A'}
                    </span>
                  </div>
                  <p className="text-xl font-bold font-mono">
                    {r ? formatMs(r.total_duration_ms, 2) : 'N/A'}
                  </p>
                  <p className={`text-xs font-semibold mt-1 truncate ${accentTextCls}`}>
                    {pName}
                  </p>
                  <p className={`text-[11px] mt-1 font-mono truncate ${mutedTextCls}`}>
                    {r ? formatDateTime(r.created_at) : 'Not executed yet'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION B — CAREER PREDICTION MODEL COMPARISON TABLE */}
      {offlineState.available && (
        <div className={`rounded-2xl p-6 ${cardCls}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display">
                Career Prediction Model Comparison
              </h2>
              <p className={`text-xs mt-0.5 ${mutedTextCls}`}>
                Click any row to inspect detailed holdout, cross-validation, memory, and per-class metrics.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${mutedTextCls}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter algorithms..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border outline-none ${
                  isDark
                    ? 'bg-[#252525] border-[rgba(198,161,106,0.25)] text-[#F5F0E8] placeholder-[#8C8478]'
                    : 'bg-[#FFFFFF] border-[#DCCBB1] text-[#202333] placeholder-[#827A6D]'
                }`}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className={`border-b ${
                    isDark ? 'border-[rgba(198,161,106,0.2)]' : 'border-[#DCCBB1]'
                  }`}
                >
                  {[
                    { key: 'model_name', label: 'Model' },
                    { key: 'accuracy', label: 'Accuracy (%)' },
                    { key: 'macro_f1', label: 'Macro F1 (%)' },
                    { key: 'train_time', label: 'Training Time' },
                    { key: 'inference_time', label: 'Inference Time (Mean)' },
                    { key: 'model_size', label: 'Model Size (MB)' },
                  ].map((col) => (
                    <th key={col.key} className="py-3 px-3 font-bold uppercase tracking-wider">
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                      >
                        {col.label}
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedModels.map((m) => {
                  const isSelected = selectedModel?.model_name === m.model_name;
                  const isBestAcc =
                    m.holdout_metrics.accuracy === metricsSummary?.bestAcc.holdout_metrics.accuracy;
                  const isBestF1 =
                    m.holdout_metrics.macro_f1 === metricsSummary?.bestF1.holdout_metrics.macro_f1;
                  const isBestTrain =
                    m.timing.training_time_ms === metricsSummary?.bestTrain.timing.training_time_ms;
                  const isBestInf =
                    m.timing.single_predict.mean_ms ===
                    metricsSummary?.fastestSingle.timing.single_predict.mean_ms;
                  const isBestSize =
                    m.resources.model_size_bytes ===
                    metricsSummary?.smallestModel.resources.model_size_bytes;

                  return (
                    <tr
                      key={m.model_name}
                      onClick={() => setSelectedModelName(m.model_name)}
                      className={`border-b cursor-pointer transition-colors ${
                        isDark ? 'border-[rgba(198,161,106,0.1)]' : 'border-[#DCCBB1]/60'
                      } ${
                        isSelected
                          ? isDark
                            ? 'bg-[#C6A16A]/15'
                            : 'bg-[#986D32]/10'
                          : isDark
                          ? 'hover:bg-[#252525]'
                          : 'hover:bg-[#F0E7D9]/70'
                      }`}
                    >
                      <td className="py-3 px-3 font-bold">{m.model_name}</td>
                      <td className={`py-3 px-3 font-mono ${isBestAcc ? `${accentTextCls} font-bold` : ''}`}>
                        {(m.holdout_metrics.accuracy * 100).toFixed(2)}%
                      </td>
                      <td className={`py-3 px-3 font-mono ${isBestF1 ? `${accentTextCls} font-bold` : ''}`}>
                        {(m.holdout_metrics.macro_f1 * 100).toFixed(2)}%
                      </td>
                      <td className={`py-3 px-3 font-mono ${isBestTrain ? `${accentTextCls} font-bold` : ''}`}>
                        {(m.timing.training_time_ms / 1000).toFixed(3)} s
                      </td>
                      <td className={`py-3 px-3 font-mono ${isBestInf ? `${accentTextCls} font-bold` : ''}`}>
                        {m.timing.single_predict.mean_ms.toFixed(4)} ms
                      </td>
                      <td className={`py-3 px-3 font-mono ${isBestSize ? `${accentTextCls} font-bold` : ''}`}>
                        {m.resources.model_size_mb.toFixed(4)} MB
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION C — VISUAL ANALYTICS */}
      {offlineState.available && models.length > 0 && (
        <div>
          <h2 className="text-lg font-bold font-display mb-3">
            Visual Analytics
          </h2>
          <CareerModelChartsGrid models={models} />
        </div>
      )}

      {/* SECTION D — MODEL PERFORMANCE DETAILS */}
      {offlineState.available && selectedModel && (
        <div className={`rounded-2xl p-6 ${cardCls}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold font-display">
                Model Performance Details: {selectedModel.model_name}
              </h2>
              <p className={`text-xs mt-0.5 ${mutedTextCls}`}>
                Holdout metrics (2,000 test samples) are shown separately from 5-fold cross-validation metrics.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {models.map((m) => (
                <button
                  key={m.model_name}
                  type="button"
                  onClick={() => setSelectedModelName(m.model_name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedModel.model_name === m.model_name
                      ? isDark
                        ? 'bg-[#C6A16A] text-[#111111]'
                        : 'bg-[#7E5824] text-[#FFFCF6]'
                      : `${secondaryCls} ${mutedTextCls}`
                  }`}
                >
                  {m.model_name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            {/* Holdout Quality */}
            <div className={`rounded-xl p-4 ${secondaryCls}`}>
              <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${accentTextCls}`}>
                Holdout Quality (80/20 Split)
              </h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Accuracy</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.holdout_metrics.accuracy * 100).toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Macro Precision</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.holdout_metrics.macro_precision * 100).toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Macro Recall</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.holdout_metrics.macro_recall * 100).toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Macro F1</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.holdout_metrics.macro_f1 * 100).toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Weighted F1</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.holdout_metrics.weighted_f1 * 100).toFixed(2)}%
                  </dd>
                </div>
              </dl>
            </div>

            {/* Cross-Validation & Timing */}
            <div className={`rounded-xl p-4 ${secondaryCls}`}>
              <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${accentTextCls}`}>
                5-Fold Cross-Validation &amp; Latency
              </h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>CV Accuracy (Mean ± Std)</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.cv_metrics.cv_mean_accuracy * 100).toFixed(2)}% ±{' '}
                    {(selectedModel.cv_metrics.cv_std_accuracy * 100).toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>CV Macro F1 (Mean ± Std)</dt>
                  <dd className="font-mono font-bold">
                    {(selectedModel.cv_metrics.cv_mean_macro_f1 * 100).toFixed(2)}% ±{' '}
                    {(selectedModel.cv_metrics.cv_std_macro_f1 * 100).toFixed(2)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Training / Model Load</dt>
                  <dd className="font-mono font-bold">
                    {formatMs(selectedModel.timing.training_time_ms, 2)} /{' '}
                    {formatMs(selectedModel.timing.model_load_time_ms, 2)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Single Pred (Mean / p50 / p95)</dt>
                  <dd className="font-mono font-bold">
                    {selectedModel.timing.single_predict.mean_ms.toFixed(3)} /{' '}
                    {selectedModel.timing.single_predict.median_ms.toFixed(3)} /{' '}
                    {selectedModel.timing.single_predict.p95_ms.toFixed(3)} ms
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Batch Predict (2,000 rows)</dt>
                  <dd className="font-mono font-bold">
                    {formatMs(selectedModel.timing.batch_predict_ms, 2)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Resources & Memory */}
            <div className={`rounded-xl p-4 ${secondaryCls}`}>
              <h3 className={`text-xs font-bold uppercase tracking-wider mb-3 ${accentTextCls}`}>
                Model Footprint &amp; Process RSS
              </h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Serialized Size</dt>
                  <dd className="font-mono font-bold">
                    {selectedModel.resources.model_size_mb.toFixed(4)} MB (
                    {selectedModel.resources.model_size_bytes.toLocaleString()} B)
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Process RSS Before Train</dt>
                  <dd className="font-mono font-bold">
                    {selectedModel.resources.process_rss_before_mb.toFixed(2)} MB
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Process RSS After Train</dt>
                  <dd className="font-mono font-bold">
                    {selectedModel.resources.process_rss_after_train_mb.toFixed(2)} MB
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className={mutedTextCls}>Train RSS Delta</dt>
                  <dd className="font-mono font-bold">
                    {selectedModel.resources.process_rss_delta_train_mb >= 0 ? '+' : ''}
                    {selectedModel.resources.process_rss_delta_train_mb.toFixed(2)} MB
                  </dd>
                </div>
              </dl>
              <p className={`text-[11px] mt-2.5 leading-snug ${mutedTextCls}`}>
                {selectedModel.resources.memory_note}
              </p>
            </div>
          </div>

          {/* Per-Class Performance Table */}
          {selectedModel.holdout_metrics.per_class && (
            <div>
              <h3 className="text-sm font-bold mb-2.5">Per-Class Holdout Performance (14 Roles)</h3>
              <div className="overflow-x-auto max-h-64 overflow-y-auto rounded-xl border border-inherit">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className={`sticky top-0 ${isDark ? 'bg-[#252525]' : 'bg-[#F0E7D9]'}`}>
                    <tr>
                      <th className="py-2.5 px-3 font-bold">Role</th>
                      <th className="py-2.5 px-3 font-bold">Precision</th>
                      <th className="py-2.5 px-3 font-bold">Recall</th>
                      <th className="py-2.5 px-3 font-bold">F1-Score</th>
                      <th className="py-2.5 px-3 font-bold">Support</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(selectedModel.holdout_metrics.per_class).map(
                      ([role, stats]) => (
                        <tr
                          key={role}
                          className={`border-t ${
                            isDark ? 'border-[rgba(198,161,106,0.12)]' : 'border-[#DCCBB1]/60'
                          }`}
                        >
                          <td className="py-2 px-3 font-semibold">{role}</td>
                          <td className="py-2 px-3 font-mono">{(stats.precision * 100).toFixed(1)}%</td>
                          <td className="py-2 px-3 font-mono">{(stats.recall * 100).toFixed(1)}%</td>
                          <td className="py-2 px-3 font-mono font-bold">
                            {(stats.f1_score * 100).toFixed(1)}%
                          </td>
                          <td className="py-2 px-3 font-mono">{stats.support}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION E — AI PIPELINE PERFORMANCE (PHASE 1 APIs) */}
      <div className={`rounded-2xl p-6 ${cardCls}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-bold font-display">
              AI Pipeline Processing Performance
            </h2>
            <p className={`text-xs mt-0.5 ${mutedTextCls}`}>
              Real stage-wise execution times recorded via Phase 1 telemetry (`time.perf_counter()`).
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              value={selectedPipeline}
              onChange={(e) => setSelectedPipeline(e.target.value)}
              aria-label="Select AI pipeline"
              className={`px-3 py-2 rounded-xl text-xs font-semibold border outline-none ${
                isDark
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.25)] text-[#F5F0E8]'
                  : 'bg-[#FFFFFF] border-[#DCCBB1] text-[#202333]'
              }`}
            >
              {pipelineOptions.map((opt) => (
                <option key={opt || 'all'} value={opt}>
                  {PIPELINE_LABELS[opt] || opt}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => fetchPipelineData(selectedPipeline)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${secondaryCls}`}
              title="Refresh pipeline timings"
            >
              <RefreshCw className={`w-4 h-4 ${pipelineState.loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {pipelineState.error ? (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{pipelineState.error}</span>
          </div>
        ) : pipelineState.loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} isDark={isDark} />
            ))}
          </div>
        ) : !pipelineState.latest && pipelineState.history.length === 0 ? (
          <div className={`rounded-xl p-8 text-center ${secondaryCls}`}>
            <Clock className={`w-8 h-8 mx-auto mb-2 ${accentTextCls}`} />
            <h3 className="text-sm font-bold">No Pipeline Timing History Recorded Yet</h3>
            <p className={`text-xs mt-1 ${mutedTextCls}`}>
              Execute a student workflow (resume upload, competency scoring, career prediction, or job matching) to record real pipeline timings.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pipeline Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`rounded-xl p-4 ${secondaryCls}`}>
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Latest Execution Total
                </span>
                <p className="text-lg font-bold font-mono mt-1">
                  {pipelineState.latest ? formatMs(pipelineState.latest.total_duration_ms, 2) : 'N/A'}
                </p>
                <p className={`text-xs mt-0.5 truncate ${mutedTextCls}`}>
                  {pipelineState.latest
                    ? PIPELINE_LABELS[pipelineState.latest.pipeline_type] ||
                      pipelineState.latest.pipeline_type
                    : 'N/A'}
                </p>
              </div>

              <div className={`rounded-xl p-4 ${secondaryCls}`}>
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Slowest Stage (Latest)
                </span>
                <p className="text-lg font-bold font-mono mt-1">
                  {latestPipelineSlowestStage
                    ? formatMs(latestPipelineSlowestStage.duration_ms, 2)
                    : 'N/A'}
                </p>
                <p className={`text-xs mt-0.5 truncate ${mutedTextCls}`}>
                  {latestPipelineSlowestStage ? latestPipelineSlowestStage.stage_name : 'N/A'}
                </p>
              </div>

              <div className={`rounded-xl p-4 ${secondaryCls}`}>
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Average Processing Time
                </span>
                <p className="text-lg font-bold font-mono mt-1">
                  {selectedPipelineAvgMs !== null ? formatMs(selectedPipelineAvgMs, 2) : 'N/A'}
                </p>
                <p className={`text-xs mt-0.5 ${mutedTextCls}`}>
                  {pipelineState.summary
                    ? `${pipelineState.summary.total_runs} total recorded runs`
                    : 'N/A'}
                </p>
              </div>

              <div className={`rounded-xl p-4 ${secondaryCls}`}>
                <span className={`text-[11px] font-semibold uppercase ${mutedTextCls}`}>
                  Global Slowest Stage
                </span>
                <p className="text-lg font-bold font-mono mt-1">
                  {pipelineState.summary?.slowest_stage
                    ? formatMs(pipelineState.summary.slowest_stage.avg_duration_ms, 2)
                    : 'N/A'}
                </p>
                <p className={`text-xs mt-0.5 truncate ${mutedTextCls}`}>
                  {pipelineState.summary?.slowest_stage?.stage_name || 'N/A'}
                </p>
              </div>
            </div>

            {/* Stage-Wise Horizontal Bar Chart */}
            {pipelineState.latest?.stages?.length > 0 && (
              <div className={`rounded-xl p-4 ${secondaryCls}`}>
                <div className="flex items-center gap-2 mb-3">
                  <Layers className={`w-4 h-4 ${accentTextCls}`} />
                  <h3 className="text-sm font-bold">
                    Stage-Wise Duration Breakdown (Latest Run)
                  </h3>
                </div>
                <PipelineStagesChart stages={pipelineState.latest.stages} />
              </div>
            )}

            {/* Execution History Table */}
            {pipelineState.history.length > 0 && (
              <div>
                <h3 className="text-sm font-bold mb-2.5">Recent Pipeline Executions</h3>
                <div className="overflow-x-auto rounded-xl border border-inherit">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className={isDark ? 'bg-[#252525]' : 'bg-[#F0E7D9]'}>
                      <tr>
                        <th className="py-2.5 px-3 font-bold">Pipeline</th>
                        <th className="py-2.5 px-3 font-bold">Status</th>
                        <th className="py-2.5 px-3 font-bold">Total Duration</th>
                        <th className="py-2.5 px-3 font-bold">Stages</th>
                        <th className="py-2.5 px-3 font-bold">Recorded At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pipelineState.history.map((run) => (
                        <tr
                          key={run.id}
                          className={`border-t ${
                            isDark ? 'border-[rgba(198,161,106,0.12)]' : 'border-[#DCCBB1]/60'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-semibold">
                            {PIPELINE_LABELS[run.pipeline_type] || run.pipeline_type}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                run.status === 'success'
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-red-500/15 text-red-600 dark:text-red-400'
                              }`}
                            >
                              {run.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold">
                            {formatMs(run.total_duration_ms, 2)}
                          </td>
                          <td className="py-2.5 px-3 font-mono">{run.stages?.length ?? 0}</td>
                          <td className={`py-2.5 px-3 ${mutedTextCls}`}>
                            {formatDateTime(run.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION F — DETERMINISTIC INSIGHTS AND FINDINGS */}
      {offlineState.available && metricsSummary && (
        <div className={`rounded-2xl p-6 ${cardCls}`}>
          <div className="flex items-center gap-2 mb-4">
            <Database className={`w-5 h-5 ${accentTextCls}`} />
            <h2 className="text-lg font-bold font-display">
              Insights &amp; Findings (Computed from Measured Data)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className={`rounded-xl p-4 ${secondaryCls}`}>
              <p className={`font-bold uppercase tracking-wider mb-1 ${accentTextCls}`}>
                Highest Quality (Synthetic)
              </p>
              <p className="leading-relaxed">
                <strong>{metricsSummary.bestAcc.model_name}</strong> achieved the highest holdout accuracy (
                <strong>{(metricsSummary.bestAcc.holdout_metrics.accuracy * 100).toFixed(2)}%</strong>) and Macro F1 (
                <strong>{(metricsSummary.bestF1.holdout_metrics.macro_f1 * 100).toFixed(2)}%</strong>).
              </p>
            </div>
            <div className={`rounded-xl p-4 ${secondaryCls}`}>
              <p className={`font-bold uppercase tracking-wider mb-1 ${accentTextCls}`}>
                Fastest Inference
              </p>
              <p className="leading-relaxed">
                <strong>{metricsSummary.fastestSingle.model_name}</strong> leads single-sample latency at{' '}
                <strong>{metricsSummary.fastestSingle.timing.single_predict.mean_ms.toFixed(3)} ms</strong> mean, while{' '}
                <strong>{metricsSummary.fastestBatch.model_name}</strong> leads 2,000-row batch inference at{' '}
                <strong>{metricsSummary.fastestBatch.timing.batch_predict_ms.toFixed(2)} ms</strong>.
              </p>
            </div>
            <div className={`rounded-xl p-4 ${secondaryCls}`}>
              <p className={`font-bold uppercase tracking-wider mb-1 ${accentTextCls}`}>
                Footprint &amp; Quality-Speed Balance
              </p>
              <p className="leading-relaxed">
                <strong>{metricsSummary.smallestModel.model_name}</strong> has the smallest serialized artifact (
                <strong>{metricsSummary.smallestModel.resources.model_size_mb.toFixed(4)} MB</strong>), while{' '}
                <strong>{metricsSummary.balanced.model_name}</strong> offers the strongest weighted balance of Macro F1 and single-sample speed.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
