import { prefersStillness } from "./stage";

/*
 * A meadow at golden hour, drawn on the GPU. Everything is made from numbers, because by the time
 * it is needed there is no connection left to download a photograph with.
 */

const landscape = /* glsl */ `
float land(vec2 p) { return .16 * sin(p.x * .21 + .6) * cos(p.y * .17) + .7 * sin(p.y * .028 + .4) + .5 * sin(p.x * .031 + p.y * .012); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return v; }`;
/** Must match the GLSL above, so the pointer lands on the same ground. */
const land = (x: number, z: number) => 0.16 * Math.sin(x * 0.21 + 0.6) * Math.cos(z * 0.17) + 0.7 * Math.sin(z * 0.028 + 0.4) + 0.5 * Math.sin(x * 0.031 + z * 0.012);

const air = /* glsl */ `
uniform vec3 uSun;
vec3 haze(vec3 dir) { float s = max(dot(dir, uSun), 0.); return mix(vec3(.36, .47, .60), vec3(1.10, .70, .36), pow(s, 5.)) + vec3(1.6, 1., .45) * pow(s, 40.) * .35; }
vec3 fog(vec3 color, vec3 dir, float far) { return mix(color, haze(dir), 1. - exp(-far * .0036)); }`;

const trail = 12;
/** Wind that travels in gusts, plus whatever the pointer has just brushed through. */
const motion = /* glsl */ `
uniform float uTime;
uniform vec4 uTouch[${trail}];
vec2 sway(vec2 p, float phase) {
  vec2 blow = vec2(.86, .5);
  float gust = noise(p * .16 - blow * uTime * .62), ripple = noise(p * .7 - blow * uTime * 1.7);
  vec2 wind = blow * (.04 + .62 * gust * gust + .2 * ripple * gust) + vec2(sin(uTime * 2.3 + phase), cos(uTime * 1.9 + phase * 1.7)) * (.025 + .05 * gust);
  vec2 push = vec2(0);
  for (int i = 0; i < ${trail}; i++) {
    vec2 away = p - uTouch[i].xy; float r = uTouch[i].w, d = length(away);
    push += away / max(d, .02) * uTouch[i].z * exp(-d * d / (r * r));
  }
  return wind + push * min(1., 1.25 / max(length(push), .01));
}`;

