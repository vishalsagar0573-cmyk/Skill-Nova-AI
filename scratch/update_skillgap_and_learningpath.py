import re

# 1. SkillGap.jsx
sg_path = 'frontend/src/pages/SkillGap.jsx'
with open(sg_path, 'r', encoding='utf-8') as f:
    sg = f.read()

# Header subtle backing in Light Mode
sg = sg.replace(
    '''      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">''',
    '''      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-2'
      }`}>'''
)

# Header badge
sg = sg.replace(
    '''        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B88952]/15 border border-[#B88952]/30 text-xs font-semibold text-[#D4AF78] mb-2 font-display">
          <Target className="w-3.5 h-3.5 text-[#D4AF78]" />
          <span>Competency Deficit Analysis</span>
        </div>''',
    '''        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-2 font-display border ${
          isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
        }`}>
          <Target className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
          <span>Competency Deficit Analysis</span>
        </div>'''
)

# Re-evaluate button in header
sg = sg.replace(
    ": 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#B58B52] border-[#DCCBB1]'",
    ": 'bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#7E5824] border-[#DCCBB1] font-semibold'"
)

# Career Readiness Evaluated badge
sg = sg.replace(
    '<span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#B88952]/20 text-[#D4AF78] border border-[#B88952]/40 font-display">',
    '<span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full font-display border ${isDark ? "bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)

# Learning Distribution total hours
sg = sg.replace(
    '<span className="text-[#D4AF78] font-extrabold font-display">{totalEstHours} hours</span>',
    '<span className={`font-extrabold font-display ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>{totalEstHours} hours</span>'
)

# AI Roadmap badge
sg = sg.replace(
    '<span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#B88952]/20 text-[#D4AF78] border border-[#B88952]/40">',
    '<span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isDark ? "bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)

# Roadmap timeline active stage badge
sg = sg.replace(
    ": 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40 font-bold'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'"
)
sg = sg.replace(
    "? isDark ? 'text-primary' : 'text-[#986D32]'",
    "? isDark ? 'text-primary' : 'text-[#7E5824]'"
)
sg = sg.replace(
    "? isDark ? 'bg-primary shadow-[0_0_8px_currentColor]' : 'bg-[#986D32] shadow-[0_0_8px_rgba(152,109,50,0.25)]'",
    "? isDark ? 'bg-primary shadow-[0_0_8px_currentColor]' : 'bg-[#7E5824] shadow-[0_0_8px_rgba(126,88,36,0.25)]'"
)

# Action plan direct learning link
sg = sg.replace(
    'className="text-[11px] text-[#D4AF78] hover:text-[#F3EBDD] inline-flex items-center gap-1 transition-colors"',
    'className={`text-[11px] inline-flex items-center gap-1 transition-colors ${isDark ? "text-[#D4AF78] hover:text-[#F3EBDD]" : "text-[#7E5824] hover:text-[#202333] font-semibold"}`}'
)

# Action plan table external button
sg = sg.replace(
    'className="p-1.5 rounded-lg bg-white/5 hover:bg-[#B88952]/20 text-[#D4AF78] border border-[#B88952]/25 transition-all"',
    'className={`p-1.5 rounded-lg transition-all border ${isDark ? "bg-white/5 hover:bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/25" : "bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#7E5824] border-[#DCCBB1]"}`}'
)

# Resource cards hover title & launch link
sg = sg.replace(
    ": 'text-[#202333] group-hover:text-[#986D32]'",
    ": 'text-[#202333] group-hover:text-[#7E5824]'"
)
sg = sg.replace(
    "isDark ? 'text-primary' : 'text-[#986D32]'",
    "isDark ? 'text-primary' : 'text-[#7E5824]'"
)

with open(sg_path, 'w', encoding='utf-8') as f:
    f.write(sg)
print("Updated SkillGap.jsx")

# 2. LearningPath.jsx
lp_path = 'frontend/src/pages/LearningPath.jsx'
with open(lp_path, 'r', encoding='utf-8') as f:
    lp = f.read()

# Header subtle backing in Light Mode
lp = lp.replace(
    '''      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">''',
    '''      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-4'
      }`}>'''
)

# Header badge
lp = lp.replace(
    '''        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B88952]/15 border border-[#B88952]/30 text-xs font-semibold text-[#D4AF78]">
          <BookOpen className="w-3.5 h-3.5 text-[#D4AF78]" />
          <span>Sequenced Progression Engine</span>
        </div>''',
    '''        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
          isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
        }`}>
          <BookOpen className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
          <span>Sequenced Progression Engine</span>
        </div>'''
)

lp = lp.replace(
    "<CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}`} />",
    "<CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />"
)

lp = lp.replace(
    "<ArrowLeft className={`w-4 h-4 ${isDark ? 'text-[#B88952]' : 'text-[#986D32]'}`} />",
    "<ArrowLeft className={`w-4 h-4 ${isDark ? 'text-[#B88952]' : 'text-[#7E5824]'}`} />"
)

with open(lp_path, 'w', encoding='utf-8') as f:
    f.write(lp)
print("Updated LearningPath.jsx")

# 3. SimpleLearningPath.jsx
slp_path = 'frontend/src/components/learning_path/SimpleLearningPath.jsx'
with open(slp_path, 'r', encoding='utf-8') as f:
    slp = f.read()

# Stage number badge
slp = slp.replace(
    '''                  <div className={`p-2.5 rounded-2xl border flex items-center justify-center font-black text-sm font-display ${
                    isStageFinished
                      ? 'bg-[#B88952]/25 border-[#D4AF78]/50 text-[#D4AF78]'
                      : 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]'
                  }`}>
                    {isStageFinished ? <Check className="w-4 h-4 text-[#D4AF78]" /> : `0${stage.stage}`}
                  </div>''',
    '''                  <div className={`p-2.5 rounded-2xl border flex items-center justify-center font-black text-sm font-display ${
                    isStageFinished
                      ? isDark ? 'bg-[#B88952]/25 border-[#D4AF78]/50 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/40 text-[#7E5824]'
                      : isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#F0E7D9] border-[#DCCBB1] text-[#7E5824]'
                  }`}>
                    {isStageFinished ? <Check className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> : `0${stage.stage}`}
                  </div>'''
)

# Stage complete badge
slp = slp.replace(
    '''                      {isStageFinished && (
                        <span className="text-[10px] font-bold text-[#D4AF78] bg-[#B88952]/15 px-2 py-0.5 rounded-full border border-[#B88952]/30">
                          Complete
                        </span>
                      )}''',
    '''                      {isStageFinished && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isDark ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'
                        }`}>
                          Complete
                        </span>
                      )}'''
)

# Step In Progress badge
slp = slp.replace(
    ": 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40 animate-pulse font-bold'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 animate-pulse font-bold'"
)

# Primary resource label and duration
slp = slp.replace(
    "isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'",
    "isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'"
)
slp = slp.replace(
    "isDark ? 'text-[#D4AF78]/90' : 'text-[#986D32]'",
    "isDark ? 'text-[#D4AF78]/90' : 'text-[#7E5824]'"
)

# Supplementary resource type
slp = slp.replace(
    "<span className={isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}>{sup.resource_type}</span>",
    "<span className={isDark ? 'text-[#D4AF78]' : 'text-[#7E5824] font-semibold'}>{sup.resource_type}</span>"
)

# Capstone In Progress badge
slp = slp.replace(
    ": 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40 font-bold animate-pulse'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold animate-pulse'"
)

# Capstone deliverables bullet
slp = slp.replace(
    "isDark ? 'bg-[#B88952]/20 border-[#D4AF78]/40 text-[#D4AF78]' : 'bg-[#986D32]/10 border-[#986D32]/30 text-[#986D32]'",
    "isDark ? 'bg-[#B88952]/20 border-[#D4AF78]/40 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824] font-bold'"
)

# Clean headings
slp = slp.replace('text-slate-900', 'text-[#202333]')
slp = slp.replace('text-slate-600', 'text-[#625B50]')

with open(slp_path, 'w', encoding='utf-8') as f:
    f.write(slp)
print("Updated SimpleLearningPath.jsx")
