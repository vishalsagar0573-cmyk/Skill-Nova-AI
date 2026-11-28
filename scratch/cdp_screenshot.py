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

chrome_exe = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
temp_profile = rf'C:\Users\visha\AppData\Local\Temp\chrome_cdp_{time.time_ns()}'
os.makedirs(temp_profile, exist_ok=True)

chrome_proc = subprocess.Popen([
    chrome_exe,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9222',
    f'--user-data-dir={temp_profile}',
    '--window-size=1440,900',
    'about:blank'
])

time.sleep(1.5)

async def capture():
    try:
        # Get target page ws
        with urllib.request.urlopen('http://localhost:9222/json') as r:
            targets = json.loads(r.read().decode())
        ws_url = targets[0]['webSocketDebuggerUrl']
        
        async with websockets.connect(ws_url) as ws:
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
            
            # Navigate to localhost:5173
            await send('Page.navigate', {'url': 'http://localhost:5173/'})
            await asyncio.sleep(1.0)
            
            # Set localStorage
            js = f"""
            localStorage.setItem('token', '{token}');
            localStorage.setItem('skillnova_theme', 'dark');
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
            """
            await send('Runtime.evaluate', {'expression': js})
            
            # Reload so React App initializes with auth token and theme
            await send('Page.navigate', {'url': 'http://localhost:5173/'})
            await asyncio.sleep(2.5) # Wait for API calls & Recharts to render
            
            # Capture screenshot
            res = await send('Page.captureScreenshot', {'format': 'png'})
            img_data = base64.b64decode(res['data'])
            
            out_path = r'C:\Users\visha\.gemini\antigravity\brain\6659bd04-566d-4abb-8b4b-076f7e49075d\screenshots\cdp_dashboard_dark.png'
            with open(out_path, 'wb') as f:
                f.write(img_data)
            print(f"Captured CDP screenshot: {len(img_data)} bytes saved to {out_path}")
            
    finally:
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except Exception:
            chrome_proc.kill()
        shutil.rmtree(temp_profile, ignore_errors=True)

asyncio.run(capture())
