import asyncio
import json
import urllib.request
import subprocess
import os
import shutil
import base64
import sys
import time
import websockets

sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))
from services.auth import create_access_token

token = create_access_token(data={'sub': 'vishalsagar321@gmail.com'})

screenshots_dir = r'C:\Users\visha\.gemini\antigravity\brain\6659bd04-566d-4abb-8b4b-076f7e49075d\screenshots'
os.makedirs(screenshots_dir, exist_ok=True)

chrome_exe = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
temp_profile = rf'C:\Users\visha\AppData\Local\Temp\chrome_cdp_final_{time.time_ns()}'
os.makedirs(temp_profile, exist_ok=True)

port = 9226
chrome_proc = subprocess.Popen([
    chrome_exe,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    f'--remote-debugging-port={port}',
    f'--user-data-dir={temp_profile}',
    '--window-size=1440,960',
    'about:blank'
])

time.sleep(2.5)

pages = [
    ('login', '/login'),
    ('register', '/register'),
    ('dashboard', '/'),
    ('resume_parser', '/profile'),
    ('student_profile', '/student-profile'),
    ('competency_profile', '/competency-profile'),
    ('career_prediction', '/career-prediction'),
    ('job_compatibility', '/job-compatibility'),
    ('skill_gap', '/skill-gap'),
    ('learning_path', '/learning-path')
]

themes = ['dark', 'light']

async def capture_all():
    try:
        # Wait for targets to be available
        targets = []
        for _ in range(10):
            try:
                with urllib.request.urlopen(f'http://localhost:{port}/json') as r:
                    raw = json.loads(r.read().decode())
                    targets = [t for t in raw if t.get('type') == 'page']
                    if targets:
                        break
            except Exception:
                pass
            time.sleep(0.5)

        if not targets:
            raise RuntimeError("No page target found in Chrome")

        ws_url = targets[0]['webSocketDebuggerUrl']
        
        async with websockets.connect(ws_url, max_size=25*1024*1024) as ws:
            msg_id = 1
            async def send(method, params=None):
                nonlocal msg_id
                mid = msg_id
                msg_id += 1
                req = {'id': mid, 'method': method}
                if params:
                    req['params'] = params
                await ws.send(json.dumps(req))
                while True:
                    resp = json.loads(await ws.recv())
                    if resp.get('id') == mid:
                        return resp.get('result', {})

            await send('Page.enable')
            await send('Runtime.enable')

            # Initial navigation to set auth & theme
            await send('Page.navigate', {'url': 'http://localhost:5173/'})
            await asyncio.sleep(1.5)

            for page_name, route in pages:
                for theme in themes:
                    filename = f"final_{page_name}_{theme}.png"
                    
                    # Update localStorage theme & token (clear token for public auth pages)
                    if page_name in ('login', 'register'):
                        token_cmd = "localStorage.removeItem('token');"
                    else:
                        token_cmd = f"localStorage.setItem('token', '{token}');"

                    js = f"""
                    {token_cmd}
                    localStorage.setItem('skillnova_theme', '{theme}');
                    if ('{theme}' === 'dark') {{
                        document.documentElement.classList.add('dark');
                        document.documentElement.classList.remove('light');
                    }} else {{
                        document.documentElement.classList.add('light');
                        document.documentElement.classList.remove('dark');
                    }}
                    """
                    await send('Runtime.evaluate', {'expression': js})
                    
                    # Navigate to target route
                    full_url = f"http://localhost:5173{route}"
                    await send('Page.navigate', {'url': full_url})
                    
                    # Wait for API fetch, charts, and transitions to settle
                    await asyncio.sleep(2.5)

                    # Ensure the proper theme class is applied on root
                    await send('Runtime.evaluate', {'expression': f"document.documentElement.className = '{theme}'"})
                    await asyncio.sleep(0.3)

                    # Capture screenshot
                    res = await send('Page.captureScreenshot', {'format': 'png'})
                    img_data = base64.b64decode(res['data'])
                    
                    out_path = os.path.join(screenshots_dir, filename)
                    with open(out_path, 'wb') as f:
                        f.write(img_data)
                    print(f"Captured: {filename} ({len(img_data)} bytes)")

    finally:
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except Exception:
            chrome_proc.kill()
        shutil.rmtree(temp_profile, ignore_errors=True)

asyncio.run(capture_all())
print("All page screenshots captured successfully via CDP.")
