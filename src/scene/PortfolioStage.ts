import * as THREE from "three";
import { sampleChapter } from "./chapterStates";

const planetVert = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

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
  uniform float uEclipse;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  ${noise}
  void main() {
    vec3 n = normalize(vWorldNormal);
    vec3 v = normalize(vViewDir);
    vec3 s = normalize(uSun);

    // latitude bands warped by fbm, slowly drifting
    float warp = fbm(vPos * 2.2 + vec3(uTime * 0.02, 0.0, 0.0));
    float bands = sin(vPos.y * 9.0 + warp * 4.0) * 0.5 + 0.5;
    float detail = fbm(vPos * 7.0 - uTime * 0.01);
    vec3 base = uSurface * (0.55 + 0.35 * bands + 0.25 * detail);

    float ndl = dot(n, s);
    float day = smoothstep(-0.12, 0.35, ndl) * (1.0 - uEclipse * 0.88);
    float terminator = smoothstep(-0.12, 0.05, ndl) * (1.0 - smoothstep(0.05, 0.3, ndl));

    vec3 col = base * day;
    col += uAtmo * terminator * 0.18 * (1.0 - uEclipse * 0.5);
    // faint night side so the silhouette survives
    col += base * 0.025;

    // fresnel rim on the lit side + eclipse corona
    float fres = pow(1.0 - max(dot(v, n), 0.0), 3.0);
    col += uAtmo * fres * (0.25 + 0.75 * smoothstep(-0.3, 0.6, ndl)) * (0.8 + uPulse * 0.8) * (1.0 - uEclipse * 0.35);
    col += mix(uAtmo, vec3(1.0, 0.98, 0.94), 0.55) * pow(fres, 1.35) * uEclipse * 1.45;

    // specular glint
    vec3 h = normalize(s + v);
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
  uniform float uEclipse;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vec3 n = normalize(vWorldNormal);
    float rim = pow(1.0 - abs(dot(normalize(vViewDir), n)), 2.6);
    float lit = smoothstep(-0.4, 0.7, dot(n, normalize(uSun)));
    float baseA = rim * (0.15 + 0.85 * lit) * (0.9 + uPulse);
    float coronaA = pow(rim, 1.4) * uEclipse * 0.95;
    vec3 col = mix(uAtmo, vec3(0.98, 0.97, 0.94), uEclipse * 0.45);
    float a = min(1.0, baseA * (1.0 - uEclipse * 0.4) + coronaA);
    gl_FragColor = vec4(col * a, a);
  }
