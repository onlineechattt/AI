"""Generic procedural score and event mix. Called by build.sh with LIB, events and output."""
import json
import sys
from pathlib import Path
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(sys.argv[1]) / 'core/audio'))
from sfx import SR, pop, click, thump, whoosh, add, limit

data = json.loads(Path(sys.argv[2]).read_text('utf-8'))
seconds = float(data['dur'])
if not 0 < seconds <= 180:
    raise ValueError('Expected a short of up to 180 seconds. Split longer timelines first.')
track = np.zeros((round(SR * seconds), 2), dtype=np.float32)
for i, at in enumerate(np.arange(0, seconds, .6)):
    t = np.arange(round(SR * min(.6,seconds-at))) / SR
    if len(t) < 2:
        continue
    note = [220, 329.63, 261.63, 392, 293.66, 349.23, 261.63, 329.63][i % 8]
    tone = np.sin(2*np.pi*note*t) + .22*np.sin(4*np.pi*note*t)
    envelope = np.minimum(1,t/.012)*np.exp(-7*t)*np.minimum(1,(t[-1]-t)/.04)
    add(track,tone*envelope,at,.085)
sounds = {'pop': pop, 'tick': lambda: click(1.3), 'whoosh': lambda: whoosh(.4),
          'thump': lambda: thump(1,80)}
for event in data.get('ev',[]):
    kind, at = event['type'], float(event['t'])
    if kind not in sounds or not 0 <= at < seconds:
        raise ValueError(f'Invalid cue {kind} at {at}. Check window.EV.')
    add(track,sounds[kind](),at,float(event.get('gain',.35)))
fade = min(round(.35*SR),len(track))
track[-fade:] *= np.linspace(1,0,fade)[:,None]
sf.write(sys.argv[3], np.column_stack([limit(channel,.55) for channel in track.T]), SR)
