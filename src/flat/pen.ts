// One pen for all five styles. You say what a shape is; the style decides how it is drawn.
import type { Style, Role, RGB } from './styles';
export type Pts = number[][];
export type Opt = { sh?: number | false; line?: boolean; lw?: number; fine?: boolean; cut?: number; raw?: RGB; a?: number };
const known = new WeakMap<object, string>();
export const css = (c: RGB, a = 1) => (a === 1 && known.get(c)) || `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
/** Colour strings and shadow offsets for one style, worked out once instead of for every shape. */
type Tint = { dark: Record<Role, string>; shift: Map<number, DOMMatrix> };
const tints = new WeakMap<Style, Tint>();
function tintOf(s: Style) { let t = tints.get(s); if (!t) { for (const c of Object.values(s.pal)) known.set(c, css(c)); tints.set(s, (t = { dark: {}, shift: new Map() })); } return t; }
const shadeOf = (s: Style, role: Role, base: RGB) => css(role === 'skin' && !s.ink ? [base[0] * 0.82, base[1] * 0.66, base[2] * 0.62] : s.shade(base));
type Line = Path2D | CanvasRenderingContext2D;
/** What is remembered of a shape: its outline and where it was first drawn, and its shadow side for each direction of light. */
type Kept = { path: Path2D; x: number; y: number; key: Int32Array; by: DOMMatrix[]; dark: Path2D[] };
/** A shape and how far it has moved since it was first drawn. Most of a figure is the same from picture to picture, only shifted, so its outlines are kept and used again. */
export class Shape { constructor(public path: Path2D, public x = 0, public y = 0, public kept?: Kept) {} }
const FINE = 16384, key = new Int32Array(1024), once = new Int32Array(8192), spots: number[] = []; let size = 0, hash = 0, young = new Map<number, Kept>(), old = new Map<number, Kept>();
const begin = (kind: number) => { key[0] = hash = kind; size = 1; }, note = (v: number) => { const q = Math.round(v * FINE) | 0; key[size++] = q; hash = Math.imul(hash ^ q, 0x9e3779b1); hash ^= hash >>> 15; };
const find = () => { const h = hash >>> 2; let k = young.get(h); if (!k && (k = old.get(h))) young.set(h, k); if (!k || k.key.length !== size) return; const q = k.key; for (let i = 0; i < size; i++) if (q[i] !== key[i]) return; return k; };
/** Keep a shape from the second time it turns up. When there are too many, those not used lately go. */
const again = () => { const h = hash >>> 2, was = once[h & 8191] === h; once[h & 8191] = h; return was; }, keep = (path: Path2D, x: number, y: number) => { const k: Kept = { path, x, y, key: key.slice(0, size), by: [], dark: [] }; if (young.size > 1500) { old = young; young = new Map(); } young.set(hash >>> 2, k); return k; };
const place = (k: Kept, x: number, y: number) => new Shape(k.path, x - k.x, y - k.y, k);
/** A smooth line through these points. */
const curve = (o: Line, p: Pts, close: boolean) => {
  const n = p.length, end = close ? n : n - 1; o.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < end; i++) { const a = p[i ? i - 1 : close ? n - 1 : 0], b = p[i], c = p[i + 1 < n ? i + 1 : 0], d = p[i + 2 < n ? i + 2 : close ? (i + 2) % n : n - 1]; o.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (close) o.closePath();
}, corners = (o: Line, close: boolean) => { o.moveTo(spots[0], spots[1]); for (let i = 2; i < spots.length; i += 2) o.lineTo(spots[i], spots[i + 1]); if (close) o.closePath(); };
const NONE = {}, NOTHING = new Shape(new Path2D()); let sheet: Path2D | undefined;
export function rng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }

/** Where a canvas is drawing: its transform and size. */
export type Spot = { a: number; b: number; c: number; d: number; e: number; f: number; w: number; h: number };
/** Keep a transform in plain numbers beside the canvas. Asking the canvas for it at every shape is slow. */
export function follow(c: CanvasRenderingContext2D) {
  const m: Spot = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, w: c.canvas.width, h: c.canvas.height }, was: number[] = [], P = CanvasRenderingContext2D.prototype;
  c.save = () => { was.push(m.a, m.b, m.c, m.d, m.e, m.f); P.save.call(c); }; c.restore = () => { if (was.length) [m.a, m.b, m.c, m.d, m.e, m.f] = was.splice(-6); P.restore.call(c); };
  c.setTransform = (a?: any, b = 0, k = 0, d = 0, e = 0, f = 0) => { m.a = a; m.b = b; m.c = k; m.d = d; m.e = e; m.f = f; P.setTransform.call(c, a, b, k, d, e, f); }; c.translate = (x, y) => { m.e += m.a * x + m.c * y; m.f += m.b * x + m.d * y; P.translate.call(c, x, y); };
  c.scale = (x, y) => { m.a *= x; m.b *= x; m.c *= y; m.d *= y; P.scale.call(c, x, y); }; c.rotate = (r) => { const u = Math.cos(r), v = Math.sin(r), { a, b } = m; m.a = a * u + m.c * v; m.b = b * u + m.d * v; m.c = m.c * u - a * v; m.d = m.d * u - b * v; P.rotate.call(c, r); }; return m;
}

export class Pen {
  r = rng(5); scale = 1; /** For things that move and are drawn again and again: use shapes from the last pictures. */ live = false; /** For one piece of a long street: shapes that stay clear of it are left out. The first is for the drawing, the second for the light. */ piece?: Spot; far?: Spot; outline: Role = 'line'; heads?: number[];
  /** Remember where a face is, so the painted look can leave it clean. */
  face(x: number, y: number, r: number) { if (!this.heads || this.heads.length >= 120) return; const m = this.c.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f, R = Math.hypot(m.c, m.d) * r, e = R * 1.3, k = this.c.canvas; if (X > -e && X < k.width + e && Y > -e && Y < k.height + e) this.heads.push(X, Y, R); }
  private tint: Tint;
  constructor(public c: CanvasRenderingContext2D, public s: Style, public g: CanvasRenderingContext2D | null = null) { this.tint = tintOf(s); }
  private q(v: number) { return this.s.pixel ? Math.round(v / 4) * 4 : v; }
  col(role: Role) { return this.s.pal[role]; }
  /** Look for a shape with straight sides. Pixels round its corners, and hand-cut looks bend its long sides a little. */
  private sides(p: Pts, close: boolean) {
    const w = this.s.wob, bend = w && p.length < 9; let n = 2; spots[0] = this.q(p[0][0]); spots[1] = this.q(p[0][1]);
    for (let i = 1; i < p.length; i++) {
      const x = p[i][0], y = p[i][1]; if (bend) { const a = p[i - 1][0], b = p[i - 1][1], L = Math.hypot(x - a, y - b), m = Math.min(12, Math.floor(L / 46)); for (let k = 1; k < m; k++) { spots[n++] = a + ((x - a) * k) / m + (this.r() - 0.5) * w * 1.6; spots[n++] = b + ((y - b) * k) / m + (this.r() - 0.5) * w * 1.6; } }
      spots[n++] = this.q(x); spots[n++] = this.q(y);
    } spots.length = n; if (!this.live) return; begin(close ? 1 : 2); for (let i = 2; i < n; i += 2) { note(spots[i] - spots[0]); note(spots[i + 1] - spots[1]); } return find();
  }
  private bends(p: Pts, close: boolean) { if (!this.live) return; const x = p[0][0], y = p[0][1]; begin(close ? 3 : 4); for (let i = 1; i < p.length; i++) { note(p[i][0] - x); note(p[i][1] - y); } return find(); }
  /** Is this box, with room for lines and soft shadows, off the sheet? */
  private clear(m: Spot, l: number, t: number, r: number, b: number, room = 64 * this.scale) { const x = (l + r) / 2, y = (t + b) / 2, w = (r - l) / 2, h = (b - t) / 2, X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f, W = Math.abs(m.a) * w + Math.abs(m.c) * h + room, H = Math.abs(m.b) * w + Math.abs(m.d) * h + room; return X + W < 0 || Y + H < 0 || X - W > m.w || Y - H > m.h; }
  /** The same for a line through points, which may swing out a little between them. */
  private away(p: Pts) { if (!this.piece) return false; let l = p[0][0], r = l, t = p[0][1], b = t; for (const [x, y] of p) { if (x < l) l = x; else if (x > r) r = x; if (y < t) t = y; else if (y > b) b = y; } const w = (r - l) / 5, h = (b - t) / 5; return this.clear(this.piece, l - w, t - h, r + w, b + h); }
  private fresh(path: Path2D, x: number, y: number) { return new Shape(path, 0, 0, this.live && again() ? keep(path, x, y) : undefined); }
  poly(p: Pts, close = true) { const k = this.sides(p, close), x = spots[0], y = spots[1]; if (k) return place(k, x, y); if (this.away(p)) return NOTHING; const o = new Path2D(); corners(o, close); return this.fresh(o, x, y); }
  box(x: number, y: number, w: number, h: number) { if (this.s.pixel) { w = Math.max(4, w); h = Math.max(4, h); } return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); }
  /** A smooth closed shape through these points. */
  soft(p: Pts, close = true) { if (this.away(p)) return NOTHING; const k = this.bends(p, close), x = p[0][0], y = p[0][1]; if (k) return place(k, x, y); const o = new Path2D(); curve(o, p, close); return this.fresh(o, x, y); }
  ring(x: number, y: number, r: number, ry = r) { if (this.live) { begin(5); note(r); note(ry); const k = find(); if (k) return place(k, x, y); } if (this.piece && this.clear(this.piece, x - r, y - ry, x + r, y + ry)) return NOTHING; const o = new Path2D(); o.ellipse(x, y, Math.max(0.1, r), Math.max(0.1, ry), 0, 0, 7); return this.fresh(o, x, y); }
  /** A tapered limb with round ends. */
  limb(ax: number, ay: number, bx: number, by: number, wa: number, wb: number) { if (this.live) { begin(6); note(bx - ax); note(by - ay); note(wa); note(wb); const k = find(); if (k) return place(k, ax, ay); } const z = Math.max(wa, wb); if (this.piece && this.clear(this.piece, Math.min(ax, bx) - z, Math.min(ay, by) - z, Math.max(ax, bx) + z, Math.max(ay, by) + z)) return NOTHING; const a = Math.atan2(by - ay, bx - ax), o = new Path2D(); o.arc(ax, ay, wa, a + Math.PI / 2, a - Math.PI / 2); o.arc(bx, by, wb, a - Math.PI / 2, a + Math.PI / 2); o.closePath(); return this.fresh(o, ax, ay); }
  /** Fill, draw round, or work inside a shape with whatever colour is set. */
  pour(p: Shape) { const c = this.c; if (p === NOTHING) return; if (p.x || p.y) { c.save(); c.translate(p.x, p.y); c.fill(p.path); c.restore(); } else c.fill(p.path); }
  trace(p: Shape) { const c = this.c; if (p === NOTHING) return; if (p.x || p.y) { c.save(); c.translate(p.x, p.y); c.stroke(p.path); c.restore(); } else c.stroke(p.path); }
  within(p: Shape) { const c = this.c; if (p.x || p.y) { const o = new Path2D(); o.addPath(p.path, new DOMMatrix([1, 0, 0, 1, p.x, p.y])); c.clip(o); } else c.clip(p.path); }

  /** Fill, hard shadow on the far side from the light, cut-paper shadow or ink line: whatever this style does. */
  fill(shape: Shape, role: Role, o: Opt = NONE) {
    const { c, s, tint } = this, p = shape.path, kept = shape.kept, moved = shape.x !== 0 || shape.y !== 0, raw = o.raw, base = raw ?? s.pal[role], k = o.sh ?? 1, cast = s.drop && o.cut !== 0 && !o.fine, own = cast || moved || o.a !== undefined, edge = s.line && o.line !== false && !(s.pixel && o.fine), wide = (o.lw ?? 1) * s.line * (o.fine && !s.pixel ? 0.62 : 1);
    if (shape === NOTHING) { if (!own) { c.fillStyle = css(base); if (edge) { c.lineWidth = wide; c.strokeStyle = css(s.pal[this.outline]); c.lineJoin = 'miter'; } } return; } // Leave the pen as it would have been
    if (own) c.save(); if (moved) c.translate(shape.x, shape.y); if (o.a !== undefined) c.globalAlpha = o.a;
    if (cast) { const z = (o.cut ?? 1) * this.scale; c.shadowColor = 'rgba(10,12,30,.42)'; c.shadowBlur = 7 * z; c.shadowOffsetX = -3 * z; c.shadowOffsetY = 4 * z; }
    c.fillStyle = css(base); c.fill(p); if (cast) c.shadowColor = 'transparent';
    if (k !== false && k !== 0 && !(o.fine && s.drop)) {
      if (!sheet) { sheet = new Path2D(); sheet.rect(-1e4, -1e4, 2e4, 2e4); } let m = tint.shift.get(k); if (!m) tint.shift.set(k, (m = new DOMMatrix(s.drop ? [1, 0, 0, 1, -1.4, 1.6] : [1, 0, 0, 1, s.sun[0] * k, -s.sun[1] * k])));
      const at = kept ? kept.by.indexOf(m) : -1; let big: Path2D; if (at >= 0) big = kept!.dark[at]; else { big = new Path2D(sheet); big.addPath(p, m); if (kept) { kept.by.push(m); kept.dark.push(big); } } c.save(); c.clip(p); c.fillStyle = s.drop ? 'rgba(255,255,255,.34)' : raw ? shadeOf(s, role, base) : (tint.dark[role] ??= shadeOf(s, role, base)); c.fill(big, 'evenodd'); c.restore();
    }
    if (edge) { c.lineJoin = 'round'; c.lineWidth = wide; c.strokeStyle = css(s.pal[this.outline]); c.stroke(p); c.lineJoin = 'miter'; }
    if (own) c.restore();
  }
  rect(x: number, y: number, w: number, h: number, role: Role, o?: Opt) { this.fill(this.box(x, y, w, h), role, o); }
  /** Flat patch with no line or shadow. */
  flat(x: number, y: number, w: number, h: number, role: Role, a = 1) { const c = this.c, was = a === 1 ? 1 : c.globalAlpha; if (a !== 1) c.globalAlpha = was * a; c.fillStyle = css(this.s.pal[role]); if (this.s.pixel) { x = this.q(x); y = this.q(y); w = Math.max(4, this.q(w)); h = Math.max(4, this.q(h)); } if (!this.piece || !this.clear(this.piece, x, y, x + w, y + h, 2)) c.fillRect(x, y, w, h); if (a !== 1) c.globalAlpha = was; }
  dim(x: number, y: number, w: number, h: number, role: Role, a = 1) { const c = this.c; c.save(); c.globalAlpha *= a; c.fillStyle = css(this.s.shade(this.s.pal[role])); c.fillRect(this.q(x), this.q(y), this.q(w), this.q(h)); c.restore(); }
  stroke(p: Pts, role: Role, w: number, smooth = true) { const c = this.c; c.strokeStyle = css(this.s.pal[role]); c.lineWidth = this.s.pixel ? Math.max(4, w) : w; c.lineCap = c.lineJoin = 'round'; const k = smooth ? this.bends(p, false) : this.sides(p, false); if (k) this.trace(smooth ? place(k, p[0][0], p[0][1]) : place(k, spots[0], spots[1])); else if (this.live && again()) { const o = new Path2D(); smooth ? curve(o, p, false) : corners(o, false); c.stroke((smooth ? keep(o, p[0][0], p[0][1]) : keep(o, spots[0], spots[1])).path); } else if (!this.away(p)) { c.beginPath(); smooth ? curve(c, p, false) : corners(c, false); c.stroke(); } c.lineCap = 'butt'; c.lineJoin = 'miter'; }
  /** Light, kept on its own sheet so the printer can treat it differently in each style. */
  light(x: number, y: number, r: number, role: Role, a: number, ry = r) { const g = this.g; if (!g || (this.far && this.clear(this.far, x - r, y - ry, x + r, y + ry, 2))) return; a *= this.s.glow; const c = this.s.pal[role], d = g.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, css(c, a)); d.addColorStop(0.35, css(c, a * 0.42)); d.addColorStop(1, css(c, 0)); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, ry / r); g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  beam(p: Pts, role: Role, a: number, y0: number, y1: number) { const g = this.g; if (!g || !a) return; const c = this.s.pal[role], d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, css(c, a)); d.addColorStop(1, css(c, a * 0.12)); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = d; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); g.restore(); }
  text(t: string, x: number, y: number, size: number, role: Role) {
    if (this.s.pixel) { const u = Math.max(4, Math.round(size / 7 / 4) * 4); let cx = this.q(x - (t.length * 6 - 1) * u * 0.5); this.c.fillStyle = css(this.s.pal[role]); for (const ch of t) { (GLYPH[ch] ?? '').split('/').forEach((row, j) => [...row].forEach((b, i) => b === '1' && this.c.fillRect(cx + i * u, this.q(y - 3.5 * u) + j * u, u, u))); cx += 6 * u; } return; }
    const c = this.c; c.save(); c.font = `800 ${size}px 'Big Shoulders Stencil Variable', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if ('letterSpacing' in c) (c as any).letterSpacing = `${size * 0.09}px`; if (this.s.drop) { c.shadowColor = 'rgba(10,12,30,.5)'; c.shadowBlur = 4 * this.scale; c.shadowOffsetY = 2 * this.scale; } c.fillStyle = css(this.s.pal[role]); c.fillText(t, x + size * 0.045, y); c.restore();
  }
}
const GLYPH: Record<string, string> = { '!': '00100/00100/00100/00100/00100/00000/00100', A: '01110/10001/10001/11111/10001/10001/10001', B: '11110/10001/10001/11110/10001/10001/11110', C: '01111/10000/10000/10000/10000/10000/01111', D: '11110/10001/10001/10001/10001/10001/11110', E: '11111/10000/10000/11110/10000/10000/11111', F: '11111/10000/10000/11110/10000/10000/10000', G: '01111/10000/10000/10011/10001/10001/01111', H: '10001/10001/10001/11111/10001/10001/10001', I: '11111/00100/00100/00100/00100/00100/11111', J: '00111/00010/00010/00010/00010/10010/01100', K: '10001/10010/10100/11000/10100/10010/10001', L: '10000/10000/10000/10000/10000/10000/11111', M: '10001/11011/10101/10101/10001/10001/10001', N: '10001/11001/10101/10101/10011/10001/10001', O: '01110/10001/10001/10001/10001/10001/01110', P: '11110/10001/10001/11110/10000/10000/10000', Q: '01110/10001/10001/10001/10101/10010/01101', R: '11110/10001/10001/11110/10100/10010/10001', S: '01111/10000/10000/01110/00001/00001/11110', T: '11111/00100/00100/00100/00100/00100/00100', U: '10001/10001/10001/10001/10001/10001/01110', V: '10001/10001/10001/10001/10001/01010/00100', W: '10001/10001/10001/10101/10101/11011/10001', X: '10001/10001/01010/00100/01010/10001/10001', Y: '10001/10001/01010/00100/00100/00100/00100', Z: '11111/00001/00010/00100/01000/10000/11111', '1': '00100/01100/00100/00100/00100/00100/01110', '2': '01110/10001/00001/00110/01000/10000/11111', '3': '11110/00001/00001/01110/00001/00001/11110' };
