// Adapted from liquidglass.dev (gentpan/liquidglass, MIT License).
// Generates a Snell's-law SVG feDisplacementMap focused on the curved bottom lip of a full-width
// navbar so scrolling page content bends through the lower glass bevel in Chromium (with clean
// frosted blur fallback in Safari and Firefox).

const NS = "http://www.w3.org/2000/svg";
const XLINK = "http://www.w3.org/1999/xlink";
const NEUTRAL = 128;

const CHANNELS = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
];

function isBlink(): boolean {
  if (typeof navigator === "undefined") return false;
  const uaData = (navigator as Navigator & { userAgentData?: { brands?: Array<{ brand: string }> } }).userAgentData;
  if (uaData?.brands?.some((b) => /Chromium/.test(b.brand))) return true;
  const ua = navigator.userAgent;
  if (/Firefox\//.test(ua)) return false;
  if (/AppleWebKit\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return false;
  return /Chrome\/|Chromium\/|Edg\//.test(ua);
}

// Snell's-law surface profile matching liquidglass.dev (curvature = 4, ior = 1.5).
function buildProfile(curvature: number, ior: number): Float32Array {
  const N = 256;
  const table = new Float32Array(N + 1);
  let max = 0;
  for (let i = 0; i <= N; i++) {
    const s = Math.min(i / N, 1 - 1e-6);
    const a = Math.pow(1 - s, curvature);
    const slope = Math.pow(1 - s, curvature - 1) * Math.pow(Math.max(1 - a, 1e-9), 1 / curvature - 1);
    const theta = Math.atan(slope);
    const refracted = Math.asin(Math.sin(theta) / ior);
    const bend = Math.tan(theta - refracted);
    table[i] = bend;
    if (bend > max) max = bend;
  }
  for (let i = 0; i <= N; i++) table[i] /= max || 1;
  table[N] = 0;
  return table;
}

const PROFILE = buildProfile(4, 1.52);

function renderBottomLipMap(width: number, height: number, lipHeight: number): string {
  // 1px horizontal detail is enough for a bottom-lip lens, keeping generation <1ms on resize.
  // Use modest width (up to 256) so subtle corner bevels stay crisp while decoding fast.
  const w = Math.max(16, Math.min(256, Math.round(width * 0.25)));
  const h = Math.max(16, Math.round(height * Math.min(window.devicePixelRatio || 1, 2)));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const px = img.data;
  const N = PROFILE.length - 1;
  const lipFrac = Math.min(0.68, lipHeight / Math.max(height, 1));
  const rimWidthPx = 2.4;

  for (let j = 0; j < h; j++) {
    const fy = (j + 0.5) / h; // 0 = top, 1 = bottom
    const distFromBottomFrac = 1 - fy;
    const distFromBottomPx = distFromBottomFrac * height;

    // Convex bottom glass bevel: strongest refraction right along the lower lip, decaying smoothly upward
    const s = distFromBottomFrac / lipFrac;
    const m = s >= 1 ? 0 : PROFILE[Math.min(N, Math.round(s * N))];
    // Negative Y displacement samples slightly higher inside the glass (convex lens magnification)
    const by = Math.round(127 * m);

    // Specular glass catchlight right on the curved bottom edge
    const crisp = Math.max(0, 1 - distFromBottomPx / rimWidthPx);
    const glow = Math.max(0, 1 - distFromBottomPx / (rimWidthPx * 4.5));
    const rim = Math.min(1, 0.24 * (crisp * crisp + 0.25 * glow * glow));
    const blue = Math.min(255, NEUTRAL + Math.round(rim * 127));

    for (let i = 0; i < w; i++) {
      // Very gentle horizontal curvature near left/right edges so wide headings bend organically
      const fx = (i + 0.5) / w;
      const edgeX = Math.max(0, 1 - Math.min(fx, 1 - fx) / 0.08);
      const signX = fx < 0.5 ? 1 : -1;
      const bx = Math.round(28 * edgeX * edgeX * m * signX);

      const idx = (j * w + i) * 4;
      px[idx] = Math.max(0, Math.min(255, NEUTRAL + bx));
      px[idx + 1] = Math.max(0, Math.min(255, NEUTRAL - by));
      px[idx + 2] = blue;
      px[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

function el(name: string, attrs: Record<string, string>) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

export function attachLiquidGlassNav(target: HTMLElement): () => void {
  const fallback = "blur(14px) saturate(1.45)";
  const reducedTransparency = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  if (reducedTransparency || !isBlink()) {
    target.style.backdropFilter = fallback;
    target.style.setProperty("-webkit-backdrop-filter", fallback);
    return () => {
      target.style.backdropFilter = "";
      target.style.removeProperty("-webkit-backdrop-filter");
    };
  }

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:fixed;width:0;height:0;overflow:hidden;pointer-events:none";
  const defs = document.createElementNS(NS, "defs");
  svg.appendChild(defs);
  document.body.appendChild(svg);

  const filter = el("filter", {
    filterUnits: "objectBoundingBox",
    x: "0",
    y: "0",
    width: "1",
    height: "1",
    primitiveUnits: "objectBoundingBox",
    "color-interpolation-filters": "sRGB",
  });
  defs.appendChild(filter);

  const feImage = el("feImage", {
    x: "0",
    y: "0",
    width: "1",
    height: "1",
    preserveAspectRatio: "none",
    result: "map",
  });
  filter.appendChild(feImage);

  // Smooth optical frost before displacement so headings behind nav links stay soft while bottom lip refracts
  const feBlur = el("feGaussianBlur", {
    in: "SourceGraphic",
    stdDeviation: "0.004 0.09",
    edgeMode: "duplicate",
    result: "frosted",
  });
  filter.appendChild(feBlur);

  // Subtle RGB chromatic dispersion across the curved lip (matches liquidglass.dev)
  const displaceNodes: SVGElement[] = [];
  CHANNELS.forEach((values, i) => {
    const disp = el("feDisplacementMap", {
      in: "frosted",
      in2: "map",
      scale: "0",
      xChannelSelector: "R",
      yChannelSelector: "G",
    });
    displaceNodes.push(disp);
    filter.appendChild(disp);
    filter.appendChild(el("feColorMatrix", { type: "matrix", values, result: `ch${i}` }));
  });

  filter.appendChild(
    el("feComposite", { in: "ch0", in2: "ch1", operator: "arithmetic", k1: "0", k2: "1", k3: "1", k4: "0", result: "rg" })
  );
  filter.appendChild(
    el("feComposite", { in: "rg", in2: "ch2", operator: "arithmetic", k1: "0", k2: "1", k3: "1", k4: "0", result: "refracted" })
  );

  // Add subtle specular rim catchlight encoded in blue channel
  filter.appendChild(
    el("feColorMatrix", {
      in: "map",
      type: "matrix",
      values: `0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 2 0 ${-(2 * NEUTRAL) / 255}`,
      result: "rim",
    })
  );
  filter.appendChild(
    el("feComposite", { in: "rim", in2: "refracted", operator: "arithmetic", k1: "0", k2: "1", k3: "1", k4: "0" })
  );

  let version = 0;
  let raf = 0;
  let settleTimer = 0;
  let destroyed = false;

  const applyFilter = (w: number, h: number) => {
    if (destroyed) return;
    // Match the smooth frosted blur (~6.5px) of the previous navbar while keeping bottom-lip refraction crisp
    const blurPx = 6.5;
    feBlur.setAttribute("stdDeviation", `${(blurPx / w).toFixed(5)} ${(blurPx / h).toFixed(5)}`);

    // Blink scales feDisplacementMap (objectBoundingBox) by element width on both axes
    const refractionPx = 20;
    const baseScale = (2 * refractionPx) / w;
    const chroma = 0.12;
    const scales = [baseScale, baseScale * (1 + chroma * 0.5), baseScale * (1 + chroma)];
    displaceNodes.forEach((n, i) => n.setAttribute("scale", scales[i].toFixed(5)));

    const id = `lg-nav-${++version}`;
    filter.id = id;
    target.style.backdropFilter = `url(#${id}) saturate(1.25)`;
    target.style.removeProperty("-webkit-backdrop-filter");
  };

  const update = () => {
    raf = 0;
    if (destroyed) return;
    const w = target.offsetWidth;
    const h = target.offsetHeight;
    if (w < 8 || h < 8) return;

    const lipHeight = Math.min(28, h * 0.48);
    const dataUrl = renderBottomLipMap(w, h, lipHeight);
    if (!dataUrl) return;

    const img = new Image();
    img.src = dataUrl;
    const commit = () => {
      if (destroyed) return;
      feImage.setAttribute("href", dataUrl);
      feImage.setAttributeNS(XLINK, "xlink:href", dataUrl);
      applyFilter(w, h);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => applyFilter(w, h), 80);
    };
    if (img.decode) img.decode().then(commit, commit);
    else img.onload = commit;
  };

  const schedule = () => {
    if (!raf && !destroyed) raf = requestAnimationFrame(update);
  };

  const ro = new ResizeObserver(schedule);
  ro.observe(target);
  schedule();

  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(settleTimer);
    ro.disconnect();
    target.style.backdropFilter = "";
    target.style.removeProperty("-webkit-backdrop-filter");
    svg.remove();
  };
}
