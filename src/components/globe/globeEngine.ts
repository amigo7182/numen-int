// Dotted globe renderer for the Numen hero (Canvas 2D, orthographic projection).
// Framework-free: React wraps it in Globe.tsx. Same behaviour as the approved design:
// an intro reveal, an auto "scan" that turns each capital under the centre crosshair,
// drag with capped inertia, click a capital to focus it, hover labels, corridor arcs,
// reduced-motion support, and pausing when off-screen or in a hidden tab.

export interface GlobeCity {
  id: string;
  name: string;
  country?: string;
  lat: number;
  lon: number;
  /** Capitals the globe cycles through and that the hero's buttons control. */
  scan?: boolean;
}

export type GlobeArc = [string, string];

export interface GlobeOptions {
  cities: GlobeCity[];
  arcs?: GlobeArc[];
  landBits: string;
  landPointCount: number;
  /** Index into the scan cities to start on. */
  initialIndex?: number;
  autoScan?: boolean;
  showCorridors?: boolean;
  /** Globe radius as a share of the canvas's shorter side. Matches the SVG ring in GlobeInstrument. */
  radiusRatio?: number;
  /** How long each capital stays in focus, in ms. */
  holdMs?: number;
  /** Called when the globe moves focus on its own (auto-scan) or a capital's dot is clicked. */
  onFocus?: (index: number) => void;
}

interface Vec3 { 0: number; 1: number; 2: number }
interface CityState extends GlobeCity { v: Vec3 }
interface Tween { t0: number; dur: number; l0: number; dl: number; p0: number; dp: number }
interface Drag { x: number; y: number; lam: number; phi: number; moved: number; t: number; lx: number; ly: number }

const MAROON = '107,15,28';
const TAU = Math.PI * 2;
const D2R = Math.PI / 180;

const landCache = new Map<string, Float32Array>();

