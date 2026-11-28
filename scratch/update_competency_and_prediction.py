import re

# 1. CompetencyProfile.jsx
cp_path = 'frontend/src/pages/CompetencyProfile.jsx'
with open(cp_path, 'r', encoding='utf-8') as f:
    cp = f.read()

# Header wrapper with subtle backing in Light Mode
cp = cp.replace(
    '''      {/* Header & Global Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">''',
    '''      {/* Header & Global Actions */}
      <div className={`flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-2'
      }`}>'''
)

# Aggregation badge in Light Mode
cp = cp.replace(
    '''          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/15 border border-primary/30 text-xs font-semibold text-primary mb-2 font-display">''',
    '''          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-2 font-display border ${
            isDark ? 'bg-primary/15 border-primary/30 text-primary' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
          }`}>'''
)

# Text opacity fix in domain score explanation
cp = cp.replace(
    'className="text-[11px] text-text-secondary leading-tight opacity-75 group-hover:opacity-100 transition-opacity"',
    'className="text-[11px] text-text-secondary leading-tight transition-opacity"'
)

# Projects and experiences card styling
cp = cp.replace(
    ": 'bg-[#F8F4EC] border-[#DCCBB1] hover:border-[#B58B52]/40'",
    ": 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#7E5824]/50 hover:bg-[#F0E7D9] shadow-xs'"
)
cp = cp.replace(
    ": 'bg-[#F8F4EC] border-[#DCCBB1]'",
    ": 'bg-[#FFFCF6] border-[#DCCBB1] shadow-xs'"
)

with open(cp_path, 'w', encoding='utf-8') as f:
    f.write(cp)
print("Updated CompetencyProfile.jsx")

# 2. CareerPrediction.jsx
cpred_path = 'frontend/src/pages/CareerPrediction.jsx'
with open(cpred_path, 'r', encoding='utf-8') as f:
    cpred = f.read()

# Header wrapper with subtle backing in Light Mode
cpred = cpred.replace(
    '''      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">''',
    '''      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-2'
      }`}>'''
)

# Pill badge
cpred = cpred.replace(
    '''        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B88952]/15 border border-[#B88952]/30 text-xs font-semibold text-[#D4AF78] mb-2">
          <BrainCircuit className="w-3.5 h-3.5 text-[#D4AF78]" />
          <span>AI Multi-Model Career Inference</span>
        </div>''',
    '''        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-2 border ${
          isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
        }`}>
          <BrainCircuit className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
          <span>AI Multi-Model Career Inference</span>
        </div>'''
)

# CheckCircle icon in header
cpred = cpred.replace(
    '<CheckCircle2 className="w-4 h-4 text-[#D4AF78] shrink-0" />',
    '<CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />'
)

# Metadata text labels
cpred = cpred.replace(
    'text-xs text-[#A7A29A] font-medium font-display',
    'text-xs font-semibold font-display ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}'
)
cpred = cpred.replace(
    'text-[11px] text-[#A7A29A] mt-0.5',
    'text-[11px] mt-0.5 ${isDark ? "text-[#A7A29A]" : "text-[#625B50]"}'
)

# Validation accuracy metric
cpred = cpred.replace(
    '<p className="font-display text-base font-bold text-[#D4AF78] mt-1 flex items-center gap-1.5">',
    '<p className={`font-display text-base font-bold mt-1 flex items-center gap-1.5 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>'
)

# Icons in stats
cpred = cpred.replace(
    '<Cpu className="w-4 h-4 text-[#D4AF78]" />',
    '<Cpu className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />'
)
cpred = cpred.replace(
    '<ShieldCheck className="w-4 h-4 text-[#D4AF78]" />',
    '<ShieldCheck className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />'
)
cpred = cpred.replace(
    '<Compass className="w-4 h-4 text-[#D4AF78]" />',
    '<Compass className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />'
)
cpred = cpred.replace(
    '<BarChart3 className="w-4 h-4 text-[#D4AF78]" />',
    '<BarChart3 className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />'
)

# Top 2 card badges & probability
cpred = cpred.replace(
    '<span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#B88952]/15 text-[#D4AF78] border border-[#D4AF78]/30">',
    '<span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#D4AF78]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)
cpred = cpred.replace(
    '<span className="font-display text-xs font-black text-[#D4AF78]">',
    '<span className={`font-display text-xs font-black ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}'
)
cpred = cpred.replace(
    'className="text-[#D4AF78] hover:underline font-semibold flex items-center gap-1"',
    'className={`hover:underline font-bold flex items-center gap-1 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824] hover:text-[#202333]"}`}'
)

# Top 3 card badge & probability
cpred = cpred.replace(
    '<span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#35291F] text-[#DCCDB8] border border-[#B88952]/30">',
    '<span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${isDark ? "bg-[#35291F] text-[#DCCDB8] border-[#B88952]/30" : "bg-[#F0E7D9] text-[#7E5824] border-[#DCCBB1]"}`}'
)

# Model description subtext
cpred = cpred.replace(
    '<span className="text-[#A7A29A]">Viable Pivot Option</span>',
    '<span className={isDark ? "text-[#A7A29A]" : "text-[#625B50]"}>Viable Pivot Option</span>'
)
cpred = cpred.replace(
    '<span className="text-[#A7A29A]">Emerging Alignment</span>',
    '<span className={isDark ? "text-[#A7A29A]" : "text-[#625B50]"}>Emerging Alignment</span>'
)

with open(cpred_path, 'w', encoding='utf-8') as f:
    f.write(cpred)
print("Updated CareerPrediction.jsx")
