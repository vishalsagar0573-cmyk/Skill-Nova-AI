import subprocess
import os
import shutil

chrome_exe = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
temp_profile = r'C:\Users\visha\AppData\Local\Temp\prof_debug_page'
if os.path.exists(temp_profile):
    shutil.rmtree(temp_profile, ignore_errors=True)

# Run chrome with --dump-dom on localhost:5173/
cmd = [
    chrome_exe,
    '--headless=new',
    '--no-sandbox',
    f'--user-data-dir={temp_profile}',
    '--dump-dom',
    'http://localhost:5173/'
]
res = subprocess.run(cmd, capture_output=True, text=True)

with open(r'C:\Users\visha\AppData\Local\Temp\dumped_dom.html', 'w', encoding='utf-8') as f:
    f.write(res.stdout)

print("Dumped DOM length:", len(res.stdout))
if '<div id="root">' in res.stdout:
    root_part = res.stdout.split('<div id="root">')[1][:500]
    print("Root content starts with:\n", root_part)
