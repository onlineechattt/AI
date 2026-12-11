// The door viewer: an equidistant fisheye inside a small circle of glass, black around it.
// on = 1 maps the picture through the fisheye; rad = circle radius in picture heights (0 = closed); dark = fade to black.
export const PEEP = {
  uniforms: { tDiffuse: { value: null }, on: { value: 0 }, rad: { value: 9 }, dark: { value: 0 }, th: { value: 0.733 }, asp: { value: 4 / 3 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
uniform sampler2D tDiffuse; uniform float on, rad, dark, th, asp; varying vec2 vUv;
void main(){
  vec2 p = (vUv - .5) * vec2(asp, 1.);
  vec3 c;
  if (on > .5) {
    float r = length(p), rho = r / rad;
    // equidistant fisheye: angle grows linearly with radius, the source is a perspective picture
    float k = rho > 0. ? tan(min(rho, 1.15) * th) / tan(th) / rho : 1.;
    vec2 s = p / rad * .5 * k;
    vec2 q = s / vec2(asp, 1.) + .5;
    vec2 ca = (q - .5) * .012;
    c = vec3(texture2D(tDiffuse, q + ca).r, texture2D(tDiffuse, q).g, texture2D(tDiffuse, q - ca).b);
    c *= vec3(.93, 1., .95);                                   // the viewer's glass is a little green
    c *= smoothstep(1.0, .78, rho) * (1. - .25 * rho * rho);   // dark rim inside the barrel
    c += vec3(.05, .06, .05) * smoothstep(.9, 1., rho) * smoothstep(1.06, 1., rho);   // a faint glint on the rim
  } else c = texture2D(tDiffuse, vUv).rgb;
  gl_FragColor = vec4(c * (1. - dark), 1.);
}`,
};
