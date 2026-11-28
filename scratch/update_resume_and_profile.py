import re

# 1. ProfileForm.jsx
pf_path = 'frontend/src/pages/ProfileForm.jsx'
with open(pf_path, 'r', encoding='utf-8') as f:
    pf = f.read()

# Header wrapper with subtle backing in Light Mode
pf = pf.replace(
    '''      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">''',
    '''      {/* Header */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6'
      }`}>'''
)

# Active stage ring & border
pf = pf.replace(
    ": 'bg-[#FFFCF6] border-[#986D32] shadow-sm ring-1 ring-[#986D32]/30'",
    ": 'bg-[#FFFCF6] border-[#7E5824] shadow-sm ring-1 ring-[#7E5824]/40'"
)
pf = pf.replace(
    ": 'bg-[#986D32] text-white animate-pulse'",
    ": 'bg-[#7E5824] text-white animate-pulse font-bold'"
)
pf = pf.replace(
    "text-[#986D32]",
    "text-[#7E5824]"
)

with open(pf_path, 'w', encoding='utf-8') as f:
    f.write(pf)
print("Updated ProfileForm.jsx")

# 2. StudentProfile.jsx
sp_path = 'frontend/src/pages/StudentProfile.jsx'
with open(sp_path, 'r', encoding='utf-8') as f:
    sp = f.read()

# Header wrapper with subtle backing in Light Mode
sp = sp.replace(
    '''      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">''',
    '''      {/* Header & Title */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-4'
      }`}>'''
)

# Header category badge
sp = sp.replace(
    '''        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B88952]/15 text-[#D4AF78] border border-[#B88952]/30 text-xs font-semibold mb-2">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Candidate Information Hub</span>
        </div>''',
    '''        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-2 border ${
          isDark ? 'bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'
        }`}>
          <GraduationCap className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
          <span>Candidate Information Hub</span>
        </div>'''
)

# Section header icons
sp = sp.replace(
    '<div className="p-2.5 rounded-2xl bg-[#B88952]/15 text-[#D4AF78] border border-[#B88952]/30">',
    '<div className={`p-2.5 rounded-2xl border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)

# Project verified badge
sp = sp.replace(
    '<span className="text-xs font-bold text-[#D4AF78] bg-[#B88952]/15 px-2.5 py-1 rounded-full border border-[#D4AF78]/30 font-display">',
    '<span className={`text-xs font-bold px-2.5 py-1 rounded-full border font-display ${isDark ? "text-[#D4AF78] bg-[#B88952]/15 border-[#D4AF78]/30" : "text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30"}`}'
)

# Internship verified badge
sp = sp.replace(
    '<span className="text-xs font-bold text-[#D4AF78] bg-[#B88952]/15 px-2.5 py-1 rounded-full border border-[#D4AF78]/30 font-display">',
    '<span className={`text-xs font-bold px-2.5 py-1 rounded-full border font-display ${isDark ? "text-[#D4AF78] bg-[#B88952]/15 border-[#D4AF78]/30" : "text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30"}`}'
)

# Ongoing internship badge
sp = sp.replace(
    '<div className="text-xs font-medium text-[#D4AF78] bg-[#B88952]/15 px-3 py-1.5 rounded-xl border border-[#B88952]/30 flex items-center gap-1.5">',
    '<div className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${isDark ? "text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30" : "text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30"}`}'
)

# Certification verified badge
sp = sp.replace(
    '<span className="text-xs font-bold text-[#D4AF78] bg-[#B88952]/15 px-2.5 py-1 rounded-full border border-[#D4AF78]/30 font-display">',
    '<span className={`text-xs font-bold px-2.5 py-1 rounded-full border font-display ${isDark ? "text-[#D4AF78] bg-[#B88952]/15 border-[#D4AF78]/30" : "text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30"}`}'
)

# Save success message
sp = sp.replace(
    '<div className="flex items-center gap-2 text-[#D4AF78] text-xs bg-[#B88952]/15 px-3 py-1.5 rounded-xl border border-[#B88952]/30 animate-fadeIn">',
    '<div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl border animate-fadeIn ${isDark ? "text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30" : "text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30 font-semibold"}`}'
)

with open(sp_path, 'w', encoding='utf-8') as f:
    f.write(sp)
print("Updated StudentProfile.jsx")
