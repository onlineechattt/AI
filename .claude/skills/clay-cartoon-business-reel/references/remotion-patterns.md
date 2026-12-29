# Remotion Anti-Flicker & 2.5D Claymorphism Patterns

## 1. Local Noto Sans Thai Font (Zero Flash)
Use `font-display: block` so Chromium waits for the font instead of flashing a fallback font on frame 0:
```tsx
const FONT_FAMILY = "'Noto Sans Thai', 'Thonburi', sans-serif";

const GlobalFonts: React.FC = () => (
  <style>{`
    @font-face {
      font-family: 'Noto Sans Thai';
      src: url('${staticFile('fonts/noto-thai.ttf')}') format('truetype');
      font-weight: 100 900;
      font-style: normal;
      font-display: block;
    }
    * { box-sizing: border-box; }
  `}</style>
);
```

## 2. 3D Claymorphism Pill Badge
Soft inflated 3D clay look using pure CSS inset highlights + drop shadow (zero WebGL overhead):
```tsx
const ClayPill: React.FC<{
  children: React.ReactNode;
  bg?: string;
  color?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  bg = 'linear-gradient(145deg, #ffe270 0%, #ffb829 100%)',
  color = '#1b1d36',
  style,
}) => (
  <div
    style={{
      background: bg,
      color,
      fontFamily: FONT_FAMILY,
      fontWeight: 900,
      borderRadius: 36,
      padding: '16px 34px',
      border: '3px solid rgba(255,255,255,0.68)',
      boxShadow:
        '0 18px 34px rgba(10, 14, 40, 0.36), inset 0 6px 10px rgba(255,255,255,0.58), inset 0 -8px 14px rgba(120, 62, 0, 0.22)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      lineHeight: 1.18,
      ...style,
    }}
  >
    {children}
  </div>
);
```

## 3. Flicker-Free Overlapping Whip-Pan Transition
Overlap consecutive `<Sequence>` blocks by **10 frames** and slide the incoming shot in with cubic-eased `translateX` (do **not** apply `filter: blur(...)` to full-screen 1080×1920 layers):
```tsx
const SmoothWhipScene: React.FC<{
  mode?: 'whip-left' | 'whip-right' | 'fade' | 'none';
  children: React.ReactNode;
}> = ({mode = 'whip-left', children}) => {
  const frame = useCurrentFrame();
  if (mode === 'none') return <AbsoluteFill>{children}</AbsoluteFill>;
  if (mode === 'fade') {
    const opacity = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
    return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
  }
  const sign = mode === 'whip-left' ? 1 : -1;
  const p = interpolate(frame, [0, 9], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tx = p * p * p * 1080 * sign;
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${tx}px)`,
        boxShadow: p > 0.02 ? '-28px 0 48px rgba(0,0,0,0.4)' : 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
```

## 4. Lightweight 2.5D Beveled Coin Stack
Use an inline SVG cylinder (`<path>` + `<ellipse>` + linear metallic gradient) driven by Remotion `spring()` instead of Three.js WebGL. It renders 3× faster, stays razor sharp at any scale, and never clips canvas bounds.

## 5. Audio Mix Command (Voice-First + Ducked BGM)
```bash
ffmpeg -v error -y \
  -i public/voiceover.wav \
  -stream_loop -1 -i public/bgm.wav \
  -filter_complex "[0:a]apad=whole_dur=<DUR>[vo];[1:a]atrim=0:<DUR>,asetpts=PTS-STARTPTS,volume=0.14,afade=t=in:st=0:d=0.6,afade=t=out:st=<DUR-1.8>:d=1.8[bgm];[vo][bgm]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[out]" \
  -map "[out]" -ar 48000 -ac 2 public/final_mix.wav
```
