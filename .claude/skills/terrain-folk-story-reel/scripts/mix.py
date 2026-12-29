"""Synthesize incidental music, charge tones and spot effects. Unbroken mono voice at 1x."""
import sys,subprocess,json,math,re
import numpy as np
from scipy.signal import butter,sosfilt
from pathlib import Path
name,marks,wav,vid,out=sys.argv[1:]
sr=48000; tau=2*np.pi
sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',vid]))
voice=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',wav,'-ar','48000','-ac','1','-f','f32le','-']),'<f4')
n=round(sec*sr);assert len(voice)<n
times=[q[0] for q in json.load(open(marks))]
def measure(a):
 p=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar','48000','-ac',str(a.shape[1]),'-i','-','-af','ebur128','-f','null','-'],input=a.astype('f4').tobytes(),stderr=subprocess.PIPE,check=True)
 return float(re.findall(r'I:\s*(-?[0-9.]+) LUFS',p.stderr.decode())[-1])
def db(x):return 10**(x/20)
def tick(d):return np.arange(round(d*sr),dtype='f4')/sr
rng=np.random.default_rng(748)
music=np.zeros((n,2),'f4')
fx=music.copy()
def put(buf,t,s,pan=0):
 i=round(t*sr);j=min(n,i+len(s))
 if j>i:buf[i:j]+=s[:j-i,None]*np.sqrt([1-pan,1+pan])
def bell(f,d,decay,atk=.007):
 t=tick(d);p=t*tau*f
 return (np.sin(p)+.33*np.sin(2.003*p)*np.exp(-t*3)+.12*np.sin(3.009*p+.21)*np.exp(-t*7))*(1-np.exp(-t/atk))*np.exp(-decay*t)*np.clip((d-t)*12,0,1)
def freq(m):return 440*2**((m-69)/12)
folk=name=='nan';beat=60/(83 if folk else 104 if name=='sg' else 95)
chords=[[50,57,62,66,69,76],[45,52,57,61,64,71],[47,54,59,62,66,73],[43,50,55,59,62,69]]
for i,now in enumerate(np.arange(0,sec,4*beat)):
 c=chords[(i+int(name=='bali'))%4];u=tick(beat*5)
 for k in [1,2,3,4]:
    f=freq(c[k]);pad=np.sin(u*tau*f+.07*k*np.sin(3*u))+.55*np.sin(u*tau*(f+.58))
    put(music,now,pad*np.sin(u*np.pi/(beat*5))**2*.066,(k-2.5)*.32)
 put(music,now,bell(freq(c[0]-12),beat*4,1.32,.05)*.4)
 for j,k in enumerate(([2,4,-1,3,5,-1,4,-1],[3,-1,4,2,-1,5,-1,4],[1,3,4,-1,5,3,-1,2],[2,-1,3,4,-1,-1,2,-1])[i%4]):
    if k<0 or (folk and i%3==1 and j>3):continue
    f=freq(c[k]+(12 if folk or k<2 else 0));v=bell(f,1.46,3.1,.005)
    put(music,now+j*beat/2,v*(.17 if j else .28),(-1)**j*.37)
    put(music,now+(j*.5+.75)*beat,v*.045,(-1)**(j+1)*.55)
 if not folk:
    for b in [0,2,3.5]:
        t=tick(.34);put(music,now+b*beat,np.sin(340*t-3*np.exp(-t*53))*np.exp(-t*18)*.31)
def air(start,d,hz,gain,mod=1):
 t=tick(d);w=sosfilt(butter(2,hz,fs=sr,btype='band',output='sos'),rng.normal(size=len(t))).astype('f')
 put(fx,start,w/w.std()*np.sin(np.pi*t/d)**1.5*gain*(.8+.2*np.cos(t*mod)),.2)
def pop(at,sh=1):
 t=tick(.32);put(fx,at,.069*np.exp(-t*19)*np.sin(tau*sh*(t*482+3.5*np.exp(-t*59)))*(1-np.exp(-t*900)))
if folk:
 air(.14,4,[220,1350],.009);air(5,16,[190,740],.007);air(32,13,[250,1650],.005)
 for q in [4,7,10,13,18,26,34,36,43,50,58,60,69,70,72]:pop(times[q],rng.uniform(.83,1.4))
 air(times[47],3,[390,4500],.014);air(times[52],11,[820,7600],.011,3)
 for i in range(95):pop(rng.uniform(times[53],times[60]),rng.uniform(.5,1.27)) if i<6 else put(fx,rng.uniform(times[53],times[60]),bell(rng.uniform(720,2720),.065,80)*.011)
 for a in np.arange(times[64],times[68],.69):pop(a,1.52)
 for a in [1.,1.3,35.,35.2,37.,sec-5,sec-4.7,sec-4.1,sec-2.9]:
    u=tick(.26);put(fx,a,np.sin(tau*(2100*u+2400*u*u-7400*u**3))*np.sin(u*np.pi/.26)**2*.016,.51)
a=np.zeros_like(music);a[:len(voice)]=voice[:,None]
vl=measure(a);ml=measure(music)
music*=db(-31-ml);music[-sr:]*=np.linspace(1,0,sr)[:,None];music[:3000]*=np.linspace(0,1,3000)[:,None]
m=a*db(-15-vl)+music+fx
# Smooth bend of isolated peaks only, no pumping after pauses.
m=np.sign(m)*(np.minimum(abs(m),.69)+.14*np.tanh(np.maximum(abs(m)-.69,0)/.14))
print('Voice input',vl,'Music input',ml,'Final',measure(m),'peak',np.max(abs(m)),flush=True)

# Test the actual coded waveform at 4x sample rate. Only cushion isolated overshoots.
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
import tempfile,os
with tempfile.TemporaryDirectory() as tmp:
    coded=str(Path(tmp)/'mix.m4a')
    for attempt in range(4):
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','aac','-b:a','192k',coded],input=m.astype('f4').tobytes(),check=True)
        data=subprocess.check_output(['ffmpeg','-v','error','-i',coded,'-ar','192000','-ac','2','-f','f32le','-'])
        pts=np.frombuffer(data,dtype='<f4')
        granule=192*2
        peaks=abs(pts[:len(pts)//granule*granule]).reshape(-1,granule).max(1)
        print('decoded peak dB',20*np.log10(peaks.max()),flush=True)
        if peaks.max()<=db(-1.15):break
        curve=gaussian_filter1d(np.minimum(1,db(-1.95)/np.maximum(.01,maximum_filter1d(peaks,37))),5)
        m*=np.interp(np.arange(len(m))/48,np.arange(len(curve)),curve)[:,None]
    else:raise ValueError('Check the peak with a fresh mix')
    enc=['-c:v','copy'] if os.environ.get('COPY_VIDEO')=='1' else ['-c:v','libx264','-crf','20','-preset','veryfast','-threads','5','-maxrate','5100k','-bufsize','10M']
    subprocess.run(['ffmpeg','-v','error','-y','-i',vid,'-i',coded,'-map','0:v','-map','1:a',*enc,'-c:a','copy','-movflags','+faststart',out],check=True)
