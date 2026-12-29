import concurrent.futures as cf, urllib.request as u, os, json, wave, base64, subprocess, pathlib, time, sys
API_KEY=os.environ["GEMINI_API_KEY"]
def call(model, parts, config):
    req = u.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        json.dumps({"contents": [{"parts": parts}], "generationConfig": config}).encode(),
        {"x-goog-api-key": API_KEY, "Content-Type": "application/json"},
    )
    with u.urlopen(req, timeout=240) as res:
        r=json.load(res)["candidates"][0];print(r.get("finishReason"),r.get("finishMessage"),flush=True);return r["content"]["parts"]

d=pathlib.Path('07')
script=(d/'script.txt').read_text()
prompt='บรรยายสารคดีจริงจังมากด้วยเสียงเรียบ นิ่งสนิทแม้ตอนจบ เว้นจังหวะระหว่างขั้นตอน'+' ภาษาไทยกลางเป็นธรรมชาติ เว้นจังหวะหายใจระหว่างย่อหน้า อ่านตามบทนี้เท่านั้น\n\n'+script
out=d/'voice.wav'
if out.exists(): raise SystemExit('Move the previous voice.wav before generating a new take.')
parts=call('gemini-2.5-flash-preview-tts',[{'text':prompt}],{'responseModalities':['AUDIO'],'speechConfig':{'voiceConfig':{'prebuiltVoiceConfig':{'voiceName':'Charon'}}}})
with wave.open(str(out),'wb') as w:
 w.setparams((1,2,24000,0,'NONE',''))
 w.writeframes(base64.b64decode(parts[0]['inlineData']['data']))
subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(out)],check=True)
