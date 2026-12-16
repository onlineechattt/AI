# Lil Bulle Booth POS ย้ายไปที่ repo ใหม่แล้ว

**โค้ดจริงที่ใช้งานอยู่อยู่ที่:** https://github.com/onlineechattt/lilbulle-booth-pos (branch `main`)

ไฟล์ POS, Apps Script และหน้าเว็บ Netlify ใน repo นี้ (เช่น `LilBulle_BoothPOS_V12.3_PROMOTIONS.gs`,
`Lilbulle_POS_V12.1.x_*`, `public/`, `netlify/`, `AI-main/`) เป็น**ของเก่า เก็บไว้ดูประวัติเท่านั้น**
ห้ามคัดลอกไปวางใน Apps Script หรือ deploy ขึ้น Netlify

## เวอร์ชันที่ใช้งานจริง (16 ธ.ค. 2026)

| ส่วน | ไฟล์ใน lilbulle-booth-pos | เวอร์ชัน |
|---|---|---|
| Apps Script คลัง | `apps-script/Code.gs`, `apps-script/Index.html` | V11.3-NO-DOUBLE-ISSUE |
| Apps Script POS | `apps-script/BoothPOS_V11.gs` | V12.7.0 (ส่ง LINE อัตโนมัติทุกบิล, ไม่มีบาร์โค้ด) |
| หน้าเว็บขายบูธ (Netlify) | `public/`, `netlify/functions/pos.mjs` | 12.7.0-ui2 |

Apps Script จริงมีแค่ 3 ไฟล์ข้างบน (Version 168) — `POS.html`, `POS_GAS.html`, `POS_GAS_Bridge.gs` ถูกลบแล้ว
และ checksum ของไฟล์ Apps Script อยู่ที่ `SHA256SUMS.txt` ใน lilbulle-booth-pos
