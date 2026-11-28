import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Clock, Layers, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

/**
 * Premium Dashboard Card Container
 * Identical dimensions, padding, margins, border radius, and shadows in both Dark and Light modes.
 */
export const DashboardCard = ({ 
  children, 
  title, 
  icon: Icon, 
  badge, 
  subtitle, 
  delay = 0, 
  className = "", 
  variant = "default",
  action 
}) => {
  const { isDark } = useTheme();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 16 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.35, delay }} 
      className={`rounded-3xl p-6 border transition-all ${
        isDark
          ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.18)] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.5)]'
          : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-[0_4px_20px_-2px_rgba(32,35,51,0.05)]'
      } ${className}`}
    >
      {(title || Icon || badge || action) && (
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className={`p-2.5 rounded-2xl shrink-0 ${
                isDark 
                  ? 'bg-[#C6A16A]/15 text-[#C6A16A] border border-[#C6A16A]/30' 
                  : 'bg-[#986D32]/10 text-[#986D32] border border-[#DCCBB1]'
              }`}>
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className={`text-lg font-bold tracking-tight flex items-center gap-2 ${
                isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
              }`}>
                {title}
              </h3>
              {subtitle && (
                <p className={`text-xs mt-0.5 ${
                  isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                }`}>{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {badge && (
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                isDark 
                  ? 'bg-[#252525] text-[#D4AF78] border-[rgba(198,161,106,0.25)]' 
                  : 'bg-[#F0E7D9] text-[#7E5824] border-[#DCCBB1] font-bold'
              }`}>
                {badge}
              </span>
            )}
            {action}
          </div>
        </div>
      )}
      {children}
    </motion.div>
  );
};

/**
 * Metric Card for Career Intelligence Overview
 * Identical structure and layout across Dark and Light themes.
 */
export const IntelligenceCard = ({
  title,
  subtitle,
  value,
  secondaryValue,
  icon: Icon,
  variant = "default",
  algorithmTag,
  algorithmDesc,
  delay = 0,
  children,
  actionLink,
  actionText = "View details"
}) => {
  const { isDark } = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`rounded-3xl p-6 border flex flex-col justify-between transition-all ${
        isDark
          ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.18)] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.5)]'
          : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-[0_4px_20px_-2px_rgba(32,35,51,0.05)]'
      }`}
    >
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl shrink-0 ${
              isDark 
                ? 'bg-[#C6A16A]/15 text-[#C6A16A] border border-[#C6A16A]/30' 
                : 'bg-[#986D32]/10 text-[#986D32] border border-[#DCCBB1]'
            }`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-sm font-bold tracking-tight leading-snug ${
                isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
              }`}>
                {title}
              </h3>
              {subtitle && (
                <p className={`text-xs mt-0.5 ${
                  isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                }`}>{subtitle}</p>
              )}
            </div>
          </div>

          {algorithmTag && (
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
              isDark 
                ? 'bg-[#252525] text-[#D4AF78] border-[rgba(198,161,106,0.3)]' 
                : 'bg-[#F0E7D9] text-[#7E5824] border-[#DCCBB1] font-bold'
            }`}>
              {algorithmTag}
            </span>
          )}
        </div>

        {/* Value Section */}
        <div className="mt-3 mb-3">
          {children ? (
            children
          ) : (
            <div>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-extrabold tracking-tight ${
                  isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                }`}>
                  {value}
                </span>
                {secondaryValue && (
                  <span className={`text-sm font-semibold ${
                    isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                  }`}>{secondaryValue}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      {(actionLink || algorithmDesc) && (
        <div className={`pt-3 border-t mt-auto ${
          isDark ? 'border-[rgba(198,161,106,0.15)]' : 'border-[#DCCBB1]'
        }`}>
          {algorithmDesc && (
            <p className={`text-xs leading-relaxed flex items-start gap-1.5 mb-2 ${
              isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
            }`}>
              <span className={`shrink-0 mt-0.5 ${isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'}`}>•</span>
              <span>{algorithmDesc}</span>
            </p>
          )}
          {actionLink && (
            <Link 
              to={actionLink} 
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                isDark 
                  ? 'text-[#D4AF78] hover:text-[#F5F0E8]' 
                  : 'text-[#7E5824] hover:text-[#202333] font-semibold'
              }`}
            >
              {actionText} <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}
    </motion.div>
  );
};

/**
 * Circular Progress Indicator
 * Adapts to Dark and Light modes with identical dimensions.
 */
export const CircularProgress = ({ 
  percentage = 0, 
  size = 110, 
  strokeWidth = 8, 
  color = "emerald",
  label,
  subtitle,
  animate = true
}) => {
  const { isDark } = useTheme();
  const validPct = isNaN(percentage) || percentage === null || percentage === undefined ? 0 : Math.min(Math.max(percentage, 0), 100);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (validPct / 100) * circumference;

  const strokeColor = isDark ? '#C6A16A' : '#986D32';
  const trackColor = isDark ? 'rgba(198, 161, 106, 0.15)' : '#DCCBB1';

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {/* Animated progress circle */}
          <motion.circle
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: animate ? 1.0 : 0, ease: "easeOut" }}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-2xl font-black tracking-tight ${
            isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
          }`}>
            {Math.round(validPct)}%
          </span>
        </div>
      </div>
      {label && (
        <span className={`text-xs font-semibold mt-2 tracking-wide uppercase ${
          isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
        }`}>
          {label}
        </span>
      )}
      {subtitle && (
        <span className={`text-[11px] mt-0.5 text-center ${
          isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
        }`}>
          {subtitle}
        </span>
      )}
    </div>
  );
};

