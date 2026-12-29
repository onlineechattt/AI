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
locale=os.getenv('LOCALE','standard mainland Mandarin Putonghua')
def inspect_audio(file,prompt):
 b=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(file),'-ac','1','-ar','24000','-f','mp3','-'])
 return call('gemini-flash-latest',[{'text':prompt},{'inlineData':{'mimeType':'audio/mpeg','data':base64.b64encode(b).decode()}}],{})[-1]['text']
if __name__=='__main__':
 def analyze(f):
  f.with_suffix('.txt').write_text(inspect_audio(f,'ภาษาไทย วิเคราะห์การเล่าและเสียงจริง ระบุจังหวะตัด น้ำเสียง คำลงท้าย ดนตรี เอฟเฟกต์ ช่วงเปิด กลาง เฉลย จบ พร้อมวินาที ไม่เกิน 800 ตัวอักษร ไม่ต้องถอดบท'))
 with cf.ThreadPoolExecutor(3) as ex:list(ex.map(analyze,pathlib.Path('ref').glob('*.mp4')))
