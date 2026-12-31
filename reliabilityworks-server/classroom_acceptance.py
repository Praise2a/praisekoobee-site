#!/usr/bin/env python3
"""Synthetic secure two-context acceptance using actual simulator, loopback TLS
proxy, durable isolated SQLite and controlled process restart. No live data."""
from pathlib import Path
import os,ssl,sys,tempfile,subprocess,socket,time,urllib.request
ROOT=Path(__file__).resolve().parent
BROWSER=os.environ.get('BROWSER')
if not BROWSER:raise SystemExit('Set BROWSER to the local Chromium executable.')
setup='synthetic-acceptance-key-not-a-real-secret'
with tempfile.TemporaryDirectory(prefix='rw-https-acceptance-') as tmp:
 d=Path(tmp);cert=d/'cert.pem';key=d/'key.pem';logs=d/'server.log';marker=d/'restart.ready';out=d/'browser.log'
 subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost,IP:127.0.0.1','-keyout',str(key),'-out',str(cert)],capture_output=True,check=True)
 with socket.socket() as s:s.bind(('127.0.0.1',0));port=s.getsockname()[1]
 url=f'https://127.0.0.1:{port}/reliabilityworks/'
 env={**os.environ,'RW_TEST_DATA_DIR':tmp,'RW_TEST_CERT':str(cert),'RW_TEST_KEY':str(key),'RW_TEST_PORT':str(port),'RW_TEST_SETUP_KEY':setup,'RW_TEST_LOCAL_HTTPS':'1','RW_TEST_RESTART_MARKER':str(marker),'NODE_EXTRA_CA_CERTS':str(cert)}
 trust=ssl.create_default_context(cafile=str(cert))
 def start():
  with logs.open('ab') as f:p=subprocess.Popen(['node',str(ROOT/'https_test_service.mjs')],env=env,stdout=f,stderr=f)
  for _ in range(100):
   try:
    with urllib.request.urlopen(url+'api/health',context=trust,timeout=1) as r:
     assert r.status==200;return p
   except Exception:
    if p.poll() is not None:raise RuntimeError('Local service failed startup: '+logs.read_text())
    time.sleep(.1)
  p.terminate();raise RuntimeError('Local service startup timed out.')
 def stop(p):
  if p and p.poll() is None:
   p.terminate()
   try:p.wait(timeout=10)
   except subprocess.TimeoutExpired:p.kill();p.wait()
 server=start();browser=None
 try:
  pre=subprocess.run(['node',str(ROOT/'host-check.mjs'),url],env=env,capture_output=True,text=True,check=True)
  print('PASS: trusted synthetic TLS preflight; '+pre.stdout.strip(),flush=True)
  with out.open('wb') as f:browser=subprocess.Popen([sys.executable,str(ROOT/'browser_test.py'),url,BROWSER,setup],env=env,stdout=f,stderr=f)
  deadline=time.monotonic()+100;restarted=False
  while browser.poll() is None and time.monotonic()<deadline:
   if marker.exists() and not restarted:
    stop(server);server=start();marker.with_suffix('.done').write_text('restarted');restarted=True
   time.sleep(.1)
  if browser.poll() is None:browser.terminate();browser.wait(timeout=10);raise RuntimeError('Synthetic browser acceptance timed out.')
  print(out.read_text(),end='',flush=True)
  assert browser.returncode==0 and restarted,'Browser acceptance failed or restart not exercised.'
 finally:
  if browser and browser.poll() is None:browser.terminate();browser.wait(timeout=10)
  stop(server)
