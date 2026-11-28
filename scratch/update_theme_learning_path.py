import re

path = 'frontend/src/components/learning_path/SimpleLearningPath.jsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace hardcoded dark in step evidence
content = content.replace(
    "'bg-[#222222]/80 text-slate-600 dark:text-[#DCCDB8] border-[#B88952]/25 hover:text-[#F3EBDD] hover:bg-[#B88952]/15'",
    "isDark ? 'bg-[#252525] text-[#DCCDB8] border-[rgba(198,161,106,0.25)] hover:text-[#F5F0E8] hover:bg-[#35291F]' : 'bg-[#F1EBE1] text-[#625F58] border-[#E5D8C5] hover:text-[#202333] hover:bg-[#EAE2D5]'"
)

# Replace hardcoded capstone default button
content = content.replace(
    ": 'bg-[#222222] hover:bg-[#2a2a2a] text-slate-900 dark:text-[#F3EBDD] border border-[#B88952]/30'",
    ": isDark ? 'bg-[#252525] hover:bg-[#303030] text-[#F5F0E8] border-[rgba(198,161,106,0.3)]' : 'bg-[#F1EBE1] hover:bg-[#EAE2D5] text-[#202333] border-[#E5D8C5]'"
)

# Replace supplementaries card
content = content.replace(
    'className="p-3 rounded-xl bg-[#222222]/60 border border-[#B88952]/20 flex items-center justify-between gap-3 text-xs"',
    "className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${isDark ? 'bg-[#252525]/60 border-[rgba(198,161,106,0.2)]' : 'bg-[#F8F4EC] border-[#E5D8C5]'}`}"
)

# Replace capstone deliverables items
content = content.replace(
    'className="p-3 rounded-xl bg-[#222222]/60 border border-[#B88952]/20 flex items-start gap-2.5 text-xs text-slate-800 dark:text-[#F3EBDD]"',
    "className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs text-text-main ${isDark ? 'bg-[#252525]/60 border-[rgba(198,161,106,0.2)]' : 'bg-[#F8F4EC] border-[#E5D8C5]'}`}"
)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Updated SimpleLearningPath.jsx successfully')
