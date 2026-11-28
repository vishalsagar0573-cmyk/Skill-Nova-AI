import os
from PIL import Image, ImageStat

screenshots_dir = r'C:\Users\visha\.gemini\antigravity\brain\6659bd04-566d-4abb-8b4b-076f7e49075d\screenshots'

files = [
    'final_dashboard_dark.png',
    'final_dashboard_light.png',
    'final_resume_parser_dark.png',
    'final_resume_parser_light.png',
    'final_competency_profile_dark.png',
    'final_competency_profile_light.png',
    'final_skill_gap_dark.png',
    'final_skill_gap_light.png',
    'final_career_prediction_dark.png',
    'final_career_prediction_light.png'
]

print("=== IMAGE VERIFICATION REPORT ===")
for f in files:
    p = os.path.join(screenshots_dir, f)
    im = Image.open(p).convert('RGB')
    stat = ImageStat.Stat(im)
    avg_r, avg_g, avg_b = stat.mean[:3]
    avg_lum = 0.299 * avg_r + 0.587 * avg_g + 0.114 * avg_b
    std_dev = stat.stddev
    avg_std = sum(std_dev[:3]) / 3
    print(f"{f:35} | Mean RGB: ({avg_r:5.1f}, {avg_g:5.1f}, {avg_b:5.1f}) | Lum: {avg_lum:5.1f} | Dynamic Range (StdDev): {avg_std:5.1f}")
