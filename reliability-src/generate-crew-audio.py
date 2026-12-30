"""Rebuild original simulator dialogue assets. FFmpeg built with libflite required."""
from pathlib import Path
import json, re, subprocess, tempfile, wave, audioop
ROOT=Path(__file__).resolve().parents[1]
LAB=ROOT/'praisekoobee-github-pages/lean-games/reliability-lab'
OUT=LAB/'crew-calls'
OUT.mkdir(exist_ok=True)
# Match the existing model's eight assets, not hypothetical future failures.
source=(LAB/'lab.js').read_text()
rows=re.findall(r"^ \['(.*?)','(.*?)','(.*?)',([\d.]+),(\d+),(\d+),(\d+),(\d+),(\d+),'(.*?)','(.*?)','(.*?)','(.*?)'\]",source,re.M)
assert len(rows)==8,rows
names=['Alex','Jordan','Morgan','Sam','Avery','Cameron','Riley','Taylor']
voices=['awb','kal16','awb','kal16','awb','kal16','awb','kal16']
manifest={}
def render_line(text,voice,tmp):
    p=tmp/'line.txt';p.write_text(text)
    wav=tmp/'line.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'flite=textfile={p}:voice={voice}','-ar','16000','-ac','1','-c:a','pcm_s16le',str(wav)],check=True)
    with wave.open(str(wav),'rb') as r: data=r.readframes(r.getnframes())
    # Keep questions and replies at similar, intelligible voice levels.
    peak=audioop.max(data,2)
    if peak: data=audioop.mul(data,2,24500/peak)
    return data
with tempfile.TemporaryDirectory(prefix='crew-voice-') as d:
    tmp=Path(d)
    for row,operator,ov in zip(rows,names,voices):
        name,mode,cam,b,eta,repair,fail,pm,loss,effect,cause,prevent,detect=row
        turns={
          'fault': [
            ('Manager · David','rms',f'What happened at the {name.lower()}?'),
            (operator+' · Operator',ov,f'{mode}. {effect} The line is stopped.'),
            ('Manager · David','rms','What might have caused it?'),
            (operator+' · Operator',ov,f'{cause} is a possible cause. We need {detect.lower()} to confirm.'),
            ('Manager · David','rms','What is the expected impact?'),
            (operator+' · Operator',ov,f'A standard corrective repair takes {repair} hours and costs {fail} dollars, plus {loss} dollars per hour of lost contribution.'),
            ('Manager · David','rms','Can we restart yet?'),
            (operator+' · Operator',ov,'Not until authorized maintenance verifies the repair, safety clearance and product readiness.')
          ],
          'routine': [
            ('Supervisor · Maya','slt',f'How is the {name.lower()} doing?'),
            (operator+' · Operator',ov,'No active breakdown is recorded right now.'),
            ('Supervisor · Maya','slt','What failure should we watch for?'),
            (operator+' · Operator',ov,f'{mode}. {effect}'),
            ('Supervisor · Maya','slt','How do we check for it?'),
            (operator+' · Operator',ov,f'Check {detect.lower()} using the approved procedure.'),
            ('Supervisor · Maya','slt','How can we prevent it?'),
            (operator+' · Operator',ov,f'{prevent}. Compare the maintenance options using the life data.')
          ]
        }
        manifest[cam]={}
        for state,lines in turns.items():
            samples=bytearray(); cues=[]
            for speaker,voice,text in lines:
                cues.append({'start':round(len(samples)/32000,3),'speaker':speaker,'text':text})
                samples+=render_line(text,voice,tmp);samples+=bytes(8000)
            wav=tmp/'clip.wav'
            with wave.open(str(wav),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(samples)
            file=f'{cam}-{state}.mp3'
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-c:a','libmp3lame','-b:a','24k','-ar','16000','-ac','1',str(OUT/file)],check=True)
            manifest[cam][state]={'file':file,'duration':round(len(samples)/32000,3),'cues':cues}
            print(file,manifest[cam][state]['duration'],(OUT/file).stat().st_size,flush=True)
(LAB/'crew-dialogue.js').write_text('/* Original, locally synthesized voice scenes. Cues follow the recorded PCM before MP3 encoding. */\nwindow.RelCrewDialogue='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n')
