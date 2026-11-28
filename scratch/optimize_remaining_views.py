import re

def update_file(path, replacements):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    for old, new in replacements:
        content = content.replace(old, new)
        
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Updated {path}")

# 1. MentorReviewQueue.jsx
mq_path = 'frontend/src/components/learning_path/MentorReviewQueue.jsx'
with open(mq_path, 'r', encoding='utf-8') as f:
    mq_content = f.read()

mq_content = mq_content.replace('text-slate-900', 'text-[#202333]')
mq_content = mq_content.replace('text-slate-600', 'text-[#625B50]')
mq_content = mq_content.replace('text-slate-700', 'text-[#202333]')
mq_content = mq_content.replace('text-slate-800', 'text-[#202333]')
mq_content = mq_content.replace(
    'className="py-16 text-center space-y-3 glass-card rounded-2xl p-8 border border-[#B88952]/20 bg-[#222222]/50"',
    'className={`py-16 text-center space-y-3 rounded-2xl p-8 border ${isDark ? "border-[#B88952]/20 bg-[#222222]/50" : "border-[#DCCBB1] bg-[#FFFCF6]"}`}'
)
mq_content = mq_content.replace(
    'className="glass-card rounded-2xl p-5 border border-[#B88952]/20 bg-[#222222]/70 space-y-4 hover:border-[#D4AF78]/40 transition-all shadow-md"',
    'className={`rounded-2xl p-5 border space-y-4 transition-all shadow-sm ${isDark ? "border-[#B88952]/20 bg-[#222222]/70 hover:border-[#D4AF78]/40" : "border-[#DCCBB1] bg-[#FFFCF6] hover:border-[#986D32]/40"}`}'
)
mq_content = mq_content.replace(
    '<span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#171717] border border-[#B88952]/20 text-[#DCCDB8]">',
    '<span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${isDark ? "bg-[#171717] border-[#B88952]/20 text-[#DCCDB8]" : "bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]"}`}'
)
mq_content = mq_content.replace(
    '<div className="p-3 rounded-xl bg-[#171717]/60 border border-[#B88952]/15 text-xs text-slate-600 dark:text-[#A7A29A]">',
    '<div className={`p-3 rounded-xl border text-xs ${isDark ? "bg-[#171717]/60 border-[#B88952]/15 text-[#A7A29A]" : "bg-[#F0E7D9] border-[#DCCBB1] text-[#625B50]"}`}'
)
mq_content = mq_content.replace(
    '<div className="p-2.5 rounded-xl bg-[#171717]/80 border border-[#B88952]/20 text-[11px] text-slate-700 dark:text-[#DCCDB8] flex items-center justify-between">',
    '<div className={`p-2.5 rounded-xl border text-[11px] flex items-center justify-between ${isDark ? "bg-[#171717]/80 border-[#B88952]/20 text-[#DCCDB8]" : "bg-[#F0E7D9] border-[#DCCBB1] text-[#202333]"}`}'
)
mq_content = mq_content.replace(
    '<div className="p-4 border-t border-[#B88952]/20 bg-[#111111] text-center text-[11px] text-slate-600 dark:text-[#A7A29A]">',
    '<div className={`p-4 border-t text-center text-[11px] ${isDark ? "border-[#B88952]/20 bg-[#111111] text-[#A7A29A]" : "border-[#DCCBB1] bg-[#F8F4EC] text-[#625B50]"}`}'
)
mq_content = mq_content.replace(
    'className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#B88952]/20 text-[#D4AF78] border border-[#B88952]/25 text-[11px] font-semibold flex items-center gap-1 transition-all flex-shrink-0"',
    'className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all flex-shrink-0 border ${isDark ? "bg-white/5 hover:bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/25" : "bg-[#F0E7D9] hover:bg-[#EAE2D5] text-[#202333] border-[#DCCBB1]"}`}'
)

with open(mq_path, 'w', encoding='utf-8') as f:
    f.write(mq_content)
print("Updated MentorReviewQueue.jsx")

# 2. StudentProfile.jsx
sp_path = 'frontend/src/pages/StudentProfile.jsx'
with open(sp_path, 'r', encoding='utf-8') as f:
    sp_content = f.read()

sp_content = sp_content.replace('text-slate-900', 'text-[#202333]')
sp_content = sp_content.replace('text-slate-600', 'text-[#625B50]')
sp_content = sp_content.replace('text-slate-700', 'text-[#202333]')
sp_content = sp_content.replace('text-slate-800', 'text-[#202333]')
sp_content = sp_content.replace(
    '<div className="text-xs font-medium text-[#F3EBDD] bg-[#35291F] px-3 py-1.5 rounded-xl border border-[#B88952]/30 flex items-center gap-1.5">',
    '<div className={`text-xs font-medium px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${isDark ? "text-[#F3EBDD] bg-[#35291F] border-[#B88952]/30" : "text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]"}`}'
)
sp_content = sp_content.replace(
    '<div className="text-xs font-medium text-[#A7A29A] bg-[#222222]/80 px-3 py-1.5 rounded-xl border border-[#B88952]/20 flex items-center gap-1.5">',
    '<div className={`text-xs font-medium px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${isDark ? "text-[#A7A29A] bg-[#222222]/80 border-[#B88952]/20" : "text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]"}`}'
)
sp_content = sp_content.replace(
    'className="text-[#A7A29A] hover:text-[#F16C83] p-1.5 rounded-lg hover:bg-[#35291F] transition-colors"',
    'className={`p-1.5 rounded-lg hover:text-[#F16C83] transition-colors ${isDark ? "text-[#A7A29A] hover:bg-[#35291F]" : "text-[#625B50] hover:bg-[#F0E7D9]"}`}'
)

with open(sp_path, 'w', encoding='utf-8') as f:
    f.write(sp_content)
print("Updated StudentProfile.jsx")

# 3. CareerPrediction.jsx
cp_path = 'frontend/src/pages/CareerPrediction.jsx'
with open(cp_path, 'r', encoding='utf-8') as f:
    cp_content = f.read()

cp_content = cp_content.replace('text-slate-900', 'text-[#202333]')
cp_content = cp_content.replace('text-slate-600', 'text-[#625B50]')
cp_content = cp_content.replace('text-slate-700', 'text-[#202333]')
cp_content = cp_content.replace('text-slate-800', 'text-[#202333]')

with open(cp_path, 'w', encoding='utf-8') as f:
    f.write(cp_content)
print("Updated CareerPrediction.jsx")

# 4. JobCompatibility.jsx
jc_path = 'frontend/src/pages/JobCompatibility.jsx'
with open(jc_path, 'r', encoding='utf-8') as f:
    jc_content = f.read()

jc_content = jc_content.replace('text-slate-900', 'text-[#202333]')
jc_content = jc_content.replace('text-slate-600', 'text-[#625B50]')
jc_content = jc_content.replace('text-slate-700', 'text-[#202333]')
jc_content = jc_content.replace('text-slate-800', 'text-[#202333]')

with open(jc_path, 'w', encoding='utf-8') as f:
    f.write(jc_content)
print("Updated JobCompatibility.jsx")
