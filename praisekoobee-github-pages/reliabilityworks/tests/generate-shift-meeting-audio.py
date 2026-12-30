"""Build locally recorded synthetic narration banks; requires libflite and FFmpeg."""
import ctypes as C,json,subprocess,tempfile,wave,array,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
phrases=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {recordingPhrases} from './shift-meeting-dialogue.mjs'; console.log(JSON.stringify(recordingPhrases()))"],cwd=root))
output=root/'meeting-audio';output.mkdir(exist_ok=True)
lib=C.CDLL('libflite.so.1');lib.flite_init()
lib.flite_text_to_speech.argtypes=[C.c_char_p,C.c_void_p,C.c_char_p];lib.flite_text_to_speech.restype=C.c_float
manifest=[]
profiles=(('rms',1),('slt',1),('awb',1),('kal16',1),('slt',.94),('rms',1.12),('kal16',.88),('slt',1.1),('awb',.9),('rms',.89),('awb',1.13))
for index,(voice,playback_rate) in enumerate(profiles):
 libvoice=C.CDLL('libflite_cmu_us_'+voice+'.so.1')
 register=getattr(libvoice,'register_cmu_us_'+voice);register.argtypes=[C.c_char_p];register.restype=C.c_void_p
 v=register(None);bank={};cursor=0;pcm=array.array('h')
 with tempfile.TemporaryDirectory() as tmp:
  for text in phrases[index]:
   wav=pathlib.Path(tmp)/'phrase.wav'
   assert lib.flite_text_to_speech(text.encode(),v,str(wav).encode())>0
   with wave.open(str(wav)) as audio:
    assert audio.getnchannels()==1 and audio.getsampwidth()==2
    rate=audio.getframerate();samples=array.array('h',audio.readframes(audio.getnframes()))
   peak=max(abs(x) for x in samples);threshold=max(120,int(peak*.016))
   audible=[i for i,x in enumerate(samples) if abs(x)>=threshold]
   if audible:samples=samples[max(0,audible[0]-int(rate*.022)):min(len(samples),audible[-1]+int(rate*.045))]
   assert rate==16000
   gain=min(2.7,23500/max(1,max(abs(x) for x in samples)))
   samples=array.array('h',(max(-32768,min(32767,int(x*gain))) for x in samples))
   bank[text]=[round(cursor/rate,6),round(len(samples)/rate,6)]
   pcm.extend(samples);cursor+=len(samples);pcm.extend([0]*640);cursor+=640
  with wave.open(str(pathlib.Path(tmp)/'bank.wav'),'wb') as audio:
   audio.setnchannels(1);audio.setsampwidth(2);audio.setframerate(16000);audio.writeframes(pcm.tobytes())
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(pathlib.Path(tmp)/'bank.wav'),'-c:a','libmp3lame','-b:a','40k',str(output/f'voice-{index}.mp3')],check=True)
 manifest.append({'file':f'voice-{index}.mp3','rate':playback_rate,'clips':bank})
 print(index,voice,len(bank),round(cursor/16000,1),'seconds',flush=True)
(output/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+'\n')
