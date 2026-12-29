import concurrent.futures as cf, urllib.request as u, os, json, wave, base64, subprocess, pathlib, time, sys
def call(model, parts, config):
    req = u.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        json.dumps({"contents": [{"parts": parts}], "generationConfig": config}).encode(),
        {"x-goog-api-key": API_KEY, "Content-Type": "application/json"},
    )
    with u.urlopen(req, timeout=240) as res:
        r=json.load(res)["candidates"][0];print(r.get("finishReason"),r.get("finishMessage"),flush=True);return r["content"]["parts"]
locale=os.getenv('LOCALE','standard mainland Mandarin Putonghua')
API_KEY=os.environ['GEMINI_API_KEY']
d=pathlib.Path('voice.wav')
if not d.exists():
 script=pathlib.Path('lesson.txt').read_text()
 assert not any(s in script for s in ['ครับ','ค่ะ','คะ'])
 p=call('gemini-2.5-flash-preview-tts',[{'text':f"""Read verbatim as one warm bilingual teacher. Natural native Bangkok Thai for Thai script, switch immediately to precise {locale} for all target language words with accurate lexical tones and natural tone sandhi. Clear relaxed diction with natural pauses. Read only this lesson:\n"""+script}],{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':'Puck'}}}})
 with wave.open(str(d),'wb') as w:
  w.setparams((1,2,24000,0,'NONE',''));w.writeframes(base64.b64decode(p[0]['inlineData']['data']))
subprocess.run(['ffprobe','-v','error','-show_entries','format=duration',str(d)])
p=call('gemini-flash-latest',[{'text':f'Transcribe this Thai and {locale} language lesson verbatim by ear. Preserve native scripts. Give JSON array of [start_seconds_decimal, Thai phrase, foreign text heard, actual pronunciation with tones or stress, any errors]. One row per Thai line with following target speech if any. Do not correct errors.'},{'inlineData':{'mimeType':'audio/wav','data':base64.b64encode(d.read_bytes()).decode()}}],{'responseMimeType':'application/json'})
pathlib.Path('proof.json').write_text(p[-1]['text'])
