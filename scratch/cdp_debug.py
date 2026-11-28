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
temp_profile = rf'C:\Users\visha\AppData\Local\Temp\chrome_cdp_debug_{time.time_ns()}'
os.makedirs(temp_profile, exist_ok=True)

chrome_proc = subprocess.Popen([
    chrome_exe,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9223',
    f'--user-data-dir={temp_profile}',
    '--window-size=1440,900',
    'about:blank'
])

time.sleep(1.5)

async def capture():
    try:
        with urllib.request.urlopen('http://localhost:9223/json') as r:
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
                    if resp.get('method') == 'Runtime.consoleAPICalled':
                        print("[BROWSER CONSOLE]", resp['params'].get('type'), [arg.get('value') for arg in resp['params'].get('args', [])])
                    elif resp.get('method') == 'Runtime.exceptionThrown':
                        print("[BROWSER EXCEPTION]", resp['params']['exceptionDetails'].get('text'), resp['params']['exceptionDetails'].get('exception', {}).get('description'))
                    if resp.get('id') == mid:
                        return resp.get('result', {})

            await send('Page.enable')
            await send('Runtime.enable')
            
            # Navigate to localhost:5173
            await send('Page.navigate', {'url': 'http://localhost:5173/'})
            await asyncio.sleep(2.0)
            
            # Set localStorage
            js = f"""
            localStorage.setItem('token', '{token}');
            localStorage.setItem('skillnova_theme', 'dark');
            document.documentElement.classList.add('dark');
            """
            await send('Runtime.evaluate', {'expression': js})
            
            # Navigate again
            await send('Page.navigate', {'url': 'http://localhost:5173/'})
            await asyncio.sleep(3.0)
            
            # Check what's in the DOM
            eval_res = await send('Runtime.evaluate', {'expression': 'document.body.innerHTML'})
            html = eval_res.get('result', {}).get('value', '')
            print("Rendered body innerHTML length:", len(html))
            print("Rendered body snippet:", html[:300])
            
    finally:
        chrome_proc.terminate()
        try:
            chrome_proc.wait(timeout=3)
        except Exception:
            chrome_proc.kill()
        shutil.rmtree(temp_profile, ignore_errors=True)

asyncio.run(capture())
