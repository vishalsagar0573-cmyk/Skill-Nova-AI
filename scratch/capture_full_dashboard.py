import subprocess
import os
import shutil
import sys

sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))
from services.auth import create_access_token

token = create_access_token(data={'sub': 'vishalsagar321@gmail.com'})

screenshots_dir = r'C:\Users\visha\OneDrive\Desktop\mp\scratch\full_shots'
os.makedirs(screenshots_dir, exist_ok=True)
chrome_exe = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
temp_dir = r'C:\Users\visha\AppData\Local\Temp'

# Take full page screenshots or scrolled screenshots to inspect all sections
for theme in ['dark', 'light']:
    filename = f"dashboard_full_{theme}.png"
    helper_url = f"http://localhost:5173/auth-helper.html?token={token}&theme={theme}&target=/"
    temp_profile = os.path.join(temp_dir, f"chrome_prof_full_{theme}")
    if os.path.exists(temp_profile):
        shutil.rmtree(temp_profile, ignore_errors=True)
    temp_out = os.path.join(temp_dir, filename)
    
    cmd = [
        chrome_exe,
        '--headless=new',
        '--no-sandbox',
        f'--user-data-dir={temp_profile}',
        '--virtual-time-budget=6000',
        '--run-all-compositor-stages-before-draw',
        '--window-size=1440,2400',  # Tall viewport to see all sections
        f'--screenshot={temp_out}',
        helper_url
    ]
    
    subprocess.run(cmd, capture_output=True, text=True)
    if os.path.exists(temp_out):
        final_out = os.path.join(screenshots_dir, filename)
        shutil.copy2(temp_out, final_out)
        print(f"Captured full: {filename} ({os.path.getsize(final_out)} bytes)")
