"""Render the actual 3D mill model once per shift lighting state, without a busy UI frame loop."""
import os,base64,io
from pathlib import Path
from PIL import Image,ImageStat
from playwright.sync_api import sync_playwright
base=os.getenv('SITE_URL','http://127.0.0.1:8778').rstrip('/')
prefix=os.getenv('LIGHT_SCREENSHOT_PREFIX')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':960,'height':500})
 # A test-only page; the imports below are the production 3D renderer and geometry.
 url=base+'/lighting-model-test'
 page.route(url,lambda route:route.fulfill(content_type='text/html',body='''<!doctype html><html><head><script type="importmap">{"imports":{"three":"/lean-games/vendor/three/three.module.min.js","three/addons/":"/lean-games/vendor/three/addons/"}}</script></head><body style="margin:0"></body></html>'''))
 page.goto(url)
 page.evaluate('''async()=>{
  const T=await import('three'),{makeMill}=await import('/lean-games/doe-lab/mill-scene.js');
  const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
  renderer.setSize(900,465);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.01;renderer.shadowMap.enabled=false;
  document.body.append(renderer.domElement);
  const camera=new T.PerspectiveCamera(46,900/465,.05,134);camera.position.set(6.51,8.42,28.37);camera.lookAt(6.51,1.91,-.92);
  const mill=makeMill(scene,renderer,true,{enhanced:true});
  const stations={uncoiler:[-10.89,1.45],forming:[-7.65,1.62],welder:[-1.47,1.32],squeeze:[2.49,1.56],annealer:[5.791,1.55],cooling:[9.57,1.56],saw:[10.154,1.505],lathe:[14.131,1.441],coating:[21.45,1.41],inspection:[23.5,1.27],bench:[19.52,-2.94],lab:[26.20,-2.94]};
  window.sampleShift=(h)=>{
   const state={lightingHour:h,lightingWeather:'Clear',station:'plant',stations,responders:[],running:false,unsafe:false,values:{},enhancedCrew:true};
   mill.update(state);mill.animate(0,0,state);renderer.render(scene,camera);
   return renderer.domElement.toDataURL('image/png');
  };
 }''')
 means=[]
 for h,key in [(7,'day'),(19,'night')]:
  print('rendering 3D interior',key,flush=True)
  data=page.evaluate('(h)=>sampleShift(h)',h)
  raw=base64.b64decode(data.split(',',1)[1]);im=Image.open(io.BytesIO(raw)).convert('L');means.append(ImageStat.Stat(im).mean[0])
  if prefix:Path(prefix+'-'+key+'-interior.png').write_bytes(raw)
 assert means[0]>means[1]*1.09 and means[1]>means[0]*.25,means
 print('PASS: actual full-facility 3D lighting, day/night luminance',means,flush=True)
 # Confirm the production yard uses the final moonlight and lamps at night.
 page.goto(url)
 page.evaluate('''async()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,options){return original.call(this,kind,kind==='webgl2'||kind==='webgl'?{...options,preserveDrawingBuffer:true}:options)};
  const {grounds}=await import('/lean-games/plant-manager/grounds.js');
  const host=document.createElement('div');host.style.cssText='width:900px;height:465px;position:relative';document.body.append(host);
  const yard=grounds(host,()=>{});yard.view(11);
  window.sampleYard=h=>{yard.draw(0,h,false,120,false,false,false,{weather:'Clear',coilStock:350,receiving:false,shipping:false});return host.querySelector('canvas').toDataURL('image/png')};
 }''')
 yardmeans=[]
 for h,key in [(7,'day'),(19,'night')]:
  print('rendering 3D yard',key,flush=True)
  raw=base64.b64decode(page.evaluate('(h)=>sampleYard(h)',h).split(',',1)[1]);im=Image.open(io.BytesIO(raw)).convert('L');yardmeans.append(ImageStat.Stat(im).mean[0])
  if prefix:Path(prefix+'-'+key+'-yard-final.png').write_bytes(raw)
 assert yardmeans[0]>yardmeans[1]*1.45 and yardmeans[1]>8,yardmeans
 print('PASS: final moonlit yard contrast',yardmeans,flush=True)
 b.close()
