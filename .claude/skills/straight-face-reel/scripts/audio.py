import numpy as np,wave,json,sys
i=int(sys.argv[1]);d='0%d/'%i;cuts=json.load(open(d+'plan.json'))['cuts']
sr=24000;v=np.zeros(round(cuts[-1]*sr))
def tone(t,f,dur,amp):
 k=int(t*sr);a=v[k:k+round(dur*sr)];x=np.arange(len(a))/sr
 a+=amp*np.minimum(1,x/.012)*np.exp(-5*x/dur)*(np.sin(6.283185*f*x)+.14*np.sin(12.56637*f*x))
g=(i-1)%3
beat=[.55,.56,.44,.48,.64,.42,.86][i-1]
for n,t in enumerate(np.arange(.05,cuts[-1]-.5,beat)):
 base=[[261.63,220,174.61,196],[293.66,220,246.94,196],[329.63,246.94,220,293.66]][g][n//8%4]
 if n%8 in (0,3,5,6):tone(t,base*[1,1,1,1.5,1,2,1.5,1][n%8],beat*2,.055)
 if n%4==0:tone(t,base/2,beat*3,.066)
for j,t in enumerate(cuts[:-1]):
 if i==7 and j!=4:continue
 tone(t+.03,520+g*100,.2,.115);tone(t+.135,780+g*150,.28,.085)
 if i==6 and j==0:
  for q in range(3):tone(cuts[j+1]-1.65+.5*q,950,.065,.11)
 if i==3 and j==2:
  for q in range(6):tone(t+q*.36,660+70*q,.09,.042)
with wave.open(d+'bg.wav','wb') as w:w.setparams((1,2,sr,0,'NONE',''));w.writeframes((v*32767).astype('<i2').tobytes())
