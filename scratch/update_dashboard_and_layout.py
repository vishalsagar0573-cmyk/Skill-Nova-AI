import re

# 1. DashboardComponents.jsx
dc_path = 'frontend/src/components/dashboard/DashboardComponents.jsx'
with open(dc_path, 'r', encoding='utf-8') as f:
    dc = f.read()

dc = dc.replace(
    ": 'bg-[#F0E7D9] text-[#986D32] border-[#DCCBB1]'",
    ": 'bg-[#F0E7D9] text-[#7E5824] border-[#DCCBB1] font-bold'"
)
dc = dc.replace(
    ": 'text-[#986D32] hover:text-[#202333]'",
    ": 'text-[#7E5824] hover:text-[#202333] font-semibold'"
)
dc = dc.replace(
    ": 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'"
)
dc = dc.replace(
    "? isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'",
    "? isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'"
)
dc = dc.replace(
    "? isDark ? 'text-[#C6A16A]' : 'text-[#986D32]'",
    "? isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'"
)

with open(dc_path, 'w', encoding='utf-8') as f:
    f.write(dc)
print("Updated DashboardComponents.jsx")

# 2. Dashboard.jsx
d_path = 'frontend/src/pages/Dashboard.jsx'
with open(d_path, 'r', encoding='utf-8') as f:
    d = f.read()

d = d.replace(
    ": 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'"
)
d = d.replace(
    "isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#986D32] hover:text-[#202333]'",
    "isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'"
)
d = d.replace(
    '<span className={`font-bold ${isDark ? \'text-[#D4AF78]\' : \'text-[#986D32]\'}`}>',
    '<span className={`font-extrabold ${isDark ? \'text-[#D4AF78]\' : \'text-[#7E5824]\'}`}>'
)
d = d.replace(
    ": 'text-[#202333] group-hover:text-[#986D32]'",
    ": 'text-[#202333] group-hover:text-[#7E5824]'"
)
d = d.replace(
    ": 'border-[#DCCBB1] text-[#986D32]'",
    ": 'border-[#DCCBB1] text-[#7E5824] font-bold'"
)
d = d.replace(
    ": 'bg-[#B58B52]/15 text-[#B58B52] border-[#B58B52]/40'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold'"
)
d = d.replace(
    ": 'bg-[#B58B52]/15 text-[#B58B52] border-[#B58B52]/40 animate-pulse'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30 font-bold animate-pulse'"
)
d = d.replace(
    "isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'",
    "isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'"
)
d = d.replace(
    "isDark ? 'text-[#F5F0E8]' : 'text-[#986D32]'",
    "isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'"
)

with open(d_path, 'w', encoding='utf-8') as f:
    f.write(d)
print("Updated Dashboard.jsx")

# 3. TopHeader.jsx
th_path = 'frontend/src/components/layout/TopHeader.jsx'
with open(th_path, 'r', encoding='utf-8') as f:
    th = f.read()

th = th.replace(
    ": 'bg-[#986D32]/10 border-[#DCCBB1] text-[#986D32]'",
    ": 'bg-[#7E5824]/10 border-[#DCCBB1] text-[#7E5824]'"
)
th = th.replace(
    ": 'bg-[#986D32]/10 text-[#986D32] border-[#DCCBB1]'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#DCCBB1] font-bold'"
)
th = th.replace(
    ": 'bg-[#986D32]/10 text-[#986D32]'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] font-bold'"
)

with open(th_path, 'w', encoding='utf-8') as f:
    f.write(th)
print("Updated TopHeader.jsx")

# 4. Sidebar.jsx
sb_path = 'frontend/src/components/layout/Sidebar.jsx'
with open(sb_path, 'r', encoding='utf-8') as f:
    sb = f.read()

sb = sb.replace(
    "? isDark ? 'text-[#C6A16A]' : 'text-[#986D32]'",
    "? isDark ? 'text-[#C6A16A]' : 'text-[#7E5824]'"
)
sb = sb.replace(
    ": 'bg-[#986D32]/10 text-[#986D32]'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] font-bold'"
)

with open(sb_path, 'w', encoding='utf-8') as f:
    f.write(sb)
print("Updated Sidebar.jsx")

# 5. JobCompatibility.jsx
jc_path = 'frontend/src/pages/JobCompatibility.jsx'
with open(jc_path, 'r', encoding='utf-8') as f:
    jc = f.read()

# Header subtle backing in Light Mode
jc = jc.replace(
    '''      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">''',
    '''      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isDark ? '' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs rounded-2xl p-4 md:p-6 mb-4'
      }`}>'''
)