/**
 * Chart Container with standard header, subtitle, and responsive wrapper
 */
export const ChartCard = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  children, 
  delay = 0, 
  className = "",
  headerRight 
}) => (
  <DashboardCard 
    title={title} 
    subtitle={subtitle} 
    icon={Icon} 
    delay={delay} 
    className={`min-h-[340px] flex flex-col ${className}`}
    action={headerRight}
  >
    <div className="flex-grow w-full relative pt-2">
      {children}
    </div>
  </DashboardCard>
);

/**
 * Quick Action Card for navigation
 */
export const QuickActionCard = ({ title = "Platform Actions", actions = [] }) => {
  const { isDark } = useTheme();

  return (
    <DashboardCard title={title} className="h-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
        {actions.map((action, idx) => {
          const IconComponent = action.icon;
          return (
            <Link
              key={idx}
              to={action.to}
              className={`p-3.5 rounded-2xl flex items-center justify-between border transition-all group ${
                isDark
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.18)] hover:border-[#C6A16A]/50 hover:bg-[#1D1D1D] text-[#F5F0E8]'
                  : 'bg-[#F0E7D9] border-[#DCCBB1] hover:border-[#986D32]/50 hover:bg-[#FFFCF6] text-[#202333]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl transition-all ${
                  isDark
                    ? 'bg-[#C6A16A]/15 text-[#D4AF78] group-hover:bg-[#C6A16A]/25'
                    : 'bg-[#986D32]/10 text-[#986D32] group-hover:bg-[#986D32]/20'
                }`}>
                  <IconComponent className="w-4 h-4" />
                </div>
                <div>
                  <span className={`font-semibold text-sm block ${
                    isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                  }`}>{action.label}</span>
                  {action.description && (
                    <span className={`text-[11px] block ${
                      isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                    }`}>{action.description}</span>
                  )}
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${
                isDark ? 'text-[#B5ADA1] group-hover:text-[#D4AF78]' : 'text-[#625B50] group-hover:text-[#7E5824]'
              }`} />
            </Link>
          );
        })}
      </div>
    </DashboardCard>
  );
};

/**
 * Connected Career Roadmap Timeline (4 Stages)
 */
export const RoadmapTimeline = ({ stages = [] }) => {
  const { isDark } = useTheme();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative">
      {stages.map((stage, idx) => {
        const isCompleted = stage.status === 'Completed';
        const isInProgress = stage.status === 'In Progress';
        const stageNum = stage.stage || idx + 1;

        return (
          <div 
            key={idx} 
            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
              isInProgress 
                ? isDark
                  ? 'bg-[#C6A16A]/15 border-[#C6A16A]/50 shadow-[0_0_20px_rgba(198,161,106,0.2)]'
                  : 'bg-[#986D32]/10 border-[#986D32]/50 shadow-sm'
                : isCompleted 
                  ? isDark
                    ? 'bg-[#252525] border-[rgba(198,161,106,0.25)]'
                    : 'bg-[#F0E7D9] border-[#DCCBB1]'
                  : isDark
                    ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.15)] opacity-80'
                    : 'bg-[#FFFCF6] border-[#DCCBB1]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                  isInProgress 
                    ? isDark
                      ? 'bg-[#C6A16A]/20 text-[#D4AF78] border-[#C6A16A]/40'
                      : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'
                    : isCompleted 
                      ? isDark
                        ? 'bg-[#252525] text-[#D4AF78] border-[rgba(198,161,106,0.25)]'
                        : 'bg-[#F0E7D9] text-[#7E5824] border-[#DCCBB1] font-bold'
                      : isDark
                        ? 'bg-white/5 text-[#B5ADA1] border-white/10'
                        : 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'
                }`}>
                  Stage {stageNum}
                </span>

                <span className={`text-xs font-bold ${
                  isInProgress 
                    ? isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                    : isCompleted 
                      ? isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'
                      : isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                }`}>
                  {stage.status || 'Pending'}
                </span>
              </div>

              <h4 className={`text-base font-bold mb-2 leading-snug ${
                isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
              }`}>
                {stage.title}
              </h4>
              <p className={`text-xs leading-relaxed ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>
                {stage.description}
              </p>
            </div>

            <div className={`mt-4 pt-3 border-t flex items-center justify-between ${
              isDark ? 'border-[rgba(198,161,106,0.15)]' : 'border-[#DCCBB1]'
            }`}>
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${
                  isInProgress 
                    ? isDark ? 'bg-[#C6A16A] animate-ping' : 'bg-[#986D32] animate-ping'
                    : isCompleted 
                      ? isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'
                      : isDark ? 'bg-[#252525]' : 'bg-[#DCCBB1]'
                }`} />
                <span className={`text-[11px] uppercase tracking-wider font-semibold ${
                  isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                }`}>
                  {isCompleted ? 'Achieved' : isInProgress ? 'Active Focus' : 'Upcoming'}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
