import React, { useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export const InputField = ({ label, icon: Icon, type = 'text', required = false, ...props }) => (
  <div className="mb-4">
    {label && (
      <label className="block text-xs font-semibold text-[#202333] dark:text-[#DCCDB8] uppercase tracking-wider mb-1.5 font-display">
        {label} {required && <span className="text-[#F16C83]">*</span>}
      </label>
    )}
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#986D32] dark:text-[#B88952]">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <input
        type={type}
        required={required}
        className={`w-full py-3 ${Icon ? 'pl-10' : 'pl-4'} pr-4 bg-[#FFFFFF] dark:bg-[#222222]/80 border border-[#DCCBB1] dark:border-[#B88952]/30 rounded-xl focus:ring-1 focus:ring-[#986D32]/40 focus:border-[#986D32] dark:focus:ring-[#D4AF78]/40 dark:focus:border-[#D4AF78] text-[#202333] dark:text-[#F3EBDD] placeholder:text-[#625B50]/75 dark:placeholder:text-[#A7A29A]/50 transition-all outline-none text-sm font-medium shadow-inner`}
        {...props}
      />
    </div>
  </div>
);

export const PasswordField = ({ label, icon: Icon, required = false, ...props }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-xs font-semibold text-[#202333] dark:text-[#DCCDB8] uppercase tracking-wider mb-1.5 font-display">
          {label} {required && <span className="text-[#F16C83]">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#986D32] dark:text-[#B88952]">
            <Icon className="h-4 w-4" />
          </div>
        )}
        <input
          type={show ? 'text' : 'password'}
          required={required}
          className={`w-full py-3 ${Icon ? 'pl-10' : 'pl-4'} pr-11 bg-[#FFFFFF] dark:bg-[#222222]/80 border border-[#DCCBB1] dark:border-[#B88952]/30 rounded-xl focus:ring-1 focus:ring-[#986D32]/40 focus:border-[#986D32] dark:focus:ring-[#D4AF78]/40 dark:focus:border-[#D4AF78] text-[#202333] dark:text-[#F3EBDD] placeholder:text-[#625B50]/75 dark:placeholder:text-[#A7A29A]/50 transition-all outline-none text-sm font-medium shadow-inner`}
          {...props}
        />
        <button
          type="button"
          tabIndex={-1}
          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#625B50] dark:text-[#A7A29A] hover:text-[#202333] dark:hover:text-[#F3EBDD] transition-colors"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="h-4 w-4 text-[#986D32] dark:text-[#B88952]" /> : <Eye className="h-4 w-4 text-[#986D32] dark:text-[#B88952]" />}
        </button>
      </div>
    </div>
  );
};

export const AuthButton = ({ children, loading, className = '', ...props }) => (
  <button
    disabled={loading}
    className={`w-full py-3.5 px-4 bg-gradient-to-r from-[#986D32] to-[#B58B52] dark:from-[#B88952] dark:to-[#A07340] hover:opacity-95 active:scale-[0.99] disabled:opacity-50 text-[#FFFFFF] dark:text-[#F3EBDD] border border-[#B58B52]/40 rounded-xl font-bold flex items-center justify-center transition-all shadow-md text-sm ${className}`}
    {...props}
  >
    {loading && <Loader2 className="w-4 h-4 animate-spin mr-2 text-white dark:text-[#F3EBDD]" />}
    {children}
  </button>
);