const grassVertex = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aShape;
layout(location = 1) in vec4 aRoot;
layout(location = 2) in vec4 aBlade;
uniform mat4 uView; uniform vec3 uEye; uniform float uSeed;
out vec3 vWorld; out vec3 vNormal; out vec4 vLook; out float vSide;
${landscape}${motion}
void main() {
  float t = aShape.x, tall = aRoot.w;
  vec2 bow = vec2(cos(aRoot.z), sin(aRoot.z)) * aBlade.x + sway(aRoot.xy, aBlade.w) * mix(1., 1.25, uSeed);
  bow *= min(1., .96 / max(length(bow), .001));
  float rise = sqrt(1. - dot(bow, bow));
  float curl = pow(t, mix(1.7, 2.4, uSeed));
  vec3 root = vec3(aRoot.x, land(aRoot.xy), aRoot.y);
  vec3 at = root + vec3(bow.x * curl, t * mix(1., rise, t), bow.y * curl) * tall;
  vec3 tangent = normalize(vec3(bow.x * 1.7 * t, mix(1., rise, t), bow.y * 1.7 * t) + 1e-4);
  vec3 toEye = normalize(uEye - at);
  vec3 across = normalize(cross(vec3(0, 1, 0), toEye));
  vec3 own = vec3(-sin(aRoot.z), 0, cos(aRoot.z));
  own *= sign(dot(own, across) + 1e-4);
  // Blades never quite turn edge-on, or a field of them would shimmer.
  vec3 side = normalize(mix(own, across, .45));
  float blade = aBlade.y * (1. - pow(t, 2.2)) * mix(.75, 1., smoothstep(0., .25, t));
  float head = aBlade.y * mix(.22, 2.5 * sqrt(max(0., 1. - pow(abs(t - .87) / .13, 2.))), step(.74, t));
  at += side * aShape.y * mix(blade, head, uSeed);
  vWorld = at; vSide = aShape.y;
  vNormal = normalize(cross(side, tangent)) + side * aShape.y * .55;
  vLook = vec4(t, aBlade.z, aBlade.w, tall);
  gl_Position = uView * vec4(at, 1);
}`;

const grassFragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vWorld; in vec3 vNormal; in vec4 vLook; in float vSide;
uniform vec3 uEye; uniform float uSeed; uniform float uTime;
out vec4 color;
${landscape}${air}
void main() {
  float t = vLook.x, hue = vLook.y, dry = smoothstep(.86, .97, fract(vLook.z * 7.31));
  vec3 ray = vWorld - uEye; float far = length(ray); ray /= far;
  if (uSeed > .5 && t > .745) {
    // Seeds, with light getting between them.
    float grain = noise(vec2(vSide * 2.2 + vLook.z * 9., t * 95. + abs(vSide) * 5.));
    if (far < 9. && grain < abs(vSide) * .74) discard;
  }
  vec3 n = normalize(vNormal); if (dot(n, ray) > 0.) n = -n;
  vec3 root = mix(vec3(.018, .036, .010), vec3(.030, .038, .012), hue);
  vec3 tip = mix(mix(vec3(.040, .082, .018), vec3(.115, .125, .034), hue), vec3(.30, .21, .095), dry * .8);
  vec3 leaf = mix(root, tip, smoothstep(.0, .9, t));
  if (uSeed > .5) leaf = mix(vec3(.09, .11, .035), vec3(.17, .125, .062), smoothstep(.45, .8, t));
  leaf *= .82 + .36 * noise(vec2(vSide * 3.5 + vLook.z * 30., t * 4.));
  leaf *= 1. - .22 * (1. - smoothstep(.0, .22, abs(vSide))) * (1. - uSeed);
  float open = smoothstep(.02, .85, t);
  // The low sun only reaches the top of the field, and clouds drift across that.
  float sunny = smoothstep(.22, .85, t) * mix(.30, 1., smoothstep(.36, .60, noise(vWorld.xz * .075 + vec2(uTime * .02, 3.))));
  float glow = pow(max(dot(ray, uSun), 0.), 3.);
  float lit = max(dot(n, uSun), 0.) * .75 + .16, through = max(dot(-n, uSun), 0.) * .55 + glow * 1.15;
  float shine = pow(max(dot(n, normalize(uSun - ray)), 0.), 38.) * .30 * (1. - uSeed);
  vec3 sun = vec3(2.9, 1.95, 1.0);
  vec3 result = leaf * (vec3(.62, .82, 1.12) * (.05 + .72 * open) + sun * sunny * lit) + leaf * vec3(.86, .84, .30) * sun * sunny * through + sun * shine * sunny * .35;
  color = vec4(fog(result, ray, far), far);
}`;

const flowerVertex = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aShape;
layout(location = 1) in vec4 aRoot;
layout(location = 2) in vec4 aBlade;
uniform mat4 uView; uniform vec3 uEye;
out vec2 vPetal; out vec3 vWorld; out vec4 vLook;
${landscape}${motion}
void main() {
  vec2 bow = vec2(cos(aRoot.z), sin(aRoot.z)) * aBlade.x + sway(aRoot.xy, aBlade.w) * 1.1;
  bow *= min(1., .95 / max(length(bow), .001));
  vec3 head = vec3(aRoot.x, land(aRoot.xy), aRoot.y) + vec3(bow.x, sqrt(1. - dot(bow, bow)), bow.y) * aRoot.w;
  vec3 toEye = normalize(uEye - head);
  // Faces up and a little towards you, tipped by its own stem.
  vec3 face = normalize(vec3(bow.x, .62, bow.y) + toEye * .62 + vec3(cos(aBlade.w * 5.), 0, sin(aBlade.w * 5.)) * .34);
  vec3 u = normalize(cross(face, vec3(.02, 0, 1))), v = cross(face, u);
  vec3 at = head + (u * aShape.x + v * aShape.y) * aBlade.y - face * dot(aShape, aShape) * aBlade.y * .22;
  vPetal = aShape; vWorld = at; vLook = vec4(aBlade.z, aBlade.w, dot(face, toEye), 0);
  gl_Position = uView * vec4(at, 1);
}`;

const flowerFragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vPetal; in vec3 vWorld; in vec4 vLook;
uniform vec3 uEye; uniform float uTime;
out vec4 color;
${landscape}${air}
void main() {
  float r = length(vPetal), a = atan(vPetal.y, vPetal.x) / 6.28318 + vLook.y, kind = vLook.x;
  float count = kind < .5 ? 19. : kind < 1.5 ? 5. : 26.;
  float cell = floor(a * count), across = abs(fract(a * count) - .5) * 2., id = hash(vec2(cell, vLook.y * 40.));
  float reach = (kind < .5 ? .84 : kind < 1.5 ? .92 : .66) + .16 * id;
  float edge = reach * (kind < 1.5 ? 1. - .22 * pow(across, 3.) : 1. - .7 * across);
  bool gap = kind < .5 && across > .93 - smoothstep(.3, 0., r) + smoothstep(.95, .4, r) * .04;
  if (r > edge || gap) discard;
  vec3 petal = kind < .5 ? vec3(.80, .79, .74) : kind < 1.5 ? vec3(.86, .58, .02) : vec3(.36, .10, .42);
  petal *= (.80 + .20 * id) * (1. - .28 * pow(across, 2.)) * (kind < .5 ? .92 + .08 * cos(across * 18.) : 1.);
  petal *= mix(.55, 1., smoothstep(.18, .55, r));
  float middle = kind < .5 ? .27 : kind < 1.5 ? .20 : .32;
  if (r < middle) petal = (kind < 1.5 ? vec3(.80, .46, .02) : vec3(.18, .04, .24)) * (.55 + .7 * noise(vPetal * 34.)) * (.7 + .5 * smoothstep(middle, 0., r));
  vec3 ray = vWorld - uEye; float far = length(ray); ray /= far;
  float sunny = mix(.35, 1., smoothstep(.36, .60, noise(vWorld.xz * .075 + vec2(uTime * .02, 3.))));
  vec3 result = petal * (vec3(.50, .62, .82) * .75 + vec3(2.7, 1.9, 1.1) * sunny * (.24 + .55 * pow(max(dot(ray, uSun), 0.), 3.)));
  color = vec4(fog(result, ray, far), far);
}`;

