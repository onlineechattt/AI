"""Single take, no splice. Supply GEMINI_API_KEY through the environment."""
import json,base64,wave,os,sys,urllib.request,subprocess,pathlib
ENGLISH = os.environ.get('CLIP_LANGUAGE', 'th').lower() == 'en'

def ask(model,parts,config):
    data=json.dumps(dict(contents=[dict(parts=parts)],generationConfig=config)).encode()
    req=urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',data,{'Content-Type':'application/json','x-goog-api-key':os.environ['GEMINI_API_KEY'].strip()})
    with urllib.request.urlopen(req,timeout=260) as r:
        return json.load(r)['candidates'][0]['content']['parts'][-1]
def perform(text,out,voice='Puck'):
    if pathlib.Path(out).exists(): raise SystemExit('Please use a new WAV path.')
    if ENGLISH:
        style = 'Read the transcript verbatim in natural English. Warm, clear, curious male documentary storyteller. Engaging conversational pace with clear names and numbers. Use the same voice throughout.'
        transcript = text.replace('|', ' ')
    else:
        if any(t in text for t in ['ครับ','ค่ะ','คะ']):
            raise ValueError('Use neutral Thai phrasing.')
        style = 'Read the transcript verbatim in natural Central Thai. Warm, clear, curious male documentary storyteller. Engaging conversational pace, flowing smoothly between sentences with crisp Thai tones and final consonants. Use the same voice throughout.'
        transcript = text.replace('|', '')
    prompt = style + '\n\n' + transcript.replace('\n', '  ')
    cfg={'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':voice}}}}
    pcm=base64.b64decode(ask('gemini-2.5-flash-preview-tts',[dict(text=prompt)],cfg)['inlineData']['data'])
    with wave.open(out,'wb') as w:
        w.setparams((1,2,24000,0,'NONE',''));w.writeframes(pcm)
    subprocess.run(['ffprobe','-v','error','-show_entries','format=duration',out],check=True)
if __name__=='__main__':perform(pathlib.Path(sys.argv[1]).read_text().strip(),sys.argv[2],*sys.argv[3:])
