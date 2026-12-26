import * as THREE from "three";
import { sampleChapter } from "./chapterStates";

const planetVert = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// Cheap 3D value noise for surface bands / relief.
const noise = /* glsl */ `
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; } return v; }
`;

const planetFrag = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uSurface;
  uniform vec3 uAtmo;
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  ${noise}
  void main() {
    vec3 n = normalize(vWorldNormal);
    // latitude bands warped by fbm, slowly drifting
    float warp = fbm(vPos * 2.2 + vec3(uTime * 0.02, 0.0, 0.0));
    float bands = sin(vPos.y * 9.0 + warp * 4.0) * 0.5 + 0.5;
    float detail = fbm(vPos * 7.0 - uTime * 0.01);
    vec3 base = uSurface * (0.55 + 0.35 * bands + 0.25 * detail);

    float ndl = dot(n, normalize(uSun));
    float day = smoothstep(-0.12, 0.35, ndl);
    float terminator = smoothstep(-0.12, 0.05, ndl) * (1.0 - smoothstep(0.05, 0.3, ndl));

    vec3 col = base * day;
    col += uAtmo * terminator * 0.18;
    // faint night side so the silhouette survives
    col += base * 0.025;

    // fresnel rim on the lit side
    float fres = pow(1.0 - max(dot(normalize(vViewDir), n), 0.0), 3.0);
    col += uAtmo * fres * (0.25 + 0.75 * smoothstep(-0.3, 0.6, ndl)) * (0.8 + uPulse * 0.8);

    // specular glint
    vec3 h = normalize(normalize(uSun) + normalize(vViewDir));
    col += vec3(1.0) * pow(max(dot(n, h), 0.0), 60.0) * 0.25 * day;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const atmoVert = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const atmoFrag = /* glsl */ `
  uniform vec3 uAtmo;
  uniform vec3 uSun;
  uniform float uPulse;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec3 n = normalize(vWorldNormal);
    float rim = pow(1.0 - abs(dot(normalize(vViewDir), n)), 2.6);
    float lit = smoothstep(-0.4, 0.7, dot(n, normalize(uSun)));
    float a = rim * (0.15 + 0.85 * lit) * (0.9 + uPulse);
    gl_FragColor = vec4(uAtmo * a, a);
  }
`;

const starVert = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uDpr;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = max(1.0, aSize * uDpr * (0.4 + 12.0 / -mv.z));
    vAlpha = 0.3 + 0.7 * fract(aPhase * 7.31);
    gl_Position = projectionMatrix * mv;
  }
`;

const starFrag = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vec3(0.94, 0.93, 0.91), min(1.0, a * vAlpha * 1.3));
  }
`;

