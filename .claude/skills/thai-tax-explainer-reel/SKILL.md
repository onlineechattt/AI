---
name: thai-tax-explainer-reel
description: หมวดสิทธิคนไทย กฎหมายใกล้ตัว และการเงินส่วนบุคคล — สร้างคลิปแนวตั้ง 9:16 อธิบายภาษี เงินได้ ประกันสังคม สิทธิแรงงาน บัตรทอง หนี้ บ้าน รถ ผู้บริโภค ครอบครัว และภัยออนไลน์ ด้วยภาพประกอบ กราฟิก และตัวเลขที่ตรวจสอบได้ตามกฎหมายไทย
example-prompt: ทำคลิปอธิบายภาษีเงินได้บุคคลธรรมดาตามกฎหมายไทย เงินเดือน 60,000 เท่ากัน ทำไมคนนึงจ่ายภาษี 34,925 บาท อีกคนจ่าย 0 บาท พร้อมแท่งวัดเงินได้สุทธิและเสียงพากย์ไทย
---

# Thai Tax Explainer Reel

Create accurate, crystal-clear 9:16 vertical animated Thai tax explainer Reels grounded in Thailand's Revenue Code (ประมวลรัษฎากร) with warm office flat-vector visuals, a live animated tax thermometer, progressive bracket breakdowns, and single-pass **Gemini 2.5 Flash TTS** narration.

## Workflow

### 1. Verify Thai Tax Law & Compute Exact Math First
- Read `references/thai-tax-law-2569.md` and run `python3 scripts/tax_calc.py` to verify every deduction cap, net taxable income, progressive bracket subtotal, and final tax amount **before** writing the script. Never estimate or round legal tax amounts.
- Always state the simulation assumptions cleanly on screen (e.g., `ภาพจำลอง • สมมติเงินเดือน 60,000 • โสดทั้งคู่ • ปีภาษี 2569`) and include legal footnotes citing the relevant Revenue Code sections (เช่น ม.40(1), ม.42 ทวิ, ม.47, กฎกระทรวง 126).

### 2. Structure the 8-Shot Legal Storytelling Arc
1. **Side-by-Side Hook**: Two relatable characters with identical salary (`60,000`) but dramatically different tax bills (`34,925` orange vs `0 บาท` green).
2. **Annual Income & Standard Expense**: Multiply monthly salary × 12 and apply the 50% standard expense deduction (capped at 100,000 THB under Section 42 bis) as the right-hand **Tax Thermometer** drops.
3. **Baseline Statutory Deductions**: Subtract personal allowance (`-60,000`) and Social Security (`-10,500` under 2569 ceiling 17,500 × 5% = 875/mo) to reveal baseline net taxable income.
4. **Progressive Tax Staircase**: Show the non-planner's tax bracket by bracket (`0% / 5% / 10% / 15%`) summing to the exact tax bill, highlighted with an animated hand-drawn red circle.
5. **Family, Home & Insurance Deductions**: Show the planner's deductions (parents `-60,000`, mortgage interest, life+health insurance) draining the thermometer further.
6. **Investment Deductions (Thai ESG & RMF)**: Stack `Thai ESG` and `RMF` pills until the thermometer liquid crosses **below the dashed green `150,000` line** and turns emerald green.
7. **Zero-Tax Reveal**: Celebrate `0 บาท` tax and highlight the exact THB saved legally.
8. **Side-by-Side Takeaway**: Final comparison cards + practical year-end tax planning tip.

### 3. Voice-First Narration (Gemini 2.5 Flash TTS)
- Write one natural spoken paragraph per shot. Spell out all Thai numbers and legal terms in words (`สามหมื่นสี่พันเก้าร้อยยี่สิบห้าบาท`, `ไทยอีเอสจี`, `อาร์เอ็มเอฟ`, `ปีสองพันห้าร้อยหกสิบเก้า`) so pronunciation is exact.
- Lock **one single voice** (`Puck` for upbeat male educator or `Kore` for crisp female educator). **Avoid `ครับ`, `คะ`, `ค่ะ` in the narration script** to reduce TTS pronunciation/tone errors; use natural neutral Thai phrasing unless explicitly requested otherwise.
- Run `GEMINI_API_KEY=... python3 scripts/gen_voiceover.py script.json public/` to synthesize in **one continuous pass** at default temperature and natural `1.0x` speed (never speed up voiceover).
- Proof the actual generated `voiceover.wav`, then mix with soft warm BGM ducked to `volume=0.13` (`-17 dB`) into `public/tax_mix.wav`.

### 4. Build & Render Flicker-Free Remotion Video
- Use pure crisp vector SVG + CSS (`Noto Sans Thai` with `font-display: block`) — zero heavy WebGL, zero `mixBlendMode: 'screen'`, and zero full-screen `filter: blur(...)`.
- Align each `<Sequence>` directly to `voiceover.marks.json` (30fps) with a 10-frame overlap for smooth cubic-eased Whip-Pan transitions.
- Place an optional user-specified watermark (blank by default) in the top-left corner and never show raw video timestamps (`00:00`).
- Render with Chrome ANGLE and single-tab concurrency:
```bash
npx remotion render ThaiTaxReel out/final.mp4 \
  --scale=0.75 \
  --concurrency=1 \
  --gl=angle \
  --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

### 5. Verify Zero Flicker & Legal Accuracy
1. Run `python3 scripts/verify_flicker.py out/final.mp4 --cuts <cut-frames>` and verify **0 non-transition flicker frames**.
2. Confirm with `ffprobe` that the output is 30fps H.264 + 48kHz stereo AAC matching `tax_mix.wav`.
3. Cross-check every on-screen number and spoken number against `scripts/tax_calc.py`.

## Quality, Voice & Anti-Flicker Standards
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block` for HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Rendering:** Prefer lightweight JPEG backgrounds (50–400 KB) over multi-MB PNGs, avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`, use `--gl=angle --concurrency=1` for browser renderers, and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).
## การขยายใช้กับหมวดสิทธิคนไทยและกฎหมายใกล้ตัวทุกด้าน (Broad Category Scope)
- **หมวดหมู่:** สิทธิคนไทย กฎหมายใกล้ตัว และการเงินส่วนบุคคล (Thai Civic Rights, Everyday Law & Personal Finance)
- **หมวดหัวข้อที่รองรับได้ทั้งหมด:** ภาษีเงินได้บุคคลธรรมดา (ภ.ง.ด. 90/91), ประกันสังคม (ม.33/39/40), สิทธิแรงงาน, สิทธิบัตรทอง, บัตรเครดิตและหนี้, บ้านและคอนโด, รถและการเดินทาง, สิทธิผู้บริโภค, ครอบครัวและมรดก, และภัยออนไลน์/PDPA
- **โมชันกราฟิกตามเนื้อหา:** แยกชุดสี ไอคอน แผนภาพ และการ์ดเปรียบเทียบให้ตรงกับหมวดกฎหมายของตอนนั้น ๆ (เช่น แท่งขั้นบันไดภาษี ใบสลิปเงินเดือน สัญญาเช่าบ้าน หรือผังแบ่งมรดก) ห้ามใช้หน้าตากราฟิกซ้ำแบบเดิมทุกหมวด

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