function decodeLand(bits: string, count: number): Float32Array {
  const key = count + ':' + bits.length + ':' + bits.slice(0, 32);
  const hit = landCache.get(key);
  if (hit) return hit;
  const bin = atob(bits);
  const ga = Math.PI * (3 - Math.sqrt(5));
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    if (!((bin.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
    const z = 1 - ((i + 0.5) * 2) / count;
    const r = Math.sqrt(1 - z * z);
    const th = i * ga;
    out.push(r * Math.cos(th), r * Math.sin(th), z);
  }
  const arr = new Float32Array(out);
  landCache.set(key, arr);
  return arr;
}

function vec(lat: number, lon: number): Vec3 {
  const p = lat * D2R;
  const l = lon * D2R;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
}

function makeArc(a: Vec3, b: Vec3): Float32Array {
  const S = 48;
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  const so = Math.sin(om) || 1;
  const h = 0.04 + (0.22 * om) / Math.PI;
  const pts = new Float32Array((S + 1) * 3);
  for (let i = 0; i <= S; i++) {
    const t = i / S;
    const ka = Math.sin((1 - t) * om) / so;
    const kb = Math.sin(t * om) / so;
    const lift = 1 + h * Math.sin(Math.PI * t);
    pts[i * 3] = (a[0] * ka + b[0] * kb) * lift;
    pts[i * 3 + 1] = (a[1] * ka + b[1] * kb) * lift;
    pts[i * 3 + 2] = (a[2] * ka + b[2] * kb) * lift;
  }
  return pts;
}

const wrapLon = (v: number) => (((v % 360) + 540) % 360) - 180;
const clampLat = (v: number) => Math.max(-25, Math.min(75, v));

export class GlobeEngine {
  /** Index (into the scan cities) currently in focus. */
  index: number;

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private opts: GlobeOptions;
  private reduce: boolean;
  private cities: CityState[];
  private scan: CityState[];
  private arcs: Float32Array[];
  private land: Float32Array;
  private scratch: Float32Array;
  private proj: Float32Array;
  private lam: number;
  private phi: number;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private R = 0;
  private cx = 0;
  private cy = 0;
  private t0: number;
  private last: number;
  private intro: number;
  private tween: Tween | null = null;
  private holdUntil = 0;
  private pausedUntil = 0;
  private drag: Drag | null = null;
  private inertia = false;
  private vel: [number, number] = [0, 0];
  private hover = -1;
  private visible = true;
  private raf = 0;
  private autoScan: boolean;
  private showCorridors: boolean;
  private cleanup: Array<() => void> = [];

  constructor(canvas: HTMLCanvasElement, opts: GlobeOptions) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('GlobeEngine: 2D canvas context unavailable');
    this.ctx = ctx;
    this.opts = opts;
    this.autoScan = opts.autoScan !== false;
    this.showCorridors = opts.showCorridors !== false;
    this.reduce = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const byId: Record<string, CityState> = {};
    this.cities = opts.cities.map((c) => {
      const o: CityState = { ...c, v: vec(c.lat, c.lon) };
      byId[c.id] = o;
      return o;
    });
    this.scan = this.cities.filter((c) => c.scan);
    if (!this.scan.length) throw new Error('GlobeEngine: at least one city needs scan: true');
    this.arcs = (opts.arcs || []).filter(([a, b]) => byId[a] && byId[b]).map(([a, b]) => makeArc(byId[a].v, byId[b].v));
    this.land = decodeLand(opts.landBits, opts.landPointCount);
    this.scratch = new Float32Array(this.land.length);
    this.proj = new Float32Array(this.cities.length * 3);

    this.index = Math.min(Math.max(0, opts.initialIndex || 0), this.scan.length - 1);
    const first = this.scan[this.index];
    const now = performance.now();
    this.t0 = now;
    this.last = now;
    this.intro = this.reduce ? 1 : 0;
    this.lam = this.reduce ? first.lon : first.lon - 38;
    this.phi = this.reduce ? first.lat : first.lat - 14;
    if (this.reduce) {
      this.holdUntil = Infinity;
    } else {
      this.tween = { t0: now + 150, dur: 2100, l0: this.lam, dl: first.lon - this.lam, p0: this.phi, dp: first.lat - this.phi };
    }

    this.bindEvents();
    this.resize();
  }

  /** Turn the globe to a scan city. `user` pauses the auto-scan for a while; `notify` fires onFocus. */
  goTo(index: number, { user = false, notify = false }: { user?: boolean; notify?: boolean } = {}): void {
    const c = this.scan[index];
    if (!c) return;
    this.index = index;
    const dl = wrapLon(c.lon - this.lam);
    const dp = c.lat - this.phi;
    const dist = Math.sqrt(dl * dl + dp * dp);
    const now = performance.now();
    this.inertia = false;
    this.tween = { t0: now, dur: this.reduce ? 0 : Math.max(900, Math.min(2200, 700 + dist * 26)), l0: this.lam, dl, p0: this.phi, dp };
    if (user) this.pausedUntil = now + 9000;
    if (notify) this.opts.onFocus?.(index);
    this.kick();
  }

  setOptions(p: { autoScan?: boolean; showCorridors?: boolean }): void {
    if (p.autoScan !== undefined) this.autoScan = p.autoScan;
    if (p.showCorridors !== undefined) this.showCorridors = p.showCorridors;
    this.kick();
  }

  /** Renames cities by id, e.g. when the page language changes. Names show in the hover label. */
  setCityNames(names: Record<string, string>): void {
    for (const city of this.cities) city.name = names[city.id] ?? city.name;
    this.kick();
  }

  destroy(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.cleanup.forEach((fn) => fn());
    this.cleanup = [];
  }

  // ---------- setup ----------

  private bindEvents(): void {
    const canvas = this.canvas;
    const toLocal = (e: PointerEvent): [number, number] => {
      const r = canvas.getBoundingClientRect();
      const s = this.w / (r.width || 1); // layout px per screen px (handles CSS zoom/transforms)
      return [(e.clientX - r.left) * s, (e.clientY - r.top) * s];
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const [x, y] = toLocal(e);
      this.drag = { x, y, lam: this.lam, phi: this.phi, moved: 0, t: performance.now(), lx: x, ly: y };
      this.tween = null;
      this.inertia = false;
      this.vel = [0, 0];
      try { canvas.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = toLocal(e);
      const d = this.drag;
      if (d) {
        const k = 180 / Math.PI / (this.R || 1);
        d.moved = Math.max(d.moved, Math.abs(x - d.x) + Math.abs(y - d.y));
        this.lam = d.lam - (x - d.x) * k;
        this.phi = clampLat(d.phi + (y - d.y) * k);
        const t = performance.now();
        const dt = Math.max(8, t - d.t);
        const cap = 0.35; // degrees per ms
        const vx = (-(x - d.lx) * k) / dt;
        const vy = ((y - d.ly) * k) / dt;
        this.vel = [
          Math.max(-cap, Math.min(cap, this.vel[0] * 0.5 + vx * 0.5)),
          Math.max(-cap, Math.min(cap, this.vel[1] * 0.5 + vy * 0.5)),
        ];
        d.t = t; d.lx = x; d.ly = y;
        this.pausedUntil = t + 7000;
        canvas.style.cursor = 'grabbing';
        this.kick();
        return;
      }
      const h = this.hit(x, y);
      if (h !== this.hover) {
        this.hover = h;
        canvas.style.cursor = h >= 0 && this.cities[h].scan ? 'pointer' : 'grab';
        this.kick();
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = this.drag;
      if (!d) return;
      this.drag = null;
      canvas.style.cursor = 'grab';
      if (d.moved < 5) {
        const [x, y] = toLocal(e);
        const h = this.hit(x, y);
        if (h >= 0 && this.cities[h].scan) this.goTo(this.scan.indexOf(this.cities[h]), { user: true, notify: true });
      } else if (!this.reduce) {
        if (performance.now() - d.t > 90) this.vel = [0, 0];
        this.inertia = Math.abs(this.vel[0]) + Math.abs(this.vel[1]) > 0.002;
      }
      this.lam = wrapLon(this.lam);
      this.kick();
    };
    const onLeave = () => {
      if (this.hover !== -1) { this.hover = -1; this.kick(); }
    };
    const onVis = () => { if (!document.hidden) this.kick(); };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);
    this.cleanup.push(() => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(canvas);
      this.cleanup.push(() => ro.disconnect());
    }
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries.some((x) => x.isIntersecting);
        if (this.visible) this.kick();
      });
      io.observe(canvas);
      this.cleanup.push(() => io.disconnect());
    }
  }

  private resize(): void {
    const w = Math.max(1, this.canvas.clientWidth);
    const h = Math.max(1, this.canvas.clientHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.w = w; this.h = h; this.dpr = dpr;
    this.cx = w / 2; this.cy = h / 2;
    this.R = Math.min(w, h) * (this.opts.radiusRatio ?? 0.36);
    this.kick();
  }

  // ---------- loop ----------

  private kick(): void {
    if (this.raf) return;
    this.raf = requestAnimationFrame((now) => {
      this.raf = 0;
      const more = this.step(now);
      if (more && this.visible && !document.hidden) this.kick();
    });
  }

  private hit(x: number, y: number): number {
    let best = -1;
    let bd = 15 * 15;
    for (let i = 0; i < this.cities.length; i++) {
      if (this.proj[i * 3 + 2] < 0.08) continue;
      const dx = this.proj[i * 3] - x;
      const dy = this.proj[i * 3 + 1] - y;
      const d = dx * dx + dy * dy - (this.cities[i].scan ? 30 : 0);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  private step(now: number): boolean {
    const dt = Math.min(64, now - this.last);
    this.last = now;
    let busy = !this.reduce;
    if (this.intro < 1) { this.intro = Math.min(1, (now - this.t0) / 1700); busy = true; }
    if (this.inertia && !this.drag) {
      this.lam += this.vel[0] * dt;
      this.phi = clampLat(this.phi + this.vel[1] * dt);
      const decay = Math.pow(0.94, dt / 16);
      this.vel[0] *= decay; this.vel[1] *= decay;
      if (Math.abs(this.vel[0]) + Math.abs(this.vel[1]) < 0.0004) this.inertia = false;
      busy = true;
    }
    const tw = this.tween;
    if (tw && now >= tw.t0) {
      const t = tw.dur > 0 ? Math.min(1, (now - tw.t0) / tw.dur) : 1;
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.lam = tw.l0 + tw.dl * e;
      this.phi = tw.p0 + tw.dp * e;
      if (t >= 1) {
        this.tween = null;
        this.lam = wrapLon(this.lam);
        this.holdUntil = now + (this.opts.holdMs ?? 2700);
      }
      busy = true;
    }
    if (this.autoScan && !this.reduce && !this.drag && !this.inertia && !this.tween && now > this.pausedUntil && now > this.holdUntil) {
      this.goTo((this.index + 1) % this.scan.length, { notify: true });
    }
    this.draw(now);
    return busy || !!this.drag || this.inertia || !!this.tween;
  }

  // ---------- drawing ----------

  private draw(now: number): void {
    const { ctx, R, cx, cy } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    if (R <= 0) return;
    const ease = 1 - Math.pow(1 - this.intro, 3);
    const lam = this.lam * D2R;
    const phi = this.phi * D2R;
    const cl = Math.cos(lam), sl = Math.sin(lam), cp = Math.cos(phi), sp = Math.sin(phi);

    // Halo and sphere body
    ctx.globalAlpha = 0.35 + 0.65 * ease;
    const halo = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.05);
    halo.addColorStop(0, `rgba(${MAROON},0.13)`);
    halo.addColorStop(1, `rgba(${MAROON},0)`);
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.05, 0, TAU); ctx.fill();
    const body = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.05, cx, cy, R);
    body.addColorStop(0, '#ffffff');
    body.addColorStop(0.7, '#fbf7f7');
    body.addColorStop(1, '#f1e6e8');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;

    // Graticule every 20 degrees
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = `rgba(${MAROON},${(0.11 * ease).toFixed(3)})`;
    ctx.beginPath();
    const seg = (lat: number, lon: number, first: boolean): boolean => {
      const p = lat * D2R, l = lon * D2R;
      const x = Math.cos(p) * Math.cos(l), y = Math.cos(p) * Math.sin(l), z = Math.sin(p);
      const c = x * cl + y * sl;
      if (sp * z + cp * c <= 0) return false;
      const X = cx + R * (y * cl - x * sl), Y = cy - R * (cp * z - sp * c);
      if (first) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      return true;
    };
    for (let lon = -180; lon < 180; lon += 20) {
      let on = false;
      for (let lat = -80; lat <= 80; lat += 4) on = seg(lat, lon, !on);
    }
    for (let lat = -60; lat <= 80; lat += 20) {
      let on = false;
      for (let lon = -180; lon <= 180; lon += 4) on = seg(lat, lon, !on);
    }
    ctx.stroke();

    // Land dots: project once, then draw in five depth buckets (one path each)
    const L = this.land, P = this.scratch, n = L.length / 3;
    for (let i = 0; i < n; i++) {
      const x = L[i * 3], y = L[i * 3 + 1], z = L[i * 3 + 2];
      const c = x * cl + y * sl;
      P[i * 3] = cx + R * (y * cl - x * sl);
      P[i * 3 + 1] = cy - R * (cp * z - sp * c);
      P[i * 3 + 2] = sp * z + cp * c;
    }
    const r0 = Math.max(0.9, R * 0.0072);
    const cut = 1 - ease; // intro reveals from the centre outward
    if (ease >= 1) {
      // far side, faintly, so the sphere reads as glass
      ctx.fillStyle = `rgba(${MAROON},0.07)`;
      ctx.beginPath();
      const rb = r0 * 0.7;
      for (let i = 0; i < n; i++) {
        if (P[i * 3 + 2] >= -0.02) continue;
        const X = P[i * 3], Y = P[i * 3 + 1];
        ctx.moveTo(X + rb, Y); ctx.arc(X, Y, rb, 0, TAU);
      }
      ctx.fill();
    }
    const alphas = [0.34, 0.5, 0.66, 0.82, 0.96];
    const sizes = [0.62, 0.74, 0.85, 0.94, 1.0];
    for (let k = 0; k < 5; k++) {
      const lo = k / 5, hi = k === 4 ? 1.01 : (k + 1) / 5;
      const rr = r0 * sizes[k];
      ctx.fillStyle = `rgba(${MAROON},${alphas[k]})`;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const z = P[i * 3 + 2];
        if (z <= 0 || z < lo || z >= hi || z < cut) continue;
        const X = P[i * 3], Y = P[i * 3 + 1];
        ctx.moveTo(X + rr, Y); ctx.arc(X, Y, rr, 0, TAU);
      }
      ctx.fill();
    }

    // Corridor arcs with a travelling highlight
    if (this.showCorridors && ease > 0.55) {
      const fade = Math.min(1, (ease - 0.55) / 0.45);
      const vis = (X: number, Y: number, z: number) => z > 0 || (X - cx) * (X - cx) + (Y - cy) * (Y - cy) > R * R;
      for (let k = 0; k < this.arcs.length; k++) {
        const A = this.arcs[k], S = A.length / 3 - 1;
        const XY = new Float32Array((S + 1) * 3);
        for (let i = 0; i <= S; i++) {
          const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2];
          const c = x * cl + y * sl;
          XY[i * 3] = cx + R * (y * cl - x * sl);
          XY[i * 3 + 1] = cy - R * (cp * z - sp * c);
          XY[i * 3 + 2] = sp * z + cp * c;
        }
        const strokeRange = (a: number, b: number, style: string, width: number) => {
          ctx.strokeStyle = style;
          ctx.lineWidth = width;
          ctx.beginPath();
          let on = false;
          for (let i = Math.max(0, a); i <= Math.min(S, b); i++) {
            const X = XY[i * 3], Y = XY[i * 3 + 1];
            if (vis(X, Y, XY[i * 3 + 2])) {
              if (on) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
              on = true;
            } else {
              on = false;
            }
          }
          ctx.stroke();
        };
        strokeRange(0, S, `rgba(${MAROON},${(0.3 * fade).toFixed(3)})`, 1);
        if (!this.reduce) {
          const ph = (now / 3400 + k * 0.37) % 1;
          const head = Math.round(ph * (S + 10)) - 5;
          strokeRange(head - 9, head, `rgba(${MAROON},${(0.9 * fade).toFixed(3)})`, 1.7);
        }
      }
    }

    // Cities
    const cs = this.cities;
    const active = this.scan[this.index];
    for (let i = 0; i < cs.length; i++) {
      const v = cs[i].v;
      const c = v[0] * cl + v[1] * sl;
      this.proj[i * 3] = cx + R * (v[1] * cl - v[0] * sl);
      this.proj[i * 3 + 1] = cy - R * (cp * v[2] - sp * c);
      this.proj[i * 3 + 2] = sp * v[2] + cp * c;
    }
    if (ease <= 0.7) return;
    const fade = Math.min(1, (ease - 0.7) / 0.3);
    for (let i = 0; i < cs.length; i++) {
      const z = this.proj[i * 3 + 2];
      if (z < 0.06) continue;
      const X = this.proj[i * 3], Y = this.proj[i * 3 + 1];
      const city = cs[i];
      ctx.globalAlpha = fade * Math.min(1, z * 3);
      if (city === active) {
        if (!this.reduce) {
          for (let q = 0; q < 2; q++) {
            const ph = (now / 2300 + q * 0.5) % 1;
            ctx.strokeStyle = `rgba(${MAROON},${((1 - ph) * 0.55).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(X, Y, 6 + ph * 22, 0, TAU); ctx.stroke();
          }
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(X, Y, 6.5, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgb(${MAROON})`;
        ctx.beginPath(); ctx.arc(X, Y, 4.6, 0, TAU); ctx.fill();
      } else if (city.scan) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(X, Y, 4.2, 0, TAU); ctx.fill();
        ctx.strokeStyle = `rgb(${MAROON})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(X, Y, 3.1, 0, TAU); ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${MAROON},0.85)`;
        ctx.beginPath(); ctx.arc(X, Y, 2.2, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    const hv = this.hover;
    if (hv >= 0 && cs[hv] !== active && this.proj[hv * 3 + 2] >= 0.08) {
      const X = this.proj[hv * 3], Y = this.proj[hv * 3 + 1];
      ctx.font = '600 12px Inter, system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.strokeText(cs[hv].name, X + 10, Y - 11);
      ctx.fillStyle = `rgb(${MAROON})`;
      ctx.fillText(cs[hv].name, X + 10, Y - 11);
    }
  }
}