const groundVertex = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aShape;
uniform mat4 uView; uniform float uWide;
out vec3 vWorld;
${landscape}
void main() {
  float z = -pow(aShape.y, 2.4) * 230. + 1.; float x = aShape.x * (3. - z * uWide);
  vWorld = vec3(x, land(vec2(x, z)), z);
  gl_Position = uView * vec4(vWorld, 1);
}`;
const groundFragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vWorld; uniform vec3 uEye; uniform float uTime; out vec4 color;
${landscape}${air}
void main() {
  vec3 ray = vWorld - uEye; float far = length(ray); ray /= far;
  float sunny = mix(.30, 1., smoothstep(.36, .60, noise(vWorld.xz * .075 + vec2(uTime * .02, 3.))));
  vec3 field = mix(vec3(.045, .080, .022), vec3(.11, .115, .036), fbm(vWorld.xz * vec2(.12, .3))) * (.6 + .8 * noise(vWorld.xz * vec2(1.4, 5.)));
  vec3 light = vec3(.5, .65, .85) * .5 + vec3(2.9, 1.95, 1.) * sunny * (.2 + .5 * pow(max(dot(ray, uSun), 0.), 3.));
  color = vec4(fog(mix(vec3(.010, .017, .006), field * light, smoothstep(12., 60., far)), ray, far), far);
}`;

const screenVertex = /* glsl */ `#version 300 es
out vec2 uv; void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 1, 1); }`;

const skyFragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 uv; uniform vec2 uLens; uniform float uTilt; uniform float uTurn; uniform float uTime; out vec4 color;
${landscape}${air}
float cover(vec2 p) { float base = fbm(p * 1.35 + fbm(p * 1.1 + 4.) * .75); return smoothstep(.47, .72, base); }
float ridge(float a, float size, float seed) { return fbm(vec2(a * size + seed, seed)) ; }
void main() {
  vec2 s = (uv * 2. - 1.) * uLens;
  vec3 dir = normalize(vec3(s.x, s.y * cos(uTilt) + sin(uTilt), -cos(uTilt) + s.y * sin(uTilt)));
  dir.xz = mat2(cos(uTurn), sin(uTurn), -sin(uTurn), cos(uTurn)) * dir.xz;
  float up = max(dir.y, 0.), s1 = max(dot(dir, uSun), 0.);
  vec3 sky = mix(haze(dir), vec3(.060, .17, .42), 1. - exp(-up * 5.2));
  sky += vec3(1., .62, .28) * (pow(s1, 14.) * .32 + pow(s1, 180.) * 1.3) + vec3(1., .86, .62) * smoothstep(.99975, .99998, s1) * 40.;
  if (up > .012) {
    // One sheet of broken cloud, shaded by how much of it lies between here and the sun.
    vec2 p = dir.xz / (up + .10) * .85 + vec2(uTime * .006, 7.3), to = normalize(uSun.xz) * .11;
    float here = cover(p), toward = cover(p + to) * .6 + cover(p + to * 2.4) * .4;
    float bright = exp(-toward * 1.9) * (1. + 2.4 * pow(s1, 8.));
    vec3 cloud = mix(vec3(.23, .28, .37), vec3(1.30, 1.02, .76), bright);
    cloud += vec3(2.4, 1.5, .7) * pow(s1, 22.) * (1. - here) * here * 3.;
    float wisps = smoothstep(.45, .95, fbm(p * vec2(.6, 2.6) + 20.)) * .28;
    sky = mix(sky, cloud, clamp(here * .92 + wisps, 0., 1.) * smoothstep(.012, .15, up));
  }
  float a = atan(dir.x, -dir.z), el = dir.y;
  float far = .040 + .050 * ridge(a, 2.6, 3.), mid = .022 + .042 * ridge(a, 4.2, 11.) ;
  sky = mix(sky, mix(vec3(.20, .29, .36), haze(dir) * .80, .66), smoothstep(.0012, -.0012, el - far));
  vec3 slope = mix(vec3(.09, .14, .09), vec3(.20, .22, .08), noise(vec2(a * 30., el * 200.))) * (1. + 1.6 * pow(s1, 6.));
  sky = mix(sky, mix(slope, haze(dir), .52), smoothstep(.0010, -.0010, el - mid));
  // A line of trees: big crowns with smaller ones of leaves on their edges.
  float crowns = .004 + .020 * smoothstep(.30, .70, noise(vec2(a * 7., 2.)));
  for (int i = 0; i < 3; i++) {
    float size = 34. * pow(2.1, float(i)), cell = floor(a * size), id = hash(vec2(cell, float(i) + 3.)), off = (fract(a * size) - .5 - (id - .5) * .3) / .62;
    crowns = max(crowns, (.012 + .024 * id * smoothstep(.25, .6, noise(vec2(cell / size * 7., 2.)))) * pow(max(0., 1. - off * off), .42) * (1. - .16 * float(i)));
  }
  float leaves = fbm(vec2(a * 330., el * 420.)), lump = noise(vec2(a * 120., el * 170.));
  crowns += (leaves - .5) * .0075;
  float crest = smoothstep(crowns - .016, crowns, el);
  vec3 tree = mix(vec3(.010, .019, .012), vec3(.075, .088, .030), smoothstep(.25, .8, leaves * .55 + lump * .5) * (.25 + .75 * crest)) * (1. + 3. * pow(s1, 5.) * crest);
  tree *= smoothstep(-.012, .012, el) * .8 + .2;
  sky = mix(sky, mix(tree, haze(dir), .16 + .16 * noise(vec2(a * 11., 6.))), smoothstep(.0009, -.0009, el - crowns));
  color = vec4(sky, 300.);
}`;

const moteVertex = /* glsl */ `#version 300 es
precision highp float;
layout(location = 1) in vec4 aRoot;
uniform mat4 uView; uniform float uTime; uniform float uScale; uniform vec3 uEye;
out vec3 vWorld; out float vFar;
${landscape}
void main() {
  float t = uTime * .22; vec2 p = vec2(mod(aRoot.x + t * (1. + aRoot.w) + 6., 12.) - 6., -.8 - mod(aRoot.y + t * .3, 9.));
  p += .3 * vec2(sin(uTime * .7 + aRoot.z * 40.), cos(uTime * .5 + aRoot.z * 60.));
  vWorld = vec3(p.x, land(p) + .45 + aRoot.z * 1.5 + .12 * sin(uTime * .9 + aRoot.w * 50.), p.y);
  gl_Position = uView * vec4(vWorld, 1); vFar = distance(vWorld, uEye);
  gl_PointSize = clamp(uScale * (.0025 + .0035 * aRoot.w) / gl_Position.w, 1.5, 26.);
}`;
const moteFragment = /* glsl */ `#version 300 es
precision highp float;
in vec3 vWorld; in float vFar; uniform vec3 uEye; out vec4 color;
${air}
void main() {
  float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
  float s = pow(max(dot(normalize(vWorld - uEye), uSun), 0.), 5.);
  color = vec4(vec3(2.6, 1.9, 1.) * (.02 + 1.5 * s) * (1. - d * d) * .55, 0);
}`;

const blurFragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D uFrom; uniform vec2 uStep; uniform float uCut; out vec4 color;
void main() {
  vec3 sum = vec3(0); float total = 0.;
  for (int i = -6; i <= 6; i++) { float w = exp(-float(i * i) / 14.); vec3 c = min(texture(uFrom, uv + uStep * float(i)).rgb, vec3(14.)); sum += max(c - uCut, 0.) * w; total += w; }
  color = vec4(sum / total, 1);
}`;

const lensFragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 uv; uniform sampler2D uScene; uniform sampler2D uBloom; uniform vec2 uSize; uniform float uTime; out vec4 color;
float blur(float far) { return clamp(abs(1. / max(far, .1) - .16) * 5.2 - .55, 0., 9.) * uSize.y / 900.; }
vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() {
  // Focused a few steps away, so the closest blades go soft like they would in a photograph.
  vec4 here = texture(uScene, uv); vec3 sum = min(here.rgb, 12.); float total = 1., mine = blur(here.a);
  for (int i = 1; i < 34; i++) {
    float r = sqrt(float(i) / 34.) * 9. * uSize.y / 900., a = float(i) * 2.39996;
    vec4 c = texture(uScene, uv + vec2(cos(a), sin(a)) * r / uSize);
    float w = smoothstep(r - 1., r + 1., c.a < here.a ? blur(c.a) : min(blur(c.a), mine));
    sum += min(c.rgb, 12.) * w; total += w;
  }
  vec3 c = sum / total + texture(uBloom, uv).rgb * .42;
  c *= 1. - .34 * pow(length((uv - .5) * vec2(1.05, .95)) * 1.25, 2.6);
  c = film(c * .80); c = mix(c, c * c * (3. - 2. * c), .28);
  c = mix(vec3(dot(c, vec3(.21, .72, .07))), c, .94);
  c = pow(c, vec3(1. / 2.2)) + (fract(sin(dot(uv * uSize + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .022;
  color = vec4(c, 1);
}`;

type Program = { use: () => void; at: (name: string) => WebGLUniformLocation | null };

/** Starts the field. Returns how to stop it, or null where the browser cannot draw one. */
export function growMeadow(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float"))) return null;
  // Some browsers imitate a graphics card on the processor and say nothing. Each frame would take a second.
  const named = gl.getExtension("WEBGL_debug_renderer_info");
  if (/swiftshader|llvmpipe|softpipe|basic render/i.test(String(gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) return null;
  const still = prefersStillness();
  const small = window.matchMedia("(pointer: coarse)").matches;

  const program = (vertex: string, fragment: string): Program => {
    const built = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
      gl.attachShader(built, shader);
    }
    gl.linkProgram(built);
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      use: () => gl.useProgram(built),
      at: (name) => {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(built, name));
        return places.get(name)!;
      },
    };
  };
  let grass: Program, flower: Program, ground: Program, sky: Program, mote: Program, blur: Program, lens: Program;
  try {
    grass = program(grassVertex, grassFragment);
    flower = program(flowerVertex, flowerFragment);
    ground = program(groundVertex, groundFragment);
    sky = program(screenVertex, skyFragment);
    mote = program(moteVertex, moteFragment);
    blur = program(screenVertex, blurFragment);
    lens = program(screenVertex, lensFragment);
  } catch (error) {
    console.warn("The meadow did not grow.", error);
    return null;
  }

  /** One shape, repeated once per plant. */
  const plants = (shape: number[]) => {
    const vao = gl.createVertexArray(), each = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, each);
    for (const slot of [1, 2]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 32, (slot - 1) * 16);
      gl.vertexAttribDivisor(slot, 1);
    }
    let count = 0;
    return {
      fill: (data: number[]) => { gl.bindBuffer(gl.ARRAY_BUFFER, each); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); count = data.length / 8; },
      draw: (mode: number) => { gl.bindVertexArray(vao); gl.drawArraysInstanced(mode, 0, shape.length / 2, count); },
    };
  };
  const strip = (steps: number) => Array.from({ length: steps + 1 }, (_, i) => [i / steps, -1, i / steps, 1]).flat();
  const nearGrass = plants(strip(9)), farGrass = plants(strip(3)), seeds = plants(strip(26));
  const flowers = plants([0, 0, ...Array.from({ length: 13 }, (_, i) => [Math.cos(i / 6 * Math.PI) * 1.05, Math.sin(i / 6 * Math.PI) * 1.05]).flat()]);
  const motes = plants([0, 0]);
  const plane: number[] = [];
  for (let y = 0; y < 70; y += 1) for (let x = 0; x < 30; x += 1) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) plane.push((x + dx) / 15 - 1, (y + dy) / 70);
  const soil = plants(plane);
  soil.fill(new Array(8).fill(0));
  const empty = gl.createVertexArray();

  let width = 0, height = 0, quality = Math.min(small ? 1.25 : 1.5, window.devicePixelRatio || 1);
  let lensX = 1, lensY = 1, sun = [0, 0, -1];
  const target = (samples: number) => ({ frame: gl.createFramebuffer(), store: samples ? gl.createRenderbuffer() : gl.createTexture() });
  const scene = target(4), depth = gl.createRenderbuffer(), sharp = target(0), glowA = target(0), glowB = target(0);
  const sizeTexture = ({ frame, store }: ReturnType<typeof target>, w: number, h: number) => {
    gl.bindTexture(gl.TEXTURE_2D, store as WebGLTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, store as WebGLTexture, 0);
  };
  const eighth = (size: number) => Math.max(1, size >> 3);

  const resize = () => {
    width = canvas.width = Math.max(1, Math.round(window.innerWidth * quality));
    height = canvas.height = Math.max(1, Math.round(window.innerHeight * quality));
    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.frame);
    for (const [store, format, slot] of [[scene.store, gl.RGBA16F, gl.COLOR_ATTACHMENT0], [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, store as WebGLRenderbuffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, format, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, store as WebGLRenderbuffer);
    }
    sizeTexture(sharp, width, height);
    sizeTexture(glowA, eighth(width), eighth(height));
    sizeTexture(glowB, eighth(width), eighth(height));
  };

  const plant = () => {
    lensY = Math.tan(0.4);
    lensX = lensY * window.innerWidth / window.innerHeight;
    // On a narrow screen the sun moves in, so it is always in the picture.
    const turn = Math.min(0.42, Math.atan(lensX) * 0.68), lift = lensX < lensY ? 0.095 : 0.17;
    sun = [Math.sin(turn) * Math.cos(lift), Math.sin(lift), -Math.cos(turn) * Math.cos(lift)];
    const { random } = Math;
    // Grass grows in clumps that lean, stand and fade together. Without them it reads as fur.
    const clumps = new Map<string, number[]>();
    const clumpAt = (x: number, z: number) => {
      const size = 0.34, cx = Math.floor(x / size), cz = Math.floor(z / size);
      let best = 9, found = [0, 0, 0];
      for (let i = -1; i < 2; i += 1) for (let j = -1; j < 2; j += 1) {
        const key = `${cx + i},${cz + j}`;
        let clump = clumps.get(key);
        if (!clump) clumps.set(key, clump = [cx + i + random(), cz + j + random(), random() * 6.283, 0.72 + random() * 0.5, random()]);
        const gap = (x / size - clump[0]) ** 2 + (z / size - clump[1]) ** 2;
        if (gap < best) { best = gap; found = clump.slice(2); }
      }
      return found;
    };
    /** Spread so the picture is equally busy near and far. */
    const spot = (from: number, to: number) => {
      const far = from * (to / from) ** random();
      return [(random() * 2 - 1) * (far * lensX * 1.12 + 0.5), -far] as const;
    };
    const blades = (count: number, from: number, to: number) => {
      const data: number[] = [];
      for (let i = 0; i < count; i += 1) {
        const [x, z] = spot(from, to), [angle, tall, hue] = clumpAt(x, z);
        const patch = 0.5 + 0.5 * Math.sin(x * 0.5 + z * 0.23) * Math.cos(z * 0.41 - x * 0.17);
        data.push(x, z, angle + (random() - 0.5) * 2.4, (0.30 + random() * 0.26) * tall * (0.8 + patch * 0.35), 0.10 + random() ** 1.6 * 0.55, (0.0019 + random() * 0.0022) * (1 + -z * 0.17), Math.min(1, hue * 0.45 + patch * 0.35 + random() * 0.25), random() * 6.283);
      }
      return data;
    };
    const share = small ? 0.45 : 1;
    nearGrass.fill(blades(Math.round(46000 * share), 0.45, 7));
    farGrass.fill(blades(Math.round(90000 * share), 6, 95));
    const tops = (count: number, from: number, to: number, make: (z: number) => number[]) => {
      const data: number[] = [];
      for (let i = 0; i < count; i += 1) { const [x, z] = spot(from, to); data.push(x, z, random() * 6.283, ...make(z)); }
      return data;
    };
    seeds.fill(tops(Math.round(2300 * share), 1.3, 40, (z) => [0.50 + random() * 0.26, 0.06 + random() * 0.22, 0.00125 * (1 + -z * 0.16), random(), random() * 6.283]));
    const heads: number[] = [], stems: number[] = [];
    // Flowers keep to their own kind, in drifts.
    for (let drift = 0; drift < 46; drift += 1) {
      const [cx, cz] = spot(1.5, 34), kind = [0, 0, 1, 1, 2][drift % 5], reach = 0.35 + -cz * 0.075;
      for (let i = 0; i < 7 + random() * 16; i += 1) {
        const swing = random() * 6.283, out = Math.sqrt(-2 * Math.log(1 - random())) * reach;
        const x = cx + Math.cos(swing) * out, z = Math.min(-1.1, cz + Math.sin(swing) * out);
        const tall = 0.44 + random() * 0.24, angle = random() * 6.283, lean = 0.05 + random() * 0.2, phase = random() * 6.283;
        heads.push(x, z, angle, tall, lean, [0.021, 0.013, 0.016][kind] * (0.8 + random() * 0.4) * (1 + -z * 0.02), kind, phase);
        stems.push(x, z, angle, tall, lean, 0.0017 * (1 + -z * 0.09), 0.2, phase);
      }
    }
    flowers.fill(heads);
    nearStems.fill(stems);
    motes.fill(Array.from({ length: small ? 60 : 130 }, () => [random() * 12, random() * 9, random(), random(), 0, 0, 0, 0]).flat());
  };
  const nearStems = plants(strip(8));

  // Where the pointer has been, so the grass takes a moment to stand back up.
  const marks = Array.from({ length: trail }, () => ({ x: 0, z: 99, force: 0, wide: 0.1 }));
  const pointer = { x: 0, y: 0, inside: false };
  let eye = [0, 0, 0], tilt = 0, turn = 0, newest = 0;
  const touch = (seconds: number) => {
    for (const mark of marks) mark.force *= Math.exp(-seconds * 1.15);
    if (!pointer.inside) return;
    const sx = pointer.x * lensX, sy = pointer.y * lensY;
    const y = sy * Math.cos(tilt) + Math.sin(tilt), z0 = -Math.cos(tilt) + sy * Math.sin(tilt);
    const x = Math.cos(turn) * sx - Math.sin(turn) * z0, z = Math.sin(turn) * sx + Math.cos(turn) * z0;
    let far = 0;
    while (far < 26 && eye[1] + y * far > land(eye[0] + x * far, eye[2] + z * far) + 0.34) far += 0.04 + far * 0.02;
    if (far >= 26) return;
    const atX = eye[0] + x * far, atZ = eye[2] + z * far, wide = 0.22 + far * 0.10;
    if (Math.hypot(marks[newest].x - atX, marks[newest].z - atZ) > wide * 0.45 || marks[newest].force < 0.2) newest = (newest + 1) % trail;
    Object.assign(marks[newest], { x: atX, z: atZ, wide, force: Math.min(1.15, marks[newest].force + seconds * 12) });
  };

  const view = () => {
    const near = 0.12, far = 420, ct = Math.cos(tilt), st = Math.sin(tilt), cy = Math.cos(turn), sy = Math.sin(turn);
    const right = [cy, 0, sy], ahead = [sy * ct, st, -cy * ct], up = [-sy * st, ct, cy * st];
    const dot = (v: number[]) => v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2];
    const rows = [[...right, -dot(right)].map((v) => v / lensX), [...up, -dot(up)].map((v) => v / lensY)];
    const forward = [...ahead, -dot(ahead)], k = (far + near) / (far - near);
    rows.push(forward.map((v, i) => v * k - (i === 3 ? 2 * far * near / (far - near) : 0)), forward);
    return new Float32Array([0, 1, 2, 3].flatMap((column) => rows.map((row) => row[column])));
  };

  let frame = 0, began = 0, last = 0, slow = 0;
  const draw = (now: number) => {
    if (gl.isContextLost()) return;
    began ||= now;
    const time = still ? 6 : (now - began) / 1000 + 6, seconds = Math.min(0.05, (now - last) / 1000);
    // Weaker graphics get a softer picture instead of a slow one, and after that a still one.
    const gap = last ? now - last : 0;
    slow = gap > 26 ? slow + Math.min(8, gap / 33) : Math.max(0, slow - 0.5);
    last = now;
    const tired = slow > 24 && quality <= 0.6;
    if (slow > 24 && !tired) { quality *= 0.78; slow = 0; resize(); }

    // Get up from the grass, then stand there breathing.
    const risen = still ? 1 : 1 - (1 - Math.min(1, (time - 6) / 3.2)) ** 3;
    eye = [Math.sin(time * 0.21) * 0.02, land(0, 0) + 0.46 + 0.50 * risen + Math.sin(time * 0.8) * 0.006, 0];
    tilt = 0.075 - 0.03 * risen + Math.sin(time * 0.33) * 0.002;
    turn += ((pointer.inside && !still ? pointer.x * 0.035 : 0) - turn) * Math.min(1, seconds * 1.6);
    touch(seconds);

    const matrix = view(), touches = new Float32Array(marks.flatMap(({ x, z, force, wide }) => [x, z, force, wide]));
    const start = (which: Program) => {
      which.use();
      gl.uniformMatrix4fv(which.at("uView"), false, matrix);
      gl.uniform3fv(which.at("uEye"), eye);
      gl.uniform3fv(which.at("uSun"), sun);
      gl.uniform1f(which.at("uTime"), time);
      gl.uniform4fv(which.at("uTouch"), touches);
    };

    gl.bindFramebuffer(gl.FRAMEBUFFER, scene.frame);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    start(sky);
    gl.uniform2f(sky.at("uLens"), lensX, lensY);
    gl.uniform1f(sky.at("uTilt"), tilt);
    gl.uniform1f(sky.at("uTurn"), turn);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    start(ground);
    gl.uniform1f(ground.at("uWide"), lensX * 1.3);
    soil.draw(gl.TRIANGLES);
    start(grass);
    gl.uniform1f(grass.at("uSeed"), 0);
    nearGrass.draw(gl.TRIANGLE_STRIP);
    farGrass.draw(gl.TRIANGLE_STRIP);
    nearStems.draw(gl.TRIANGLE_STRIP);
    gl.uniform1f(grass.at("uSeed"), 1);
    seeds.draw(gl.TRIANGLE_STRIP);
    start(flower);
    flowers.draw(gl.TRIANGLE_FAN);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    start(mote);
    gl.uniform1f(mote.at("uScale"), height);
    motes.draw(gl.POINTS);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, scene.frame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sharp.frame);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);

    gl.bindVertexArray(empty);
    const w = eighth(width), h = eighth(height);
    blur.use();
    gl.viewport(0, 0, w, h);
    const smear = (from: typeof sharp, to: typeof sharp, x: number, y: number, cut: number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
      gl.bindTexture(gl.TEXTURE_2D, from.store as WebGLTexture);
      gl.uniform2f(blur.at("uStep"), x / w, y / h);
      gl.uniform1f(blur.at("uCut"), cut);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    gl.activeTexture(gl.TEXTURE0);
    smear(sharp, glowA, 1, 0, 0.9);
    smear(glowA, glowB, 0, 1, 0);
    smear(glowB, glowA, 2.4, 0, 0);
    smear(glowA, glowB, 0, 2.4, 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    lens.use();
    gl.uniform1i(lens.at("uScene"), 0);
    gl.uniform1i(lens.at("uBloom"), 1);
    gl.uniform2f(lens.at("uSize"), width, height);
    gl.uniform1f(lens.at("uTime"), time);
    gl.bindTexture(gl.TEXTURE_2D, sharp.store as WebGLTexture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, glowB.store as WebGLTexture);
    gl.activeTexture(gl.TEXTURE0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still && !tired) frame = requestAnimationFrame(draw);
  };

  const follow = (event: PointerEvent) => {
    pointer.x = event.clientX / window.innerWidth * 2 - 1;
    pointer.y = 1 - event.clientY / window.innerHeight * 2;
    pointer.inside = true;
  };
  // Replanting takes a moment, so wait until the window has stopped changing.
  let settling = 0;
  const refit = () => {
    window.clearTimeout(settling);
    settling = window.setTimeout(() => { resize(); plant(); cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); }, 150);
  };
  resize();
  plant();
  frame = requestAnimationFrame(draw);
  window.addEventListener("pointermove", follow, { passive: true });
  window.addEventListener("pointerdown", follow, { passive: true });
  window.addEventListener("resize", refit);
  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(settling);
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("pointerdown", follow);
    window.removeEventListener("resize", refit);
    // Browsers only allow a few of these, and this one held a whole field.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
