# Pixel-3D Mechanical Cutaway Engine Architecture

Reference blueprint for building deterministic Pixel-Art 3D Mechanical Explainer Reels inside HyperFrames (`1080×1920`, `30 fps`).

## 1. Dual-Canvas Architecture (Low-Res Pixel 3D + Crisp Pixel HUD)

```
┌────────────────────────────────────────────────────────┐
│  Layer 1: WebGLRenderer (internal 270×480, antialias:0)│
│  -> Renders 3D mechanical assembly into offscreen      │
│     WebGLRenderTarget (NearestFilter)                  │
│  -> Post-process Fullscreen Quad Shader:               │
│     • 3-band Cel Quantization + 4×4 Bayer Dithering    │
│     • Sobel Depth + Color Edge Outline (#141829)       │
│  -> Displayed stretched 4× to 1080×1920 with           │
│     CSS `image-rendering: pixelated`                   │
├────────────────────────────────────────────────────────┤
│  Layer 2: 2D Canvas Overlay (1080×1920)                │
│  -> Concentric pixel-stepped sound/vibration rings     │
│  -> 3D-to-2D projected callout leader lines + reticles │
│  -> Top Telemetry Bar (Speed Sign, Analog Dial, RPM)   │
│  -> Vintage Signboard Plaque with step badge & stripes │
│  -> Action pop stamps ("SNIP!", "CLICK!", "LOCK!")     │
└────────────────────────────────────────────────────────┘
```

### Why `270×480` → `1080×1920` (exact 4× integer scale)?
- Every 3D pixel maps to an exact `4×4` block on the `1080×1920` output — zero uneven pixel shimmer during camera rotation!
- Keeps WebGL frame render time under ~8 ms/frame in headless Chromium, so a 28-second (840-frame) HyperFrames render completes fast and reliably.

## 2. Pixel-Art Post-Processing Shader (GLSL)

Attach a `DepthTexture` to the `270×480` `WebGLRenderTarget` and run a single fullscreen fragment shader:

```glsl
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uRes; // vec2(270.0, 480.0)
varying vec2 vUv;

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  int idx = y * 4 + x;
  // Standard 4x4 Bayer matrix normalized to [0, 1)
  if (idx==0) return 0.0/16.0;  if (idx==1) return 8.0/16.0;
  if (idx==2) return 2.0/16.0;  if (idx==3) return 10.0/16.0;
  if (idx==4) return 12.0/16.0; if (idx==5) return 4.0/16.0;
  if (idx==6) return 14.0/16.0; if (idx==7) return 6.0/16.0;
  if (idx==8) return 3.0/16.0;  if (idx==9) return 11.0/16.0;
  if (idx==10) return 1.0/16.0; if (idx==11) return 9.0/16.0;
  if (idx==12) return 15.0/16.0;if (idx==13) return 7.0/16.0;
  if (idx==14) return 13.0/16.0;return 5.0/16.0;
}

void main() {
  vec2 px = 1.0 / uRes;
  vec4 c = texture2D(tColor, vUv);
  float d = texture2D(tDepth, vUv).r;

  // 4-neighbor depth + luminance edge detection for crisp 1px ink outline
  float dL = texture2D(tDepth, vUv - vec2(px.x, 0.0)).r;
  float dR = texture2D(tDepth, vUv + vec2(px.x, 0.0)).r;
  float dU = texture2D(tDepth, vUv + vec2(0.0, px.y)).r;
  float dD = texture2D(tDepth, vUv - vec2(0.0, px.y)).r;
  float depthEdge = max(max(abs(d - dL), abs(d - dR)), max(abs(d - dU), abs(d - dD)));

  vec3 cL = texture2D(tColor, vUv - vec2(px.x, 0.0)).rgb;
  vec3 cR = texture2D(tColor, vUv + vec2(px.x, 0.0)).rgb;
  vec3 cU = texture2D(tColor, vUv + vec2(0.0, px.y)).rgb;
  vec3 cD = texture2D(tColor, vUv - vec2(0.0, px.y)).rgb;
  float colEdge = max(max(length(c.rgb - cL), length(c.rgb - cR)), max(length(c.rgb - cU), length(c.rgb - cD)));

  // Ordered Bayer dithering + quantized palette steps
  float b = (bayer4(floor(vUv * uRes)) - 0.5) * 0.09;
  vec3 quant = floor((c.rgb + b) * 7.0 + 0.5) / 7.0;

  if (depthEdge > 0.0045 || (colEdge > 0.34 && d < 0.999)) {
    gl_FragColor = vec4(0.078, 0.094, 0.161, 1.0); // #141829 dark ink outline
  } else {
    gl_FragColor = vec4(quant, 1.0);
  }
}
```

