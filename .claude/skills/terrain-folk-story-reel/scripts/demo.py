"""Offline build with bundled single-take voice. Does not contact the network."""
from pathlib import Path
import sys,subprocess,os,json,math
d=Path(__file__).resolve().parent
e=d.parent/'examples'
os.environ['CLIP_LANGUAGE']='th'  # Match the bundled voice and captions.
name=sys.argv[1];out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
def run(tool,*args):
    subprocess.run([sys.executable,'-B',str(d/tool),*map(str,args)],check=True)
if name not in [x.stem for x in e.glob('*.flac')]:raise SystemExit('Unknown example')
travel=(e/(name+'-trip.json')).exists()
v=e/(name+'.flac');cue=e/(name+'.json');src=out/(name+'-picture.mp4');final=out/(name+'.mp4')
cli=['trip.py',name,cue,v] if travel else ['episode.py',cue,v]
if len(sys.argv)>3:
    os.environ['WIDTH']='540';run(*cli,out/name,*sys.argv[3:]);sys.exit()
if final.exists() or src.exists():raise SystemExit('Use an empty output folder.')
os.environ['WIDTH']='1080';run(*cli,src)
run('mix.py',name,cue,v,src,final)
run('verify_flicker.py',final,'--cuts','' if travel else '120')
print(final)