# Header badge
jc = jc.replace(
    '''        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B88952]/15 border border-[#B88952]/30 text-xs font-semibold text-[#D4AF78] mb-2 font-display">
          <Target className="w-3.5 h-3.5 text-[#D4AF78]" />
          <span>Lexical & Vector Similarity Engine</span>
        </div>''',
    '''        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-2 font-display border ${
          isDark ? 'bg-[#B88952]/15 border-[#B88952]/30 text-[#D4AF78]' : 'bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]'
        }`}>
          <Target className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
          <span>Lexical & Vector Similarity Engine</span>
        </div>'''
)

jc = jc.replace(
    '<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B88952]/20 text-[#D4AF78] border border-[#B88952]/40 text-xs font-black uppercase tracking-wider font-display">',
    '<span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider font-display border ${isDark ? "bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)

jc = jc.replace(
    '<span className={`font-semibold font-display ${isTop ? \'text-[#D4AF78]\' : \'text-[#202333] dark:text-[#F3EBDD]\'}`>',
    '<span className={`font-semibold font-display ${isTop ? (isDark ? "text-[#D4AF78]" : "text-[#7E5824]") : "text-[#202333] dark:text-[#F3EBDD]"}`}'
)

jc = jc.replace(
    '<span className="font-display font-bold text-[#D4AF78]">{Math.round(match.score)}%</span>',
    '<span className={`font-display font-bold ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>{Math.round(match.score)}%</span>'
)

jc = jc.replace(
    ": 'bg-[#F8F4EC] border-[#DCCBB1] hover:border-[#B58B52]/40'",
    ": 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#7E5824]/50 hover:bg-[#F0E7D9] shadow-xs'"
)

jc = jc.replace(
    'className="px-3 py-1.5 rounded-xl bg-[#B88952]/15 text-[#D4AF78] border border-[#B88952]/30 text-xs font-semibold flex items-center gap-1.5"',
    'className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)

jc = jc.replace(
    ": 'bg-[#35291F] text-[#DCCDB8] border-[#B88952]/30'",
    ": 'bg-[#F0E7D9] text-[#625B50] border-[#DCCBB1]'"
)

with open(jc_path, 'w', encoding='utf-8') as f:
    f.write(jc)
print("Updated JobCompatibility.jsx")

# 6. SkillSelector.jsx
ss_path = 'frontend/src/components/SkillSelector.jsx'
with open(ss_path, 'r', encoding='utf-8') as f:
    ss = f.read()

ss = ss.replace(
    '<span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#B88952]/15 text-[#D4AF78] border border-[#B88952]/30 font-display">',
    '<span className={`text-xs font-bold px-2.5 py-0.5 rounded-full font-display border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)

ss = ss.replace(
    'className="text-[#D4AF78] hover:underline"',
    'className={`hover:underline font-semibold ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}'
)

ss = ss.replace(
    '<p className="text-[11px] text-[#D4AF78]">',
    '<p className={`text-[11px] font-medium ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}'
)

ss = ss.replace(
    'className="px-4 py-2 rounded-xl bg-[#B88952]/20 hover:bg-[#B88952]/30 text-[#D4AF78] hover:text-[#F3EBDD] border border-[#D4AF78]/40 text-xs font-semibold flex items-center gap-1 transition-all"',
    'className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all border ${isDark ? "bg-[#B88952]/20 hover:bg-[#B88952]/30 text-[#D4AF78] border-[#D4AF78]/40" : "bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#7E5824] border-[#DCCBB1]"}`}'
)

ss = ss.replace(
    'className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-[#B88952]/25 to-[#D4AF78]/15 border border-[#D4AF78]/40 text-xs font-semibold text-[#F3EBDD]"',
    'className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${isDark ? "bg-gradient-to-r from-[#B88952]/25 to-[#D4AF78]/15 border-[#D4AF78]/40 text-[#F3EBDD]" : "bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]"}`}'
)

ss = ss.replace(
    'className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-[#35291F] text-[#D4AF78] hover:text-[#F16C83] transition-colors"',
    'className={`p-0.5 rounded-full transition-colors ${isDark ? "hover:bg-[#35291F] text-[#D4AF78]" : "hover:bg-[#EAE2D5] text-[#7E5824]"} hover:text-[#F16C83]`}'
)

with open(ss_path, 'w', encoding='utf-8') as f:
    f.write(ss)
print("Updated SkillSelector.jsx")
