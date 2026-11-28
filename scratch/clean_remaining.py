files = [
    'frontend/src/components/common/ThemeToggle.jsx',
    'frontend/src/pages/CareerPrediction.jsx',
    'frontend/src/pages/CompetencyProfile.jsx',
    'frontend/src/pages/JobCompatibility.jsx',
    'frontend/src/pages/ProfileForm.jsx',
    'frontend/src/pages/StudentProfile.jsx',
]

for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    content = content.replace('bg-[#E5D8C5] border-[#D8C7B0]', 'bg-[#F0E7D9] border-[#DCCBB1]')
    content = content.replace('bg-[#E5D8C5] text-[#625F58]', 'bg-[#F0E7D9] text-[#625B50]')
    content = content.replace('hover:bg-[#E5D8C5]', 'hover:bg-[#F0E7D9]')
    content = content.replace('to-[#F1EBE1]', 'to-[#F0E7D9]')
    content = content.replace("'#E5D8C5'", "'#DCCBB1'")
    content = content.replace('#E5D8C5', '#DCCBB1')
    content = content.replace('#F1EBE1 background', '#F0E7D9 background')
    content = content.replace('#F1EBE1', '#F0E7D9')
    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

print('Cleaned successfully!')
