import React from 'react';
import { X, User, Moon, Sun, Shield, LogOut, CheckCircle2 } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

export default function SettingsModal({ isOpen, onClose, user, logout }) {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div 
        className={`w-full max-w-md rounded-3xl border shadow-2xl p-6 md:p-8 relative transition-all overflow-hidden ${
          isDark 
            ? 'bg-[#1D1D1D]/95 border-[rgba(198,161,106,0.3)] text-[#F5F0E8]' 
            : 'bg-[#FFFCF6] border-[#DCCBB1] text-[#202333]'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/15 text-primary border border-primary/30">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 id="settings-title" className="text-base font-bold font-display text-text-main">Account Preferences</h3>
              <p className="text-xs text-text-secondary">Manage display theme and session details</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-text-secondary hover:text-text-main hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Setting Item 1: Theme Switch */}
        <div className="space-y-4">
          <div className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
            isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
          }`}>
            <div>
              <p className="text-xs font-bold text-text-main">Appearance Theme</p>
              <p className="text-[11px] text-text-secondary mt-0.5">
                Toggle between Light and Dark visual modes
              </p>
            </div>
            <ThemeToggle />
          </div>

          {/* Setting Item 2: Account Details */}
          <div className={`p-4 rounded-2xl border space-y-2 ${
            isDark ? 'bg-[#252525] border-[rgba(198,161,106,0.2)]' : 'bg-[#F0E7D9] border-[#DCCBB1]'
          }`}>
            <p className="text-xs font-bold text-text-main">Profile Identity</p>
            <div className="text-xs space-y-1 text-text-secondary">
              <div className="flex justify-between py-0.5">
                <span>Name</span>
                <span className="font-semibold text-text-main">{user?.full_name || 'Student'}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>Email</span>
                <span className="font-semibold text-text-main">{user?.email || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span>Status</span>
                <span className="flex items-center gap-1 text-primary font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Active Session
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 mt-6 border-t border-border flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              logout();
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-400 px-3 py-2 rounded-xl hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold transition-all bg-gradient-to-r from-primary to-primary-hover text-white shadow-md"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
