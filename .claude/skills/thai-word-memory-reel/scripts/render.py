"""Present a Thai word list, hide it, then test recognition against a foil."""
import json
from pathlib import Path
import random
import secrets
import tempfile

from PIL import ImageDraw

from reelkit import cue_track, encode, format_cli, layout, text

INK, ACCENT, PANEL = "#f2f1ff","#c6baf8","#2c3155"
ROUNDS = [
    {"theme":"ผลไม้", "words":["มะม่วง","ชมพู่","ฝรั่ง","มังคุด","แตงโม","องุ่น"],
     "choices":["ลำไย","ชมพู่","ส้ม"], "answer":"ชมพู่"},
    {"theme":"เครื่องเขียน", "words":["สมุด","ดินสอ","พู่กัน","กรรไกร","กาว","ไม้บรรทัด"],
     "choices":["ยางลบ","กระดาษ","กรรไกร"], "answer":"กรรไกร"},
]
MEMORIZE, QUESTION, REVEAL = 4.8, 3.6, 2.5
SPAN = MEMORIZE+QUESTION+REVEAL


def main():
    parser=format_cli("จำคำแล้วเลือกคำที่เคยเห็น",seed=True)
    parser.add_argument("--rounds",type=Path,help="Optional UTF-8 JSON array of two or more word-list rounds")
    args=parser.parse_args()
    seed=args.seed if args.seed is not None else secrets.randbits(64)
    rng=random.Random(seed)
    rounds=json.loads(args.rounds.read_text()) if args.rounds else ROUNDS
    if not 2<=len(rounds)<=5:
        parser.error("Provide 2 to 5 rounds")
    prepared=[]
    for item in rounds:
        words, choices, answer = item["words"],item["choices"],item["answer"]
        if len(set(words))!=6 or len(set(choices))!=3 or set(words).intersection(choices)!={answer}:
            parser.error("Each round uses six unique words, three answer choices, and one matching answer")
        prepared.append((item["theme"], rng.sample(words,6), rng.sample(choices,3), answer))
    duration=SPAN*len(prepared)
    base=layout("#191e3f",PANEL,INK,ACCENT,"เกมจำคำ","คำไหนเคยโผล่มา?",
                "ดูคำทั้งหมดก่อน แล้วเลือกจากความจำ",args.handle)

    def frame(t):
        idx=min(len(prepared)-1,int(t/SPAN))
        phase=t-idx*SPAN
        theme, words, choices, answer=prepared[idx]
        image=base.copy()
        d=ImageDraw.Draw(image)
        memorizing=phase<MEMORIZE
        reveal=phase>=MEMORIZE+QUESTION
        text(image,f"รอบ {idx+1} / {len(prepared)}",122,493,39,ACCENT,True)
        text(image,theme,947,493,38,INK,align="right")
        text(image,"จำคำบนการ์ด" if memorizing else "คำใดอยู่ในรายการ?",
             540,602,55,INK,True,"center")
        for j,word in enumerate(words if memorizing else choices):
            if memorizing:
                x,y=134+430*(j%2),749+185*(j//2)
                width,height=382,131
            else:
                x,y,width,height=142,735+j*200,796,143
            picked=reveal and word==answer
            fill=ACCENT if picked else "#3c4674"
            d.rounded_rectangle((x,y,x+width,y+height),radius=28,fill=fill)
            text(image,word,x+width//2,y+27,57,"#1e2846" if picked else INK,True,"center",width-24)
        text(image,f"เฉลย  {answer}" if reveal else
             "จดจำก่อนคำหาย" if memorizing else "เลือกคำที่จำได้",540,1520,49,ACCENT,True,"center")
        if not reveal:
            remaining=1-phase/MEMORIZE if memorizing else 1-(phase-MEMORIZE)/QUESTION
            d.rounded_rectangle((151,1616,929,1631),radius=7,fill="#353f66")
            d.rounded_rectangle((151,1616,151+778*remaining,1631),radius=7,fill=ACCENT)
        return image

    with tempfile.TemporaryDirectory() as folder:
        wav=Path(folder)/"cues.wav"
        events=[(k*SPAN+offset,pitch,.14) for k in range(len(prepared))
                for offset,pitch in [(0,440),(MEMORIZE,549),(MEMORIZE+QUESTION,880)]]
        cue_track(wav,duration,events)
        encode(args.output,frame,duration,wav)
    print(f"seed={seed}; rounds={len(prepared)}")


if __name__ == "__main__":
    main()
