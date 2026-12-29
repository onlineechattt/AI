#!/usr/bin/env python3
"""
Generic Concert Grand Piano MIDI -> Humanized Yamaha C5 MIDI + 60fps notes_data.js + index.html
Used by AI Hub Studio built-in skill: piano-hands-reel
"""

import argparse
import json
import math
import os
import random
from pathlib import Path
import mido

SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
FLAT_NAMES  = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]

def extract_notes(mid: mido.MidiFile):
    tpb = mid.ticks_per_beat
    tempos = []
    key_sig = ""
    time_sig = [4, 4]
    for tr in mid.tracks:
        t = 0
        for msg in tr:
            t += msg.time
            if msg.type == "set_tempo":
                tempos.append((t, msg.tempo))
            elif msg.type == "key_signature" and not key_sig:
                key_sig = str(getattr(msg, "key", ""))
            elif msg.type == "time_signature" and time_sig == [4, 4]:
                time_sig = [int(getattr(msg, "numerator", 4)), int(getattr(msg, "denominator", 4))]
    tempos.sort(key=lambda x: x[0])
    if not tempos or tempos[0][0] > 0:
        tempos.insert(0, (0, 500000))
    primary_bpm = round(60_000_000.0 / float(tempos[0][1]), 1)

    def t2s(tk: int) -> float:
        sec, pt, ct = 0.0, 0, tempos[0][1]
        for te, tp in tempos:
            if te >= tk:
                break
            if te > pt:
                sec += (te - pt) * (ct / 1_000_000.0) / tpb
                pt = te
            ct = tp
        return sec + (tk - pt) * (ct / 1_000_000.0) / tpb

    # Inspect non-empty tracks (ignore drum channel 9)
    track_notes = []
    for tr_idx, tr in enumerate(mid.tracks):
        t = 0
        active = {}
        collected = []
        for msg in tr:
            t += msg.time
            if getattr(msg, "channel", 0) == 9:
                continue
            if msg.type == "note_on" and msg.velocity > 0:
                active[(msg.channel, msg.note)] = (t, msg.velocity)
            elif msg.type == "note_off" or (msg.type == "note_on" and msg.velocity == 0):
                k = (msg.channel, msg.note)
                if k in active:
                    st_tk, vel = active.pop(k)
                    st_s, en_s = t2s(st_tk), t2s(t)
                    if en_s > st_s:
                        collected.append({"start": st_s, "end": en_s, "midi": msg.note, "vel": vel})
        if collected:
            avg_pitch = sum(x["midi"] for x in collected) / len(collected)
            track_notes.append((tr_idx, avg_pitch, collected))

    notes = []
    if len(track_notes) == 2:
        # Native 2-hand piano MIDI: higher average pitch track = Right Hand, lower = Left Hand
        sorted_tr = sorted(track_notes, key=lambda x: x[1])
        for x in sorted_tr[0][2]:
            x["hand"] = "L"
            notes.append(x)
        for x in sorted_tr[1][2]:
            x["hand"] = "R"
            notes.append(x)
    else:
        # Single-track or multi-track: split cleanly at Middle C (MIDI 60)
        for _, _, col in track_notes:
            for x in col:
                x["hand"] = "R" if x["midi"] >= 60 else "L"
                notes.append(x)

    notes.sort(key=lambda x: (x["start"], x["midi"]))
    return notes, key_sig, primary_bpm, time_sig


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--midi", required=True)
    ap.add_argument("--template", required=True)
    ap.add_argument("--outdir", required=True)
    ap.add_argument("--handle", default=os.getenv("VIDEO_HANDLE", ""),
                    help="Creator watermark (default: VIDEO_HANDLE)")
    ap.add_argument("--title", default="Concert Grand")
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--duration", type=float, default=30.0)
    ap.add_argument("--hand-style", default="santa")
    ap.add_argument("--note-style", default="candy")
    ap.add_argument("--piano-style", default="paper")
    ap.add_argument("--scene-style", default="forest")
    args = ap.parse_args()

    src = Path(args.midi)
    out = Path(args.outdir)
    out.mkdir(parents=True, exist_ok=True)
    random.seed(42)

    mid = mido.MidiFile(src)
    all_notes, key_sig, primary_bpm, time_sig = extract_notes(mid)
    if not all_notes:
        raise RuntimeError("ไม่พบโน้ตเปียโนในไฟล์ MIDI นี้")

    use_flats = any(k in key_sig for k in ("b", "F", "Dm", "Gm", "Cm"))
    note_names = FLAT_NAMES if use_flats else SHARP_NAMES

    start_sec = max(0.0, float(args.start))
    dur_limit = float(args.duration)
    if dur_limit <= 0:
        # Full song from start_sec to the very last note!
        dur_limit = max(10.0, max(n["end"] for n in all_notes) - start_sec + 1.0)
    # Safety cap at 480s (8 minutes) so full songs never get truncated
    dur_limit = min(480.0, max(10.0, dur_limit))
    cut_end = start_sec + dur_limit

    excerpt = [dict(n) for n in all_notes if n["start"] >= start_sec and n["start"] < cut_end]
    if not excerpt:
        # Fallback to beginning if startSec is past song length
        start_sec = 0.0
        cut_end = dur_limit
        excerpt = [dict(n) for n in all_notes if n["start"] < cut_end]

    t0 = min(n["start"] for n in excerpt)
    LEAD_IN = 1.40

    voiced = []
    for n in excerpt:
        rel_s = n["start"] - t0
        rel_e = min(n["end"] - t0, dur_limit + 1.4)
        rubato = 0.022 * math.sin(rel_s * 0.45)
        if rel_s > dur_limit - 2.8:
            rubato += ((rel_s - (dur_limit - 2.8)) ** 1.4) * 0.04
        jitter = random.uniform(-0.005, 0.005)

        s_time = LEAD_IN + rel_s + rubato + jitter
        e_time = LEAD_IN + rel_e + rubato + jitter
        dur = max(0.07, e_time - s_time)

        midi_note = n["midi"]
        # Gently fold extreme outlier notes (> E6 or < C2) by 1 octave only if needed for display
        # while keeping authentic pitch in audio
        phrase_swell = 6.0 * math.sin(rel_s * 0.5)
        if n["hand"] == "R":
            base_v = 78 + phrase_swell + (5 if midi_note >= 72 else 0)
            if rel_s > dur_limit - 2.2:
                base_v -= (rel_s - (dur_limit - 2.2)) * 5.0
            vel = max(50, min(98, int(round(base_v + random.uniform(-4, 4)))))
        else:
            is_bass = midi_note < 54
            base_v = (62 if is_bass else 50) + phrase_swell * 0.5
            if rel_s > dur_limit - 2.2:
                base_v -= (rel_s - (dur_limit - 2.2)) * 4.0
            vel = max(36, min(74, int(round(base_v + random.uniform(-3, 3)))))

        voiced.append({
            "start": round(s_time, 4),
            "end": round(s_time + dur, 4),
            "dur": round(dur, 4),
            "midi": midi_note,
            "label": note_names[midi_note % 12],
            "vel": vel,
            "hand": n["hand"],
        })

    # Assign realistic pianist fingerings (1..5) per hand
    for hand in ("L", "R"):
        h_notes = [x for x in voiced if x["hand"] == hand]
        i = 0
        while i < len(h_notes):
            j = i + 1
            while j < len(h_notes) and (h_notes[j]["start"] - h_notes[i]["start"]) < 0.04:
                j += 1
            chord = sorted(h_notes[i:j], key=lambda x: x["midi"])
            k = len(chord)
            if k == 1:
                win = h_notes[max(0, i - 3):min(len(h_notes), i + 4)]
                mid_p = sum(w["midi"] for w in win) / len(win)
                diff = chord[0]["midi"] - mid_p
                if hand == "R":
                    fg = 1 if diff < -4 else (2 if diff < -1 else (3 if diff <= 2 else (4 if diff <= 5 else 5)))
                else:
                    fg = 5 if diff < -5 else (4 if diff < -2 else (3 if diff <= 1 else (2 if diff <= 4 else 1)))
                chord[0]["finger"] = fg
            elif k == 2:
                chord[0]["finger"], chord[1]["finger"] = (1, 4) if hand == "R" else (5, 1)
            elif k == 3:
                chord[0]["finger"], chord[1]["finger"], chord[2]["finger"] = (1, 3, 5) if hand == "R" else (5, 3, 1)
            else:
                fgs = [1, 2, 3, 4, 5] if hand == "R" else [5, 4, 3, 2, 1]
                for idx_c, cn in enumerate(chord):
                    cn["finger"] = fgs[min(idx_c, 4)]
            i = j

    voiced.sort(key=lambda x: (x["start"], x["midi"]))

    # Authentic sustain pedaling on bass changes
    pedals = []
    lh_bass = [x for x in voiced if x["hand"] == "L" and x["midi"] < 58]
    last_ped = -10.0
    for b in lh_bass:
        if b["start"] - last_ped >= 0.55:
            pedals.append((max(0.0, b["start"] - 0.03), 0))
            pedals.append((b["start"] + 0.04, 110))
            last_ped = b["start"]

    total_end = max(x["end"] for x in voiced) + 2.0
    pedals.append((total_end - 0.4, 0))

    TICKS_PER_BEAT = 960
    TEMPO_US = 500000
    TICKS_PER_SEC = TICKS_PER_BEAT * (1_000_000 / TEMPO_US)

    out_mid = mido.MidiFile(ticks_per_beat=TICKS_PER_BEAT)
    tr = mido.MidiTrack()
    out_mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=TEMPO_US, time=0))
    tr.append(mido.Message("program_change", program=0, channel=0, time=0))
    tr.append(mido.Message("control_change", control=7, value=120, channel=0, time=0))
    tr.append(mido.Message("control_change", control=10, value=64, channel=0, time=0))
    tr.append(mido.Message("control_change", control=91, value=48, channel=0, time=0))

    raw = []
    for nt in voiced:
        raw.append((int(round(nt["start"] * TICKS_PER_SEC)), 2, mido.Message("note_on", note=nt["midi"], velocity=nt["vel"], channel=0)))
        raw.append((int(round(nt["end"] * TICKS_PER_SEC)), 1, mido.Message("note_off", note=nt["midi"], velocity=40, channel=0)))
    for t_p, val in pedals:
        raw.append((int(round(t_p * TICKS_PER_SEC)), 0, mido.Message("control_change", control=64, value=val, channel=0)))

    raw.sort(key=lambda x: (x[0], x[1]))
    last_tk = 0
    for tk, _, msg in raw:
        tr.append(msg.copy(time=max(0, tk - last_tk)))
        last_tk = tk
    tail_tk = int(round(total_end * TICKS_PER_SEC))
    if tail_tk > last_tk:
        tr.append(mido.MetaMessage("end_of_track", time=tail_tk - last_tk))

    out_mid.save(out / "prepared.mid")

    safe_title = str(args.title or src.stem).strip().replace("'", "’").replace('"', "")[:48]
    meta = {
        "title": safe_title,
        "handle": args.handle,
        "source_midi": src.name,
        "duration": round(total_end, 3),
        "note_count": len(voiced),
        "bpm": primary_bpm,
        "time_sig": time_sig,
        "key_sig": key_sig,
        "use_flats": use_flats,
        "style": {
            "handStyle": args.hand_style,
            "noteStyle": args.note_style,
            "pianoStyle": args.piano_style,
            "sceneStyle": args.scene_style,
        },
        "pedals": [{"t": round(tp, 4), "v": int(val)} for tp, val in pedals],
        "notes": voiced,
    }
    json_str = json.dumps(meta, ensure_ascii=False)
    (out / "notes.json").write_text(json_str, encoding="utf-8")
    (out / "notes_data.js").write_text(f"window.__PIANO_DATA__ = {json_str};\n", encoding="utf-8")

    # Build index.html from template
    tpl = Path(args.template).read_text(encoding="utf-8")
    tpl = tpl.replace('data-composition-id="piano-hands-reel"', 'data-composition-id="piano-hands-job"')
    tpl = tpl.replace('data-duration="30.65"', f'data-duration="{total_end:.2f}"')
    tpl = tpl.replace('data-duration="__DURATION__"', f'data-duration="{total_end:.2f}"')
    tpl = tpl.replace('Chopin · Nocturne Op. 9 No. 2', safe_title)
    tpl = tpl.replace('__TITLE__', safe_title)
    tpl = tpl.replace('Georgia, "Times New Roman", serif', '"Thonburi", "Sukhumvit Set", "Hiragino Sans", sans-serif')
    (out / "index.html").write_text(tpl, encoding="utf-8")

    print(json.dumps({"ok": True, "duration": round(total_end, 2), "notes": len(voiced), "title": safe_title}, ensure_ascii=False))

if __name__ == "__main__":
    main()
