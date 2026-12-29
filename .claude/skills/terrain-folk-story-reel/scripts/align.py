from voice import *
import numpy as np
import scipy.ndimage as nd
src,wav,target=sys.argv[1:4]
phrases=[s.strip() for s in pathlib.Path(src).read_text().strip().replace('\n','|').split('|')]
pronunciation = 'English pronunciation (word stress, proper names, numbers, swallowed syllables or missing phrases)' if ENGLISH else 'Thai pronunciation (tones, vowels, final consonants, swallowed syllables or missing phrases)'
prompt='Listen carefully for any errors in '+pronunciation+', unnatural pauses or glitches. Compare against the given transcript. Return JSON {"errors":"describe actual errors with precise times, or OK", "tone":"voice description", "start":[onset time IN DECIMAL SECONDS for each phrase in order, e.g. 0.15, 1.24, 2.33, 3.7]}. Never write minutes.seconds. Exactly '+str(len(phrases))+' times. Each | is a caption boundary, not a pause.\n'+' | '.join(phrases)
mp3=subprocess.check_output(['ffmpeg','-v','error','-i',wav,'-ac','1','-ar','24000','-b:a','96k','-f','mp3','-'])
p=pathlib.Path(target+'.proof.json')
if p.exists() or pathlib.Path(target).exists(): raise SystemExit('Use a new cue file for each take.')
if not p.exists():
 r=ask('gemini-flash-latest',[dict(text=prompt),dict(inlineData=dict(mimeType='audio/mpeg',data=base64.b64encode(mp3).decode()))],{'responseMimeType':'application/json'})
 p.write_text(r['text'])
d=json.loads(p.read_text());print(d['errors'],d['tone'],len(d['start']),len(phrases))
with wave.open(wav,'rb') as w:
 rate=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
u=rate//100;a=a[:len(a)//u*u];rms=np.sqrt((a.reshape(-1,u)**2).mean(1))
t=np.arange(len(rms))*.01
v=nd.gaussian_filter1d(np.minimum(1,rms/.02),2)
starts=[]
assert len(phrases)==len(d['start'])
for i,(s,m) in enumerate(zip(phrases,d['start'])):
 m=float(m)
 n=t[np.argmin((np.square((t-m)/.20)+2*v-.35*np.roll(v,-7))+(t<((starts[-1]+.26) if i else 0))*1e5)]
 print(i,round(m,2),round(n,2),s);starts.append(round(float(n),2))
if starts[-1]>=len(a)/rate-.18: raise SystemExit('Last cue starts at or after the voice tail. Review by ear and move it earlier.')
pathlib.Path(target).write_text(json.dumps(list(zip(starts,phrases)),ensure_ascii=False,indent=1))
