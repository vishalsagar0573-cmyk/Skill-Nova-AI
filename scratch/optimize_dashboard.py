import re

file_path = 'frontend/src/pages/Dashboard.jsx'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Section headers with backdrop in light mode
# Overview
content = re.sub(
    r'<div className="flex items-center justify-between px-1">\s*<div>\s*<h2 className={`font-display text-xl font-bold flex items-center gap-2 \${\s*isDark \? \'text-\[#F5F0E8\]\' : \'text-\[#202333\]\'\s*}`}>\s*<Sparkles className={`w-5 h-5 \${\s*isDark \? \'text-\[#D4AF78\]\' : \'text-\[#B58B52\]\'\s*}`} />\s*Career Intelligence Overview\s*</h2>\s*<p className={`text-xs \${\s*isDark \? \'text-\[#B5ADA1\]\' : \'text-\[#625B50\]\'\s*}`}>',
    '''<div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Sparkles className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}`} />
              Career Intelligence Overview
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>''',
    content
)

# Career Analytics
content = re.sub(
    r'<div className="flex items-center justify-between px-1">\s*<div>\s*<h2 className={`font-display text-xl font-bold flex items-center gap-2 \${\s*isDark \? \'text-\[#F5F0E8\]\' : \'text-\[#202333\]\'\s*}`}>\s*<Activity className={`w-5 h-5 \${\s*isDark \? \'text-\[#D4AF78\]\' : \'text-\[#B58B52\]\'\s*}`} />\s*Career Analytics\s*</h2>\s*<p className={`text-xs \${\s*isDark \? \'text-\[#B5ADA1\]\' : \'text-\[#625B50\]\'\s*}`}>',
    '''<div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Activity className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}`} />
              Career Analytics
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>''',
    content
)

# AI Career Insights
content = re.sub(
    r'<div className="flex items-center justify-between px-1">\s*<div>\s*<h2 className={`font-display text-xl font-bold flex items-center gap-2 \${\s*isDark \? \'text-\[#F5F0E8\]\' : \'text-\[#202333\]\'\s*}`}>\s*<Zap className={`w-5 h-5 \${\s*isDark \? \'text-\[#D4AF78\]\' : \'text-\[#B58B52\]\'\s*}`} />\s*AI Career Insights\s*</h2>\s*<p className={`text-xs \${\s*isDark \? \'text-\[#B5ADA1\]\' : \'text-\[#625B50\]\'\s*}`}>',
    '''<div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
            }`}>
              <Zap className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}`} />
              AI Career Insights
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>''',
    content
)

# Career Roadmap
content = re.sub(
    r'<div className="flex items-center justify-between px-1">\s*<div>\s*<h2 className={`font-display text-xl font-bold flex items-center gap-2 \${\s*isDark \? \'text-\[#F5F0E8\]\' : \'text-\[#202333\]\'\s*}`}>\s*<Award className={`w-5 h-5 \${\s*isDark \? \'text-\[#D4AF78\]\' : \'text-\[#B58B52\]\'\s*}`} />\s*Career Roadmap\s*</h2>\s*<p className={`text-xs \${\s*isDark \? \'text-\[#B5ADA1\]\' : \'text-\[#625B50\]\'\s*}`}>',
    '''<div className={`flex items-center justify-between rounded-2xl transition-all ${
          isDark ? 'px-1 mb-1' : 'bg-[#FFFCF6]/90 backdrop-blur-sm border border-[#DCCBB1] shadow-xs px-4 py-2.5 mb-2'
        }`}>
          <div>
            <h2 className={`font-display text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-[#F5F0E8]' : 'text-[#986D32]'
            }`}>
              <Award className={`w-5 h-5 ${isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}`} />
              Career Roadmap
            </h2>
            <p className={`text-xs ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>''',
    content
)

# Roadmap link
content = content.replace(
    "isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#B58B52] hover:text-[#202333]'",
    "isDark ? 'text-[#D4AF78] hover:text-[#F5F0E8]' : 'text-[#986D32] hover:text-[#202333]'"
)

