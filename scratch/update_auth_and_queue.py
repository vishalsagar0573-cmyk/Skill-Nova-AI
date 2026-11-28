import re

# 1. Login.jsx
login_path = 'frontend/src/pages/Login.jsx'
with open(login_path, 'r', encoding='utf-8') as f:
    login = f.read()

# Category Pill Badge
login = login.replace(
    '''          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#986D32]/10 border border-[#986D32]/30 text-[#986D32] dark:bg-[#B88952]/15 dark:border-[#B88952]/30 dark:text-[#D4AF78] shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#986D32] dark:text-[#D4AF78]" />
            <span>AI-Powered Career Intelligence</span>
          </div>''',
    '''          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#7E5824]/10 border border-[#7E5824]/30 text-[#7E5824] dark:bg-[#B88952]/15 dark:border-[#B88952]/30 dark:text-[#D4AF78] shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#7E5824] dark:text-[#D4AF78]" />
            <span>AI-Powered Career Intelligence</span>
          </div>'''
)

# Hero Headline Gradient
login = login.replace(
    '''            <span className="bg-gradient-to-r from-[#986D32] via-[#7E5824] to-[#986D32] dark:from-[#D4AF78] dark:via-[#F3EBDD] dark:to-[#B88952] bg-clip-text text-transparent">
              Land Opportunities.
            </span>''',
    '''            <span className="bg-gradient-to-r from-[#7E5824] via-[#76501F] to-[#7E5824] dark:from-[#D4AF78] dark:via-[#F3EBDD] dark:to-[#B88952] bg-clip-text text-transparent font-black">
              Land Opportunities.
            </span>'''
)

# Links
login = login.replace(
    "isDark ? 'text-[#D4AF78] hover:text-[#F3EBDD]' : 'text-[#986D32] hover:text-[#202333]'",
    "isDark ? 'text-[#D4AF78] hover:text-[#F3EBDD]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'"
)

with open(login_path, 'w', encoding='utf-8') as f:
    f.write(login)
print("Updated Login.jsx")

# 2. Register.jsx
reg_path = 'frontend/src/pages/Register.jsx'
with open(reg_path, 'r', encoding='utf-8') as f:
    reg = f.read()

# Category Pill Badge
reg = reg.replace(
    '''          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#986D32]/10 border border-[#986D32]/30 text-[#986D32] dark:bg-[#B88952]/15 dark:border-[#B88952]/30 dark:text-[#D4AF78] shadow-sm">
            <Rocket className="w-3.5 h-3.5 text-[#986D32] dark:text-[#D4AF78]" />
            <span>Accelerate Your Career Placement</span>
          </div>''',
    '''          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#7E5824]/10 border border-[#7E5824]/30 text-[#7E5824] dark:bg-[#B88952]/15 dark:border-[#B88952]/30 dark:text-[#D4AF78] shadow-sm">
            <Rocket className="w-3.5 h-3.5 text-[#7E5824] dark:text-[#D4AF78]" />
            <span>Accelerate Your Career Placement</span>
          </div>'''
)

# Hero Headline Gradient
reg = reg.replace(
    '''            <span className="bg-gradient-to-r from-[#986D32] via-[#7E5824] to-[#986D32] dark:from-[#D4AF78] dark:via-[#F3EBDD] dark:to-[#B88952] bg-clip-text text-transparent">
              Get Hired.
            </span>''',
    '''            <span className="bg-gradient-to-r from-[#7E5824] via-[#76501F] to-[#7E5824] dark:from-[#D4AF78] dark:via-[#F3EBDD] dark:to-[#B88952] bg-clip-text text-transparent font-black">
              Get Hired.
            </span>'''
)

# Links
reg = reg.replace(
    "isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'",
    "isDark ? 'text-[#D4AF78]' : 'text-[#7E5824] font-semibold'"
)
reg = reg.replace(
    "isDark ? 'text-[#D4AF78] hover:text-[#F3EBDD]' : 'text-[#986D32] hover:text-[#202333]'",
    "isDark ? 'text-[#D4AF78] hover:text-[#F3EBDD]' : 'text-[#7E5824] hover:text-[#202333] font-semibold'"
)

with open(reg_path, 'w', encoding='utf-8') as f:
    f.write(reg)
print("Updated Register.jsx")

# 3. PublicLayout.jsx
pl_path = 'frontend/src/components/layout/PublicLayout.jsx'
with open(pl_path, 'r', encoding='utf-8') as f:
    pl = f.read()

pl = pl.replace(
    ": 'bg-[#986D32]/10 text-[#986D32] border-[#DCCBB1] shadow-sm'",
    ": 'bg-[#7E5824]/10 text-[#7E5824] border-[#DCCBB1] shadow-sm font-bold'"
)

with open(pl_path, 'w', encoding='utf-8') as f:
    f.write(pl)
print("Updated PublicLayout.jsx")

# 4. MentorReviewQueue.jsx
mrq_path = 'frontend/src/components/learning_path/MentorReviewQueue.jsx'
with open(mrq_path, 'r', encoding='utf-8') as f:
    mrq = f.read()

mrq = mrq.replace(
    '<Shield className="w-4 h-4 text-[#D4AF78]" />',
    '<Shield className={`w-4 h-4 ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`} />'
)
mrq = mrq.replace(
    '<span className="text-[10px] font-extrabold uppercase tracking-widest text-[#D4AF78]">',
    '<span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}>'
)
mrq = mrq.replace(
    '<span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#B88952]/20 text-[#D4AF78] border border-[#B88952]/40">',
    '<span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${isDark ? "bg-[#B88952]/20 text-[#D4AF78] border-[#B88952]/40" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}'
)
mrq = mrq.replace(
    '<div className="w-8 h-8 rounded-xl bg-[#B88952]/20 border border-[#D4AF78]/30 flex items-center justify-center text-[#D4AF78] text-xs font-bold font-display">',
    '<div className={`w-8 h-8 rounded-xl border flex items-center justify-center text-xs font-bold font-display ${isDark ? "bg-[#B88952]/20 border-[#D4AF78]/30 text-[#D4AF78]" : "bg-[#7E5824]/10 border-[#7E5824]/30 text-[#7E5824]"}`}'
)
mrq = mrq.replace(
    '<span className="text-[#D4AF78] font-semibold">',
    '<span className={`font-semibold ${isDark ? "text-[#D4AF78]" : "text-[#7E5824]"}`}'
)

with open(mrq_path, 'w', encoding='utf-8') as f:
    f.write(mrq)
print("Updated MentorReviewQueue.jsx")