## 3. X-Ray Ghost Casing Technique

- Build the outer housing as a separate `THREE.Group` with `transparent: true`, `depthWrite: false` when `shellOpacity < 0.95`.
- Transition `shellOpacity` smoothly from `1.0` (solid opaque casing in Act 0) → `0.18` (ghost translucent X-ray shell in Acts 2–6) → `1.0` (closing loop).
- Add a subtle `EdgesGeometry` wireframe or thin rim shell in pale blue-white (`#a5b4fc`, opacity `0.28`) so the outer silhouette remains clearly legible during X-ray dissection.

## 4. 3D-to-2D Projected Callout Leader Lines

```js
function projectToScreen(vec3, camera, width = 1080, height = 1920) {
  const v = vec3.clone().project(camera);
  return {
    x: Math.round(((v.x + 1) * 0.5) * width / 4) * 4,   // snap to 4px pixel grid!
    y: Math.round(((-v.y + 1) * 0.5) * height / 4) * 4,
    visible: v.z < 1.0,
  };
}
```
Draw each callout snapped to the 4px pixel grid:
1. Dark drop-outline line (`#141829`, 6px) + crisp white inner line (`#ffffff`, 2px) from anchor `(ax, ay)` to label box `(lx, ly)`.
2. Anchor reticle: `12×12` dark square + `6×6` cream/white inner square at `(ax, ay)`.
3. Label pill: cream fill (`#faf3de`), 4px dark border (`#141829`), 8px colored left accent bar, bold dark uppercase/Thai text.

## 5. Deterministic Phase Integration (Crucial for `hf-seek`!)

When speed (`speedFactor(t)`) changes across acts (e.g., `1/256` → `1/128` → `1/64` → ... → `1.0`), **never** compute `angle = omega * speedFactor(t) * t` (that causes phase jumps when `speedFactor` changes!).
Instead, precompute a **cumulative phase table** `phaseAtFrame[f]` at startup (`f = 0..TOTAL_FRAMES`):
```js
const phaseAtFrame = new Float64Array(TOTAL_FRAMES + 1);
for (let f = 1; f <= TOTAL_FRAMES; f++) {
  const t = (f - 0.5) / FPS;
  phaseAtFrame[f] = phaseAtFrame[f - 1] + (BASE_FREQ_HZ * speedFactor(t)) / FPS;
}
```
Then on `hf-seek` at time `t`, interpolate `phaseAtFrame` linearly — guaranteeing **silky-smooth, zero-glitch, 100% deterministic** kinematics at any sought frame!

## 6. RPM-Synced Procedural Mechanical Audio (Python NumPy)

Use the **exact same `speedFactor(t)` schedule** in Python:
1. Integrate `phase[n]` sample-by-sample at `48000 Hz`: `dphi = (BASE_EVENT_HZ * speedFactor(t)) / 48000.0`.
2. Whenever `floor(phase[n])` increments (an event edge — snip, click, gear tooth, piston strike), trigger a short damped metallic impulse (`bandpass noise burst 2.5–6.5 kHz + resonant ping`) with slight stereo spread.
3. Add a continuous motor/mechanism hum whose fundamental tracks `BASE_MOTOR_HZ * speedFactor(t)` (clipped/scaled musically so low speeds feel like tactile clicks and high speeds fuse into a realistic electric whir rising **one octave per `2x` step**).
4. Add crisp UI transition clicks on act/signboard changes and a bright 2-note ascending micro-chime on each `x2 FASTER!` flash.
5. Soft-clip (`np.tanh`), write 16-bit stereo WAV, and master with FFmpeg `loudnorm=I=-15:TP=-1.5:LRA=11`.