# Welcome badge
content = re.sub(
    r"isDark \s*\?\s*'bg-\[#C6A16A\]/15 text-\[#D4AF78\] border-\[#C6A16A\]/30'\s*:\s*'bg-\[#B58B52\]/15 text-\[#B58B52\] border-\[#B58B52\]/30'",
    "isDark ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' : 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40'",
    content
)

# Pulse dot
content = re.sub(
    r"isDark \? \'bg-\[#C6A16A\]\' : \'bg-\[#B58B52\]\'",
    "isDark ? 'bg-[#C6A16A]' : 'bg-[#986D32]'",
    content
)

# Target icon
content = content.replace(
    "<Target className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#B58B52]'}`} />",
    "<Target className={`w-4 h-4 ${isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'}`} />"
)

# RefreshCw icon
content = content.replace(
    "${refreshing ? 'animate-spin' : ''} ${\n                isDark ? 'text-[#D4AF78]' : 'text-[#B58B52]'\n              }",
    "${refreshing ? 'animate-spin' : ''} ${\n                isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'\n              }"
)

# Selected skill card
content = content.replace(
    ": 'bg-[#B58B52]/15 border-[#B58B52]/50 shadow-sm'",
    ": 'bg-[#986D32]/15 border-[#986D32]/50 shadow-sm'"
)

# Hover border
content = content.replace(
    "hover:border-[#B58B52]/40",
    "hover:border-[#986D32]/40"
)

# Skill title hover
content = content.replace(
    ": 'text-[#202333] group-hover:text-[#B58B52]'",
    ": 'text-[#202333] group-hover:text-[#986D32]'"
)

# Skill high badge
content = re.sub(
    r"isDark \s*\?\s*'bg-\[#C6A16A\]/20 text-\[#D4AF78\] border-\[#C6A16A\]/40'\s*:\s*'bg-\[#B58B52\]/15 text-\[#B58B52\] border-\[#B58B52\]/40'",
    "isDark ? 'bg-[#C6A16A]/20 text-[#D4AF78] border-[#C6A16A]/40' : 'bg-[#986D32]/15 text-[#986D32] border-[#986D32]/40'",
    content
)

# Resource cards in dashboard
content = content.replace(
    ": 'bg-[#F0E7D9] border-[#DCCBB1] hover:border-[#B58B52]/50'",
    ": 'bg-[#FFFCF6] border-[#DCCBB1] hover:border-[#986D32]/50 hover:bg-[#F0E7D9] shadow-xs'"
)

# Resource card skill badge
content = re.sub(
    r"isDark \s*\?\s*'bg-\[#C6A16A\]/15 text-\[#D4AF78\] border-\[#C6A16A\]/30'\s*:\s*'bg-\[#B58B52\]/15 text-\[#B58B52\] border-\[#B58B52\]/30'",
    "isDark ? 'bg-[#C6A16A]/15 text-[#D4AF78] border-[#C6A16A]/30' : 'bg-[#986D32]/10 text-[#986D32] border-[#986D32]/30 font-semibold'",
    content
)

# Resource card layers and launch
content = content.replace(
    "<Layers className={`w-3.5 h-3.5 ${isDark ? 'text-[#C6A16A]' : 'text-[#B58B52]'}`} />",
    "<Layers className={`w-3.5 h-3.5 ${isDark ? 'text-[#C6A16A]' : 'text-[#986D32]'}`} />"
)
content = content.replace(
    "isDark ? 'text-[#D4AF78]' : 'text-[#B58B52]'",
    "isDark ? 'text-[#D4AF78]' : 'text-[#986D32]'"
)

# Action plan table header
content = content.replace(
    ": 'border-[#DCCBB1] text-[#B58B52]'",
    ": 'border-[#DCCBB1] text-[#986D32]'"
)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Successfully optimized Dashboard.jsx')
