import wave,json,subprocess
from pathlib import Path
cuts=json.loads(Path('boundaries.json').read_text())
cards=json.loads(Path('cards.json').read_text())
assert len(cards)==30 and len(cuts)==31 and cuts[0]==0 and all(a<b for a,b in zip(cuts,cuts[1:]))
pads=json.loads(Path('pads.json').read_text()) if Path('pads.json').exists() else [.5 if 2<=i<=11 or 13<=i<=16 else 3 if i==27 else .75 if i in [25,26,28] else 0 for i in range(30)]
assert len(pads)==30 and min(pads)>=0
end=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','voice.wav']))
assert abs(end-cuts[-1])<.05
cuts[-1]=end
out=[0]
with wave.open('voice.wav') as w, wave.open('track.wav','wb') as o:
 assert (w.getnchannels(),w.getframerate(),w.getsampwidth())==(1,24000,2)
 o.setparams(w.getparams())
 for i,pad in enumerate(pads):
  a,b=[round(t*24000) for t in cuts[i:i+2]]
  w.setpos(a);o.writeframes(w.readframes(b-a));o.writeframes(bytes(round(pad*24000)*2))
  out.append(round(o.tell()/24000,5))
assert 60<=out[-1]<=120,out[-1]
Path('cuts.json').write_text(json.dumps(out))
