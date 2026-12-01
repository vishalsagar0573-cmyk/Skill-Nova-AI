import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  User, 
  FileText, 
  Award,
  BrainCircuit, 
  Target, 
  Zap, 
  BookOpen, 
  FolderGit2, 
  ShieldCheck, 
  Settings, 
  X,
  UserCircle,
  Activity
} from 'lucide-react';
import SkillNovaLogo from '../common/SkillNovaLogo';
import { useTheme } from '../../context/ThemeContext';

export default function Sidebar({
  user,
  mobileOpen = false,
  onClose = () => {},
  onOpenEvidence = () => {},
  onOpenMentorReviews = () => {},
  onOpenSettings = () => {}
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  // Navigation Items (Strict 11 items preserved)
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, to: '/', type: 'route' },
    { id: 'my-profile', label: 'My Profile', icon: User, to: '/student-profile', type: 'route' },
    { id: 'resume-analysis', label: 'Resume Analysis', icon: FileText, to: '/profile', type: 'route' },
    { id: 'competency-profile', label: 'Unified Competency Profile', icon: Award, to: '/competency-profile', type: 'route' },
    { id: 'career-prediction', label: 'Career Prediction', icon: BrainCircuit, to: '/career-prediction', type: 'route' },
    { id: 'job-matches', label: 'Job Matches', icon: Target, to: '/job-compatibility', type: 'route' },
    { id: 'skill-gap', label: 'Skill Gap', icon: Zap, to: '/skill-gap', type: 'route' },
    { id: 'learning-path', label: 'Learning Path', icon: BookOpen, to: '/learning-path', type: 'route' },
    { id: 'ai-benchmark', label: 'AI Benchmark', icon: Activity, to: '/ai-benchmark', type: 'route' },
    { id: 'evidence', label: 'Projects & Evidence', icon: FolderGit2, type: 'action', action: onOpenEvidence },
    { id: 'mentor-reviews', label: 'Mentor Reviews', icon: ShieldCheck, type: 'action', action: onOpenMentorReviews },
    { id: 'settings', label: 'Settings', icon: Settings, type: 'action', action: onOpenSettings },
  ];

  const isItemActive = (item) => {
    if (item.type === 'action') return false;
    if (item.to === '/') {
      return location.pathname === '/';
    }
    return location.pathname === item.to || location.pathname.startsWith(item.to + '/');
  };

  const handleItemClick = (item) => {
    if (item.type === 'action' && item.action) {
      item.action();
      onClose();
    } else if (item.to) {
      navigate(item.to);
      onClose();
    }
  };

  const displayName = user?.full_name || 'Student Account';
  const displayRole = user?.role ? user.role.replace('_', ' ') : 'Student';

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Element: Exactly 260px wide in both themes */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-[260px] flex flex-col border-r transition-transform duration-300 ease-in-out select-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isDark
            ? 'bg-[#171717] border-[rgba(198,161,106,0.18)] text-[#F5F0E8] shadow-[4px_0_24px_rgba(0,0,0,0.5)]'
            : 'bg-[#F8F4EC] border-[#DCCBB1] text-[#202333] shadow-[4px_0_20px_rgba(32,35,51,0.05)]'
        }`}
      >
        {/* Brand Header */}
        <div className={`h-16 flex items-center justify-between px-5 border-b ${
          isDark ? 'border-[rgba(198,161,106,0.18)]' : 'border-[#DCCBB1]'
        }`}>
          <SkillNovaLogo size="md" />
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-lg lg:hidden transition-colors ${
              isDark ? 'text-[#B5ADA1] hover:text-[#F5F0E8]' : 'text-[#625B50] hover:text-[#202333]'
            }`}
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items (1 through 11) */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1">
          {navItems.map((item) => {
            const active = isItemActive(item);
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 text-left focus:outline-none ${
                  active
                    ? isDark
                      ? 'bg-[#C6A16A]/15 text-[#F5F0E8] border border-[#C6A16A]/40 font-bold shadow-sm'
                      : 'bg-[#986D32]/10 text-[#202333] border border-[#986D32]/40 font-bold shadow-sm'
                    : isDark
                      ? 'text-[#B5ADA1] hover:text-[#F5F0E8] hover:bg-[#252525] border border-transparent'
                      : 'text-[#625B50] hover:text-[#202333] hover:bg-[#F0E7D9] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                  active 
                    ? isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'
                    : isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
                }`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Card at Sidebar Bottom */}
        <div className={`p-3.5 border-t ${
          isDark ? 'border-[rgba(198,161,106,0.18)]' : 'border-[#DCCBB1]'
        }`}>
          <div className={`p-2.5 rounded-2xl flex items-center gap-3 transition-colors ${
            isDark 
              ? 'bg-[#252525] border border-[rgba(198,161,106,0.2)]' 
              : 'bg-[#F0E7D9] border border-[#DCCBB1]'
          }`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isDark 
                ? 'bg-[#C6A16A]/20 text-[#D4AF78]' 
                : 'bg-[#7E5824]/10 text-[#7E5824] font-bold'
            }`}>
              <UserCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate capitalize">
                {displayName}
              </p>
              <p className={`text-[11px] truncate capitalize font-medium ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>
                {displayRole}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