export class PortfolioStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private planetGroup = new THREE.Group();
  private planetMat: THREE.ShaderMaterial;
  private atmoMat: THREE.ShaderMaterial;
  private ring: THREE.Mesh;
  private ring2: THREE.Mesh;
  private ringMat: THREE.MeshBasicMaterial;
  private ring2Mat: THREE.MeshBasicMaterial;
  private starLayers: THREE.Points[] = [];
  private starMat: THREE.ShaderMaterial;
  private clock = new THREE.Clock();
  private raf = 0;
  private scrollSm = 0;
  private spin = 0;
  private running = true;
  private reduced: boolean;

  // springs
  private pointer = new THREE.Vector2();
  private pointerTarget = new THREE.Vector2();
  private pointerVel = new THREE.Vector2();
  private pulse = 0;
  private progress = 0;
  private progressTarget = 0;
  private scrollPx = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    this.camera.position.set(0, 0, 6);

    // planet
    this.planetMat = new THREE.ShaderMaterial({
      vertexShader: planetVert,
      fragmentShader: planetFrag,
      uniforms: {
        uSun: { value: new THREE.Vector3(1, 0.4, 0.6) },
        uSurface: { value: new THREE.Color() },
        uAtmo: { value: new THREE.Color() },
        uTime: { value: 0 },
        uPulse: { value: 0 },
      },
    });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 128), this.planetMat);
    this.planetGroup.add(planet);

    this.atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmoVert,
      fragmentShader: atmoFrag,
      uniforms: {
        uAtmo: { value: new THREE.Color() },
        uSun: { value: new THREE.Vector3(1, 0.4, 0.6) },
        uPulse: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.planetGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.14, 96, 96), this.atmoMat));

    this.ringMat = new THREE.MeshBasicMaterial({ color: 0xc8d2de, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.565, 256), this.ringMat);
    this.ring.rotation.x = Math.PI / 2;
    this.ring2Mat = this.ringMat.clone();
    this.ring2Mat.opacity = 0;
    this.ring2 = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.808, 256), this.ring2Mat);
    this.ring2.rotation.x = Math.PI / 2;
    const ringPivot = new THREE.Group();
    ringPivot.add(this.ring, this.ring2);
    ringPivot.name = "ringPivot";
    this.planetGroup.add(ringPivot);

    this.scene.add(this.planetGroup);

    // starfield: three depth layers
    this.starMat = new THREE.ShaderMaterial({
      vertexShader: starVert,
      fragmentShader: starFrag,
      uniforms: { uTime: { value: 0 }, uDpr: { value: this.renderer.getPixelRatio() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const layers = [
      { count: 900, z: -30, spread: 60, size: 1.0 },
      { count: 400, z: -16, spread: 34, size: 1.5 },
      { count: 120, z: -8, spread: 18, size: 2.2 },
    ];
    for (const l of layers) {
      const g = new THREE.BufferGeometry();
      const pos = new Float32Array(l.count * 3);
      const size = new Float32Array(l.count);
      const phase = new Float32Array(l.count);
      for (let i = 0; i < l.count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * l.spread * 1.6;
        pos[i * 3 + 1] = (Math.random() - 0.5) * l.spread * 2.4;
        pos[i * 3 + 2] = l.z + (Math.random() - 0.5) * 4;
        size[i] = l.size * (0.4 + Math.pow(Math.random(), 4) * 1.6);
        phase[i] = Math.random() * Math.PI * 2;
      }
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
      g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
      const pts = new THREE.Points(g, this.starMat);
      pts.userData.depth = -l.z;
      this.starLayers.push(pts);
      this.scene.add(pts);
    }

    this.resize();
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.loop();
  }

  setPointer(nx: number, ny: number) {
    // nx, ny in -1..1
    this.pointerTarget.set(nx, ny);
  }

  impulse() {
    this.pulse = 1;
  }

  setScroll(progress: number, px: number) {
    this.progressTarget = progress;
    this.scrollPx = px;
  }

  private onVisibility = () => {
    this.running = !document.hidden;
    if (this.running) {
      this.clock.getDelta();
      this.loop();
    } else cancelAnimationFrame(this.raf);
  };

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.mobile = w < 760;
  };
  private mobile = false;

  private loop = () => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // critically damped-ish springs
    const k = 1 - Math.exp(-dt * 6);
    const prev = this.pointer.clone();
    this.pointer.lerp(this.pointerTarget, k);
    this.pointerVel.copy(this.pointer).sub(prev);
    // fast settle (about half a second) so it stops when you stop; fast scrolls add a spin
    const prevProgress = this.progress;
    this.progress += (this.progressTarget - this.progress) * (1 - Math.exp(-dt * 9));
    this.spin += (this.progress - prevProgress) * 2.4;
    this.scrollSm += (this.scrollPx / (window.innerHeight || 1) - this.scrollSm) * (1 - Math.exp(-dt * 9));

    this.pulse *= Math.exp(-dt * 2.5);

    const s = sampleChapter(this.progress);
    const motion = this.reduced ? 0 : 1;

    // planet placement; on mobile keep it centred-ish behind content
    const px = this.mobile ? s.planetX * 0.35 : s.planetX;
    const py = this.mobile ? s.planetY + 0.9 : s.planetY;
    const sc = this.mobile ? s.scale * 0.8 : s.scale;
    this.planetGroup.position.set(px + this.pointer.x * 0.12 * motion, py + this.pointer.y * 0.08 * motion, 0);
    this.planetGroup.scale.setScalar(sc);
    this.planetGroup.rotation.y = t * 0.04 * motion + this.spin * motion + this.pointer.x * 0.25 * motion;
    this.planetGroup.rotation.x = -this.pointer.y * 0.15 * motion;

    const pivot = this.planetGroup.getObjectByName("ringPivot")!;
    pivot.rotation.z = s.tilt + this.pointer.x * 0.1 * motion;
    pivot.rotation.x = 0.25 + this.pointer.y * 0.1 * motion;
    this.ring.scale.setScalar(1 + this.pulse * 0.06);
    this.ring2.scale.setScalar(1 + this.pulse * 0.1);
    this.ringMat.opacity = 0.28 + this.pulse * 0.4;
    this.ring2Mat.opacity = s.ring2 * (0.22 + this.pulse * 0.3);

    const sun = new THREE.Vector3(Math.cos(s.sunAngle), 0.35, Math.sin(s.sunAngle) * 0.6 + 0.5).normalize();
    this.planetMat.uniforms.uSun.value.copy(sun);
    this.atmoMat.uniforms.uSun.value.copy(sun);
    (this.planetMat.uniforms.uSurface.value as THREE.Color).setRGB(...s.surface);
    (this.planetMat.uniforms.uAtmo.value as THREE.Color).setRGB(...s.atmo);
    (this.atmoMat.uniforms.uAtmo.value as THREE.Color).setRGB(...s.atmo);
    this.ringMat.color.setRGB(...s.atmo);
    this.ring2Mat.color.setRGB(...s.atmo);
    this.planetMat.uniforms.uTime.value = t * motion;
    this.planetMat.uniforms.uPulse.value = this.pulse;
    this.atmoMat.uniforms.uPulse.value = this.pulse * 0.6;
    this.starMat.uniforms.uTime.value = t * motion;

    // star parallax from pointer and scroll depth
    for (const layer of this.starLayers) {
      const d = layer.userData.depth as number;
      const f = 8 / d;
      layer.position.x = -this.pointer.x * f * 0.6 * motion;
      layer.position.y = this.scrollSm * f * 1.2 * motion - this.pointer.y * f * 0.4 * motion;
    }

    this.camera.position.z = s.camZ;
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | undefined;
      mat?.dispose();
    });
    this.renderer.dispose();
  }
}
