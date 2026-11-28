import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Menu, 
  ChevronDown, 
  User, 
  Settings, 
  LogOut, 
  UserCircle,
  Sparkles,
  Activity,
  BrainCircuit
} from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

export default function TopHeader({
  user,
  logout,
  onOpenMobileMenu = () => {},
  onOpenSettings = () => {}
}) {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = user?.full_name || 'Student';

  return (
    <header className={`sticky top-0 z-30 h-16 border-b transition-colors select-none ${
      isDark
        ? 'bg-[#171717] border-[rgba(198,161,106,0.18)] text-[#F5F0E8]'
        : 'bg-[#F8F4EC] border-[#DCCBB1] text-[#202333]'
    }`}>
      <div className="h-full px-4 md:px-8 flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu Button & Platform Subtitle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className={`p-2 rounded-xl border lg:hidden focus:outline-none transition-colors ${
              isDark 
                ? 'bg-[#252525] border-[rgba(198,161,106,0.2)] text-[#F5F0E8] hover:bg-[#1D1D1D]' 
                : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333] hover:bg-[#F0E7D9]'
            }`}
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
              isDark 
                ? 'bg-[#C6A16A]/15 border-[rgba(198,161,106,0.3)] text-[#D4AF78]' 
                : 'bg-[#7E5824]/10 border-[#DCCBB1] text-[#7E5824]'
            }`}>
              <BrainCircuit className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold tracking-wide font-display ${
                  isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
                }`}>
                  AI CAREER INTELLIGENCE
                </span>
                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold border tracking-wider uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active
                </span>
              </div>
              <span className={`text-[10px] font-medium leading-none ${
                isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
              }`}>
                Powered by SkillNova AI
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Theme Toggle + Notification Bell + User Profile */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          {/* Segmented Theme Switcher */}
          <ThemeToggle />

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className={`p-2 rounded-xl border relative transition-colors focus:outline-none ${
                isDark
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.2)] text-[#B5ADA1] hover:text-[#F5F0E8] hover:bg-[#1D1D1D]'
                  : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#625B50] hover:text-[#202333] hover:bg-[#F0E7D9]'
              }`}
              aria-label="View system notifications"
            >
              <Bell className="w-4 h-4" />
              {/* Unread indicator */}
              <span className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${
                isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'
              } animate-pulse`} />
            </button>

            {/* Notification Popover */}
            {notificationsOpen && (
              <div className={`absolute right-0 mt-2 w-72 rounded-2xl border p-4 shadow-xl z-50 animate-fadeIn ${
                isDark 
                  ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.25)] text-[#F5F0E8]' 
                  : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333]'
              }`}>
                <div className={`flex items-center justify-between pb-2.5 mb-2.5 border-b ${
                  isDark ? 'border-[rgba(198,161,106,0.18)]' : 'border-[#DCCBB1]'
                }`}>
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'
                  }`}>
                    Notifications
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                    isDark 
                      ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' 
                      : 'bg-[#7E5824]/10 text-[#7E5824] border-[#DCCBB1] font-bold'
                  }`}>
                    Active
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className={`p-2.5 rounded-xl border ${
                    isDark 
                      ? 'bg-[#252525] border-[rgba(198,161,106,0.18)]' 
                      : 'bg-[#F0E7D9] border-[#DCCBB1]'
                  }`}>
                    <p className="font-semibold flex items-center gap-1.5">
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                      <span>Platform Ready</span>
                    </p>
                    <p className={`text-[11px] mt-0.5 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                      Career intelligence pipelines & ML predictors active.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border transition-all focus:outline-none ${
                isDark
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.2)] hover:bg-[#1D1D1D] text-[#F5F0E8]'
                  : 'bg-[#FFFCF6] border-[#DCCBB1] hover:bg-[#F0E7D9] text-[#202333]'
              }`}
              aria-label="User account menu"
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                isDark ? 'bg-[#C6A16A]/20 text-[#D4AF78]' : 'bg-[#7E5824]/10 text-[#7E5824] font-bold'
              }`}>
                <UserCircle className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold max-w-[120px] truncate hidden md:inline-block">
                {displayName}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`} />
            </button>

            {/* Profile Menu Dropdown */}
            {profileDropdownOpen && (
              <div className={`absolute right-0 mt-2 w-52 rounded-2xl border p-2 shadow-xl z-50 animate-fadeIn ${
                isDark 
                  ? 'bg-[#1D1D1D] border-[rgba(198,161,106,0.25)] text-[#F5F0E8]' 
                  : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333]'
              }`}>
                <div className={`px-3 py-2 border-b mb-1 ${
                  isDark ? 'border-[rgba(198,161,106,0.18)]' : 'border-[#DCCBB1]'
                }`}>
                  <p className="text-xs font-bold truncate">{displayName}</p>
                  <p className={`text-[11px] truncate ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>
                    {user?.email || 'Logged In'}
                  </p>
                </div>

                <Link
                  to="/student-profile"
                  onClick={() => setProfileDropdownOpen(false)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isDark 
                      ? 'hover:bg-[#252525] text-[#B5ADA1] hover:text-[#F5F0E8]' 
                      : 'hover:bg-[#F0E7D9] text-[#625B50] hover:text-[#202333]'
                  }`}
                >
                  <User className={`w-3.5 h-3.5 ${isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'}`} />
                  <span>My Profile</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    onOpenSettings();
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isDark 
                      ? 'hover:bg-[#252525] text-[#B5ADA1] hover:text-[#F5F0E8]' 
                      : 'hover:bg-[#F0E7D9] text-[#625B50] hover:text-[#202333]'
                  }`}
                >
                  <Settings className={`w-3.5 h-3.5 ${isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'}`} />
                  <span>Preferences</span>
                </button>

                <div className={`pt-1 mt-1 border-t ${
                  isDark ? 'border-[rgba(198,161,106,0.18)]' : 'border-[#DCCBB1]'
                }`}>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#A04A4A] hover:bg-[#A04A4A]/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
