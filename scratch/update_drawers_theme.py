import re

# Update EvidenceDrawer.jsx
path_ed = 'frontend/src/components/learning_path/EvidenceDrawer.jsx'
with open(path_ed, 'r', encoding='utf-8') as f:
    ed = f.read()

if "useTheme" not in ed:
    ed = ed.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect } from 'react';\nimport { useTheme } from '../../context/ThemeContext';")
    ed = ed.replace("export default function EvidenceDrawer({ isOpen, onClose, targetItem, onSuccess }) {", "export default function EvidenceDrawer({ isOpen, onClose, targetItem, onSuccess }) {\n  const { isDark } = useTheme();")

ed = ed.replace(
    'className="w-screen max-w-md bg-[#171717] border-l border-[#B88952]/30 shadow-2xl flex flex-col justify-between text-[#F3EBDD]"',
    'className={`w-screen max-w-md shadow-2xl flex flex-col justify-between ${isDark ? "bg-[#171717] border-l border-[#B88952]/30 text-[#F5F0E8]" : "bg-[#FFFFFF] border-l border-[#E5D8C5] text-[#202333]"}`}'
)

ed = ed.replace(
    'bg-[#222222]/80',
    '${isDark ? "bg-[#252525]" : "bg-[#F1EBE1]"}'
)
ed = ed.replace(
    'bg-[#111111]',
    '${isDark ? "bg-[#111111]" : "bg-[#F8F4EC]"}'
)

with open(path_ed, 'w', encoding='utf-8') as f:
    f.write(ed)

# Update MentorReviewQueue.jsx
path_mq = 'frontend/src/components/learning_path/MentorReviewQueue.jsx'
with open(path_mq, 'r', encoding='utf-8') as f:
    mq = f.read()

if "useTheme" not in mq:
    mq = mq.replace("import React, { useState, useEffect, useContext } from 'react';", "import React, { useState, useEffect, useContext } from 'react';\nimport { useTheme } from '../../context/ThemeContext';")
    mq = mq.replace("export default function MentorReviewQueue({ isOpen, onClose, onReviewComplete }) {", "export default function MentorReviewQueue({ isOpen, onClose, onReviewComplete }) {\n  const { isDark } = useTheme();")

mq = mq.replace(
    'className="w-screen max-w-2xl bg-[#171717] border-l border-[#B88952]/30 shadow-2xl flex flex-col justify-between text-[#F3EBDD]"',
    'className={`w-screen max-w-2xl shadow-2xl flex flex-col justify-between ${isDark ? "bg-[#171717] border-l border-[#B88952]/30 text-[#F5F0E8]" : "bg-[#FFFFFF] border-l border-[#E5D8C5] text-[#202333]"}`}'
)

with open(path_mq, 'w', encoding='utf-8') as f:
    f.write(mq)

print("Updated drawers successfully")
