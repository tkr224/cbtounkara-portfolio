import {
  Color,
  IcosahedronGeometry,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

/**
 * Sculpture abstraite du hero : une sphère déformée par du bruit (simplex 3D)
 * qui ondule en continu et se tourne doucement vers la souris.
 * Chargée à la demande (import dynamique) pour ne pas peser sur le premier affichage.
 */

export type SculptureOptions = {
  /** Finesse du maillage : 40 sur ordinateur, ~18 sur mobile. */
  detail: number;
  dpr: number;
  antialias: boolean;
  /** Mode réduit : mouvement très lent, pas de suivi de la souris. */
  calm: boolean;
};

export type Sculpture = {
  setPointer(x: number, y: number): void;
  setCalm(calm: boolean): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

// Bruit simplex 3D — Ian McEwan, Ashima Arts (licence MIT).
const SIMPLEX = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform vec2 uPointer;
varying vec3 vNormal;
varying vec3 vView;
varying float vRelief;

${SIMPLEX}

float relief(vec3 dir){
  float n = snoise(dir * 1.15 + vec3(uTime * 0.21, uTime * 0.16, 0.0));
  n += 0.42 * snoise(dir * 2.4 - vec3(0.0, uTime * 0.27, uTime * 0.11));
  // Renflement du côté de la souris.
  float toward = max(dot(dir, normalize(vec3(uPointer, 1.1))), 0.0);
  return n * uAmp + pow(toward, 4.0) * 0.16 * length(uPointer);
}

vec3 sculpt(vec3 p){
  vec3 dir = normalize(p);
  return dir * (1.0 + relief(dir));
}

void main(){
  vec3 dir = normalize(position);
  vec3 tangent = normalize(cross(dir, abs(dir.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 bitangent = cross(dir, tangent);
  float e = 0.012;

  vec3 p0 = sculpt(dir);
  vec3 p1 = sculpt(dir + tangent * e);
  vec3 p2 = sculpt(dir + bitangent * e);
  vec3 n = normalize(cross(p1 - p0, p2 - p0));
  if (dot(n, dir) < 0.0) n = -n;

  vRelief = length(p0) - 1.0;
  vec4 mv = modelViewMatrix * vec4(p0, 1.0);
  vNormal = normalize(normalMatrix * n);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

const fragmentShader = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uLime;
varying vec3 vNormal;
varying vec3 vView;
varying float vRelief;

void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  vec3 L = normalize(vec3(-0.55, 0.7, 0.65));

  float diffuse = clamp(dot(N, L), 0.0, 1.0);
  float specular = pow(clamp(dot(reflect(-L, N), V), 0.0, 1.0), 28.0);
  float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.2);

  vec3 color = mix(uDeep, uMid, diffuse);
  color = mix(color, uLight, smoothstep(0.6, 1.0, diffuse) * 0.5);
  color += uLight * specular * 0.4;
  // Liseré lime sur les bords et au sommet des reliefs : l'accent, pas le fond.
  color = mix(color, uLime, fresnel * 0.8);
  color = mix(color, uLime, smoothstep(0.24, 0.34, vRelief) * 0.3);

  gl_FragColor = vec4(color, 1.0);
}
`;

export function createSculpture(canvas: HTMLCanvasElement, options: SculptureOptions): Sculpture {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: options.antialias,
    powerPreference: "default",
  });
  renderer.setPixelRatio(options.dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.z = 5.4;

  const uniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.3 },
    uPointer: { value: new Vector2() },
    uDeep: { value: new Color("#0a1d2b") },
    uMid: { value: new Color("#2c5c7e") },
    uLight: { value: new Color("#F7FAFC") },
    uLime: { value: new Color("#DBFF00") },
  };
  // Les couleurs sont passées telles quelles (sRGB) au shader.
  for (const key of ["uDeep", "uMid", "uLight", "uLime"] as const) uniforms[key].value.convertLinearToSRGB();

  const geometry = new IcosahedronGeometry(1, options.detail);
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader });
  const mesh = new Mesh(geometry, material);
  scene.add(mesh);

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  let calm = options.calm;
  let frame = 0;
  let last = 0;
  let time = Math.random() * 10;
  const target = new Vector2();
  const pointer = uniforms.uPointer.value;

  const render = (now: number) => {
    frame = requestAnimationFrame(render);
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;

    time += dt * (calm ? 0.12 : 1);
    uniforms.uTime.value = time;
    uniforms.uAmp.value += ((calm ? 0.22 : 0.3) - uniforms.uAmp.value) * 0.05;

    const follow = calm ? 0 : 1;
    pointer.x += (target.x * follow - pointer.x) * 0.06;
    pointer.y += (target.y * follow - pointer.y) * 0.06;

    mesh.rotation.y = time * 0.08 + pointer.x * 0.55;
    mesh.rotation.x = -pointer.y * 0.35;
    renderer.render(scene, camera);
  };

  return {
    setPointer(x, y) {
      target.set(x, y);
    },
    setCalm(next) {
      calm = next;
    },
    start() {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(render);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
    dispose() {
      cancelAnimationFrame(frame);
      frame = 0;
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