`;

// Small, static, non-blinking random stars
const starVert = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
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

type Meteor = {
  line: THREE.Line;
  mat: THREE.LineBasicMaterial;
  active: boolean;
  age: number;
  life: number;
  start: THREE.Vector3;
  vel: THREE.Vector3;
  len: number;
};

export class PortfolioStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private planetGroup = new THREE.Group();
  private planetMat: THREE.ShaderMaterial;
  private atmoMesh: THREE.Mesh;
  private atmoMat: THREE.ShaderMaterial;
  private ring: THREE.Mesh;
  private ring2: THREE.Mesh;
  private ringMat: THREE.MeshBasicMaterial;
  private ring2Mat: THREE.MeshBasicMaterial;
  private starLayers: THREE.Points[] = [];
  private starMat: THREE.ShaderMaterial;
  private meteors: Meteor[] = [];
  private clock = new THREE.Clock();
  private raf = 0;
  private scrollSm = 0;
  private spin = 0;
  private running = true;
  private reduced: boolean;
  private mobile = false;

  // springs & easter-egg state
  private pointer = new THREE.Vector2();
  private pointerTarget = new THREE.Vector2();
  private pulse = 0;
  private progress = 0;
  private progressTarget = 0;
  private scrollPx = 0;
  private wireframe = false;
  private eclipseClock = 0;
  private eclipseLevel = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    this.camera.position.set(0, 0, 6);

    // standalone planet
    this.planetMat = new THREE.ShaderMaterial({
      vertexShader: planetVert,
      fragmentShader: planetFrag,
      uniforms: {
        uSun: { value: new THREE.Vector3(1, 0.4, 0.6) },
        uSurface: { value: new THREE.Color() },
        uAtmo: { value: new THREE.Color() },
        uTime: { value: 0 },
        uPulse: { value: 0 },
        uEclipse: { value: 0 },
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
        uEclipse: { value: 0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(1.14, 96, 96), this.atmoMat);
    this.planetGroup.add(this.atmoMesh);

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

    // starfield: three static parallax layers
    this.starMat = new THREE.ShaderMaterial({
      vertexShader: starVert,
      fragmentShader: starFrag,
      uniforms: { uDpr: { value: this.renderer.getPixelRatio() } },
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

    // meteor pool (only fired by the double-click space easter egg)
    for (let i = 0; i < 6; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
      const mat = new THREE.LineBasicMaterial({ color: 0xeceee8, transparent: true, opacity: 0, depthWrite: false });
      const line = new THREE.Line(geo, mat);
      line.visible = false;
      this.scene.add(line);
      this.meteors.push({
        line,
        mat,
        active: false,
        age: 0,
        life: 0.7,
        start: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        len: 1.6,
      });
    }

    this.resize();
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.loop();
  }

  setPointer(nx: number, ny: number) {
    this.pointerTarget.set(nx, ny);
  }

  impulse(strength = 1) {
    this.pulse = Math.max(this.pulse, strength);
  }

  setScroll(progress: number, px: number) {
    this.progressTarget = progress;
    this.scrollPx = px;
  }

  toggleWireframe() {
    this.wireframe = !this.wireframe;
    this.planetMat.wireframe = this.wireframe;
    this.ringMat.wireframe = this.wireframe;
    this.ring2Mat.wireframe = this.wireframe;
    this.atmoMesh.visible = !this.wireframe;
    this.pulse = 1;
  }

  triggerEclipse() {
    this.eclipseClock = 8.5;
    this.pulse = 0.85;
  }

  triggerMeteorShower() {
    this.spin += 0.9;
    this.pulse = 0.9;
    for (let i = 0; i < this.meteors.length; i++) {
      const slot = this.meteors[i];
      slot.active = true;
      slot.age = -i * 0.13;
      slot.life = 0.55 + Math.random() * 0.4;
      slot.len = 1.4 + Math.random() * 1.4;
      slot.start.set((Math.random() - 0.25) * 20, 3.5 + Math.random() * 7, -12 - Math.random() * 14);
      const speed = 13 + Math.random() * 9;
      const ang = -0.35 - Math.random() * 0.45;
      slot.vel.set(-Math.cos(ang) * speed, Math.sin(ang) * speed, 0);
      slot.line.visible = false;
    }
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
    this.starMat.uniforms.uDpr.value = this.renderer.getPixelRatio();
  };

  private loop = () => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const motion = this.reduced ? 0 : 1;

    // damped springs
    const k = 1 - Math.exp(-dt * 6);
    this.pointer.lerp(this.pointerTarget, k);

    // fast settle (~0.5s) so it stops when you stop; fast scrolls add a spin
    const prevProgress = this.progress;
    this.progress += (this.progressTarget - this.progress) * (1 - Math.exp(-dt * 9));
    this.spin += (this.progress - prevProgress) * 2.4;
    this.scrollSm += (this.scrollPx / (window.innerHeight || 1) - this.scrollSm) * (1 - Math.exp(-dt * 9));
    this.pulse *= Math.exp(-dt * 2.5);

    if (this.eclipseClock > 0) this.eclipseClock = Math.max(0, this.eclipseClock - dt);
    const targetEclipse = this.eclipseClock > 1.2 ? 1 : this.eclipseClock / 1.2;
    this.eclipseLevel += (targetEclipse - this.eclipseLevel) * (1 - Math.exp(-dt * 3.2));

    const s = sampleChapter(this.progress);

    // standalone planet placement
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
    this.ringMat.opacity = (this.wireframe ? 0.55 : 0.28) + this.pulse * 0.4;
    this.ring2Mat.opacity = s.ring2 * ((this.wireframe ? 0.45 : 0.22) + this.pulse * 0.3);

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
    this.planetMat.uniforms.uEclipse.value = this.eclipseLevel;
    this.atmoMat.uniforms.uPulse.value = this.pulse * 0.6;
    this.atmoMat.uniforms.uEclipse.value = this.eclipseLevel;

    // star parallax from pointer and scroll depth
    for (const layer of this.starLayers) {
      const d = layer.userData.depth as number;
      const f = 8 / d;
      layer.position.x = -this.pointer.x * f * 0.6 * motion;
      layer.position.y = this.scrollSm * f * 1.2 * motion - this.pointer.y * f * 0.4 * motion;
    }

    // active easter-egg meteors
    if (motion > 0) {
      for (const m of this.meteors) {
        if (!m.active) continue;
        m.age += dt;
        if (m.age < 0) continue;
        if (m.age >= m.life) {
          m.active = false;
          m.line.visible = false;
          continue;
        }
        m.line.visible = true;
        const p = m.age / m.life;
        const headX = m.start.x + m.vel.x * m.age;
        const headY = m.start.y + m.vel.y * m.age;
        const dir = m.vel.clone().normalize();
        const tailLen = m.len * Math.sin(p * Math.PI);
        const attr = m.line.geometry.getAttribute("position") as THREE.BufferAttribute;
        attr.setXYZ(0, headX, headY, m.start.z);
        attr.setXYZ(1, headX - dir.x * tailLen, headY - dir.y * tailLen, m.start.z);
        attr.needsUpdate = true;
        m.mat.opacity = Math.sin(p * Math.PI) * 0.65;
      }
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
