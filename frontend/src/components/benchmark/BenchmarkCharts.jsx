import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const SHORT_MODEL_NAMES = {
  'Tuned XGBoost': 'Tuned XGB',
  'Default XGBoost': 'Default XGB',
  'Random Forest': 'Random Forest',
  SVM: 'SVM (RBF)',
  'MLP Neural Network': 'MLP NN',
  'Logistic Regression': 'Logistic Reg',
};

function CustomTooltip({ active, payload, label, unit, isDark }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  const fullName = item?.payload?.fullName || label;
  return (
    <div
      className={`px-3.5 py-2.5 rounded-xl border text-xs shadow-lg ${
        isDark
          ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.35)] text-[#F5F0E8]'
          : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333]'
      }`}
    >
      <p className="font-bold mb-1">{fullName}</p>
      <p className={isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}>
        <span className="font-semibold">{item.name}: </span>
        <span className="font-mono font-bold">
          {typeof item.value === 'number' ? item.value.toFixed(item.value < 10 ? 3 : 2) : item.value} {unit}
        </span>
      </p>
    </div>
  );
}

function MetricBarChart({
  title,
  subtitle,
  data,
  dataKey,
  seriesName,
  unit,
  barColor,
  highlightColor,
  highlightBest = 'max',
  domain,
  isDark,
}) {
  const bestValue =
    data.length > 0
      ? highlightBest === 'min'
        ? Math.min(...data.map((d) => d[dataKey]))
        : Math.max(...data.map((d) => d[dataKey]))
      : null;

  const axisColor = isDark ? '#B5ADA1' : '#625B50';
  const gridColor = isDark ? 'rgba(198, 161, 106, 0.12)' : 'rgba(126, 88, 36, 0.12)';

  return (
    <div
      className={`rounded-2xl p-5 border transition-colors ${
        isDark
          ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.18)] text-[#F5F0E8]'
          : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333] shadow-sm'
      }`}
    >
      <div className="mb-4">
        <h4 className="text-sm font-bold tracking-tight">{title}</h4>
        <p className={`text-xs mt-0.5 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
          {subtitle}
        </p>
      </div>
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="shortName"
              tick={{ fill: axisColor, fontSize: 11 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={46}
            />
            <YAxis
              tick={{ fill: axisColor, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={domain || [0, 'auto']}
              width={48}
            />
            <Tooltip
              cursor={{ fill: isDark ? 'rgba(198,161,106,0.08)' : 'rgba(126,88,36,0.06)' }}
              content={<CustomTooltip unit={unit} isDark={isDark} />}
            />
            <Bar dataKey={dataKey} name={seriesName} radius={[6, 6, 0, 0]} maxBarSize={42}>
              {data.map((entry, idx) => {
                const isBest = bestValue !== null && entry[dataKey] === bestValue;
                return (
                  <Cell
                    key={`cell-${idx}`}
                    fill={isBest ? highlightColor : barColor}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function CareerModelChartsGrid({ models }) {
  const { isDark } = useTheme();

  const chartData = models.map((m) => ({
    fullName: m.model_name,
    shortName: SHORT_MODEL_NAMES[m.model_name] || m.model_name,
    accuracy: Number((m.holdout_metrics.accuracy * 100).toFixed(2)),
    macroF1: Number((m.holdout_metrics.macro_f1 * 100).toFixed(2)),
    singleLatency: Number(m.timing.single_predict.mean_ms.toFixed(4)),
    trainTimeSec: Number((m.timing.training_time_ms / 1000).toFixed(3)),
    modelSizeMb: Number(m.resources.model_size_mb.toFixed(4)),
    batchLatency: Number(m.timing.batch_predict_ms.toFixed(2)),
  }));

  const primaryBar = isDark ? '#8C7355' : '#B58B52';
  const bestBar = isDark ? '#D4AF78' : '#7E5824';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <MetricBarChart
        title="1. Model Accuracy Comparison"
        subtitle="Holdout accuracy (%) — higher is better"
        data={chartData}
        dataKey="accuracy"
        seriesName="Accuracy"
        unit="%"
        barColor={primaryBar}
        highlightColor={bestBar}
        highlightBest="max"
        domain={[80, 100]}
        isDark={isDark}
      />
      <MetricBarChart
        title="2. Macro F1 Comparison"
        subtitle="Holdout Macro F1 (%) — higher is better"
        data={chartData}
        dataKey="macroF1"
        seriesName="Macro F1"
        unit="%"
        barColor={primaryBar}
        highlightColor={bestBar}
        highlightBest="max"
        domain={[80, 100]}
        isDark={isDark}
      />
      <MetricBarChart
        title="3. Single-Sample Inference Latency"
        subtitle="Mean single-row predict (ms) — lower is better"
        data={chartData}
        dataKey="singleLatency"
        seriesName="Single Predict"
        unit="ms"
        barColor={primaryBar}
        highlightColor={bestBar}
        highlightBest="min"
        isDark={isDark}
      />
      <MetricBarChart
        title="4. Training Time Comparison"
        subtitle="Holdout fit duration (seconds) — lower is better"
        data={chartData}
        dataKey="trainTimeSec"
        seriesName="Training Time"
        unit="s"
        barColor={primaryBar}
        highlightColor={bestBar}
        highlightBest="min"
        isDark={isDark}
      />
      <MetricBarChart
        title="5. Model Size Comparison"
        subtitle="Serialized joblib size (MB) — smaller is better"
        data={chartData}
        dataKey="modelSizeMb"
        seriesName="Model Size"
        unit="MB"
        barColor={primaryBar}
        highlightColor={bestBar}
        highlightBest="min"
        isDark={isDark}
      />
      <MetricBarChart
        title="6. Batch Prediction Time"
        subtitle="2,000-row holdout predict (ms) — lower is better"
        data={chartData}
        dataKey="batchLatency"
        seriesName="Batch Predict"
        unit="ms"
        barColor={primaryBar}
        highlightColor={bestBar}
        highlightBest="min"
        isDark={isDark}
      />
    </div>
  );
}

export function PipelineStagesChart({ stages }) {
  const { isDark } = useTheme();

  if (!stages || stages.length === 0) return null;

  const data = stages.map((s) => ({
    fullName: s.stage_name,
    shortName:
      s.stage_name.length > 26 ? `${s.stage_name.slice(0, 24)}…` : s.stage_name,
    durationMs: Number((s.duration_ms ?? 0).toFixed(3)),
  }));

  const maxDuration = Math.max(...data.map((d) => d.durationMs));
  const axisColor = isDark ? '#B5ADA1' : '#625B50';
  const gridColor = isDark ? 'rgba(198, 161, 106, 0.12)' : 'rgba(126, 88, 36, 0.12)';
  const chartHeight = Math.max(220, data.length * 38);

  return (
    <div style={{ height: `${chartHeight}px` }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 6, right: 24, left: 12, bottom: 6 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            unit=" ms"
          />
          <YAxis
            type="category"
            dataKey="shortName"
            width={175}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(198,161,106,0.08)' : 'rgba(126,88,36,0.06)' }}
            content={<CustomTooltip unit="ms" isDark={isDark} />}
          />
          <Bar dataKey="durationMs" name="Duration" radius={[0, 6, 6, 0]} maxBarSize={24}>
            {data.map((entry, idx) => (
              <Cell
                key={`stage-cell-${idx}`}
                fill={
                  entry.durationMs === maxDuration
                    ? isDark
                      ? '#D4AF78'
                      : '#7E5824'
                    : isDark
                    ? '#8C7355'
                    : '#B58B52'
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
