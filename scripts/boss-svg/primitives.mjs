export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

export function intRange(rng, min, max) {
  return Math.floor(range(rng, min, max + 1));
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function jitter(rng, val, amount) {
  return val + (rng() * 2 - 1) * amount;
}

export function n(v) {
  if (!Number.isFinite(v)) {
    throw new Error(`Invalid non-finite SVG coordinate/number: ${v}`);
  }
  const rounded = Math.round(v * 10) / 10;
  if (Object.is(rounded, -0)) return "0";
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, "");
}

export function xmlEscape(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function hexToRgb(hex) {
  if (typeof hex !== "string" || !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex.trim())) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r, g, b) {
  const toHex = (x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function mixHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const k = clamp(t, 0, 1);
  return rgbToHex(a.r + (b.r - a.r) * k, a.g + (b.g - a.g) * k, a.b + (b.b - a.b) * k);
}

export function darken(hex, amount = 0.25) {
  return mixHex(hex, "#030508", amount);
}

export function lighten(hex, amount = 0.25) {
  return mixHex(hex, "#ffffff", amount);
}

export function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s, l };
}

export function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  h /= 360;
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255,
  };
}

export function shiftHue(hex, deg, satScale = 1, lightDelta = 0) {
  const { r, g, b } = hexToRgb(hex);
  const hsl = rgbToHsl(r, g, b);
  const nh = hsl.h + deg;
  const ns = clamp(hsl.s * satScale, 0, 1);
  const nl = clamp(hsl.l + lightDelta, 0.02, 0.96);
  const out = hslToRgb(nh, ns, nl);
  return rgbToHex(out.r, out.g, out.b);
}

export function jaggedCrack(rng, x1, y1, x2, y2, steps = 6, spread = 7, width = 1.6, color = "#030508", glowColor = null) {
  const pts = [{ x: x1, y: y1 }];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const off = (rng() * 2 - 1) * spread;
    pts.push({
      x: x1 + dx * t + nx * off,
      y: y1 + dy * t + ny * off,
    });
  }
  pts.push({ x: x2, y: y2 });
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${n(p.x)},${n(p.y)}`).join(" ");
  let branches = "";
  const branchCount = Math.max(1, Math.floor(steps / 3));
  for (let b = 0; b < branchCount; b++) {
    const idx = intRange(rng, 1, Math.max(1, pts.length - 2));
    const p = pts[idx];
    const ang = Math.atan2(dy, dx) + (rng() > 0.5 ? 1 : -1) * range(rng, 0.45, 1.05);
    const blen = range(rng, len * 0.16, len * 0.34);
    const mx = p.x + Math.cos(ang) * blen * 0.5 + (rng() - 0.5) * spread * 0.5;
    const my = p.y + Math.sin(ang) * blen * 0.5 + (rng() - 0.5) * spread * 0.5;
    const ex = p.x + Math.cos(ang) * blen;
    const ey = p.y + Math.sin(ang) * blen;
    branches += ` M${n(p.x)},${n(p.y)} L${n(mx)},${n(my)} L${n(ex)},${n(ey)}`;
  }
  const fullD = d + branches;
  if (glowColor) {
    return `<path d="${fullD}" fill="none" stroke="${glowColor}" stroke-width="${n(width * 2.1)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/><path d="${fullD}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<path d="${fullD}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function fangRow(rng, x1, y1, x2, y2, curveY = 0, count = 8, minLen = 5, maxLen = 13, dir = 1, fill = "#e5dec9", edgeFill = "#030508") {
  let out = "";
  const dx = x2 - x1;
  const dy = y2 - y1;
  const span = Math.hypot(dx, dy) || 1;
  const stepW = span / Math.max(2, count);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const bx = x1 + dx * t;
    const by = y1 + dy * t + 4 * curveY * t * (1 - t);
    const isCanine = i === 1 || i === count - 2 || (count >= 7 && i === Math.floor(count / 2));
    const len = isCanine ? range(rng, maxLen * 0.88, maxLen * 1.15) : range(rng, minLen, (minLen + maxLen) * 0.56);
    const hw = clamp(stepW * (isCanine ? 0.42 : 0.34), 1.6, 5.2);
    const lean = (t - 0.5) * 4.5;
    const tipX = bx + lean + (rng() - 0.5) * 1.2;
    const tipY = by + dir * len;
    const midX = bx + lean * 0.45 + (bx < (x1 + x2) / 2 ? 1.1 : -1.1);
    const midY = by + dir * len * 0.55;
    out += `<path d="M${n(bx - hw)},${n(by)} Q${n(midX - hw * 0.25)},${n(midY)} ${n(tipX)},${n(tipY)} Q${n(midX + hw * 0.3)},${n(midY)} ${n(bx + hw)},${n(by)} Z" fill="${fill}" stroke="${edgeFill}" stroke-width="1" stroke-linejoin="round"/>`;
  }
  return out;
}

export function lampreyVortex(rng, cx, cy, rx, ry, rings = 3, darkFill = "#030508", throatGlow = "#ef4444", toothFill = "#e2dcc8") {
  let out = `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${darkFill}" stroke="#030508" stroke-width="2.4"/>`;
  out += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * 0.58)}" ry="${n(ry * 0.58)}" fill="${throatGlow}" opacity="0.28"/>`;
  out += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * 0.28)}" ry="${n(ry * 0.28)}" fill="#010203"/>`;
  for (let r = 0; r < rings; r++) {
    const scale = 0.94 - r * 0.23;
    const cnt = Math.max(8, 16 - r * 3);
    const tFill = r === 0 ? toothFill : mixHex(toothFill, throatGlow, 0.22 * r);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + r * 0.28;
      const px = cx + Math.cos(a) * rx * scale;
      const py = cy + Math.sin(a) * ry * scale;
      const inwardLen = (rx * 0.24) * (1 - r * 0.16) * range(rng, 0.85, 1.18);
      const tx = px - Math.cos(a) * inwardLen;
      const ty = py - Math.sin(a) * inwardLen;
      const perpX = -Math.sin(a) * (2.6 - r * 0.5);
      const perpY = Math.cos(a) * (2.6 - r * 0.5);
      out += `<path d="M${n(px - perpX)},${n(py - perpY)} L${n(tx)},${n(ty)} L${n(px + perpX)},${n(py + perpY)} Z" fill="${tFill}" stroke="#030508" stroke-width="0.7"/>`;
    }
  }
  return out;
}

export function chainPath(x1, y1, x2, y2, sag = 12, linkSize = 6.5, stroke = "#4b5563", highlight = "#9ca3af") {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const count = Math.max(3, Math.floor(dist / (linkSize * 1.45)));
  let out = "";
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = x1 + dx * t;
    const y = y1 + dy * t + 4 * sag * t * (1 - t);
    const tangentAngle = Math.atan2(dy + 4 * sag * (1 - 2 * t), dx) * (180 / Math.PI);
    const rx = linkSize * 0.65;
    const ry = i % 2 === 0 ? linkSize * 0.36 : linkSize * 0.2;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${n(tangentAngle)} ${n(x)} ${n(y)})" fill="none" stroke="#030508" stroke-width="3.2"/>`;
    out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${n(tangentAngle)} ${n(x)} ${n(y)})" fill="none" stroke="${i % 2 === 0 ? stroke : highlight}" stroke-width="1.5"/>`;
  }
  return out;
}

export function drippingStrands(rng, points, minLen = 8, maxLen = 22, color = "#10b981", hotColor = "#a7f3d0") {
  let out = "";
  for (const pt of points) {
    const len = range(rng, minLen, maxLen);
    const w = range(rng, 1.3, 2.5);
    const dropR = w * 1.15;
    const ex = pt.x + (rng() - 0.5) * 1.6;
    const ey = pt.y + len;
    out += `<path d="M${n(pt.x - w)},${n(pt.y)} Q${n(pt.x - w * 0.3)},${n(pt.y + len * 0.5)} ${n(ex - dropR * 0.5)},${n(ey - dropR)} A${n(dropR)},${n(dropR)} 0 1 0 ${n(ex + dropR * 0.5)},${n(ey - dropR)} Q${n(pt.x + w * 0.3)},${n(pt.y + len * 0.5)} ${n(pt.x + w)},${n(pt.y)} Z" fill="${color}" stroke="#030508" stroke-width="0.8" opacity="0.92"/>`;
    out += `<circle cx="${n(ex - dropR * 0.25)}" cy="${n(ey - dropR * 0.25)}" r="${n(dropR * 0.38)}" fill="${hotColor}" opacity="0.85"/>`;
  }
  return out;
}

export function gearPath(cx, cy, outerR, innerR, holeR, teeth = 12, rotDeg = 0, fill = "#524329", stroke = "#030508", rim = "#d9a94e") {
  const step = (Math.PI * 2) / teeth;
  const rot = (rotDeg * Math.PI) / 180;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a0 = rot + i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.64;
    const a4 = a0 + step * 0.8;
    const pts = [
      [cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR],
      [cx + Math.cos(a1) * innerR, cy + Math.sin(a1) * innerR],
      [cx + Math.cos(a2) * outerR, cy + Math.sin(a2) * outerR],
      [cx + Math.cos(a3) * outerR, cy + Math.sin(a3) * outerR],
      [cx + Math.cos(a4) * innerR, cy + Math.sin(a4) * innerR],
    ];
    d += pts.map((p, idx) => `${i === 0 && idx === 0 ? "M" : "L"}${n(p[0])},${n(p[1])}`).join(" ") + " ";
  }
  d += "Z";
  let spokes = "";
  const spokeCnt = teeth >= 12 ? 6 : 4;
  for (let s = 0; s < spokeCnt; s++) {
    const a = rot + (s * Math.PI * 2) / spokeCnt;
    spokes += `<line x1="${n(cx + Math.cos(a) * holeR)}" y1="${n(cy + Math.sin(a) * holeR)}" x2="${n(cx + Math.cos(a) * (innerR * 0.82))}" y2="${n(cy + Math.sin(a) * (innerR * 0.82))}" stroke="${rim}" stroke-width="2.2"/>`;
  }
  return `<g><path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(innerR * 0.78)}" fill="#04070b" stroke="${rim}" stroke-width="1.3"/>${spokes}<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(holeR)}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(holeR * 0.45)}" fill="#04070b"/></g>`;
}

export function runeCircle(rng, cx, cy, r, color = "#10b981", opacity = 0.55, tier = 1) {
  let out = `<g opacity="${n(opacity)}">`;
  out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${color}" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.84)}" fill="none" stroke="${color}" stroke-width="1"/>`;
  const ticks = 12 + tier * 6;
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2;
    const r1 = r * 0.85;
    const r2 = r * (i % 3 === 0 ? 0.99 : 0.92);
    out += `<line x1="${n(cx + Math.cos(a) * r1)}" y1="${n(cy + Math.sin(a) * r1)}" x2="${n(cx + Math.cos(a) * r2)}" y2="${n(cy + Math.sin(a) * r2)}" stroke="${color}" stroke-width="${i % 3 === 0 ? 1.5 : 0.8}"/>`;
  }
  if (tier >= 2) {
    const sides = tier >= 3 ? 6 : 4;
    const rot = rng() * Math.PI;
    let poly = "";
    for (let i = 0; i < sides; i++) {
      const a = rot + (i * Math.PI * 2) / sides;
      poly += `${i === 0 ? "M" : "L"}${n(cx + Math.cos(a) * r * 0.82)},${n(cy + Math.sin(a) * r * 0.82)} `;
    }
    out += `<path d="${poly}Z" fill="none" stroke="${color}" stroke-width="1" opacity="0.75"/>`;
  }
  if (tier >= 3) {
    const rot2 = rng() * Math.PI;
    let poly2 = "";
    for (let i = 0; i < 3; i++) {
      const a = rot2 + (i * Math.PI * 2) / 3;
      poly2 += `${i === 0 ? "M" : "L"}${n(cx + Math.cos(a) * r * 0.72)},${n(cy + Math.sin(a) * r * 0.72)} `;
    }
    out += `<path d="${poly2}Z" fill="none" stroke="${color}" stroke-width="1.2" opacity="0.85"/>`;
  }
  out += `</g>`;
  return out;
}

export function crossHatch(rng, cx, cy, w, h, count = 12, angleDeg = 35, color = "#030508", opacity = 0.5) {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * 10;
  const dy = Math.sin(rad) * 10;
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = cx + (rng() - 0.5) * w;
    const y = cy + (rng() - 0.5) * h;
    const s = range(rng, 0.55, 1.25);
    d += `M${n(x - dx * s)},${n(y - dy * s)} L${n(x + dx * s)},${n(y + dy * s)} `;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="0.9" stroke-linecap="round" opacity="${n(opacity)}"/>`;
}

export function scaleGrid(cx, cy, cols, rows, sw, sh, fill, stroke = "#030508", highlight = null) {
  let out = "";
  const startY = cy - ((rows - 1) * sh * 0.6) / 2;
  for (let r = 0; r < rows; r++) {
    const rowCols = cols - (r % 2);
    const startX = cx - ((rowCols - 1) * sw) / 2;
    const y = startY + r * sh * 0.65;
    for (let c = 0; c < rowCols; c++) {
      const x = startX + c * sw;
      const d = `M${n(x - sw * 0.52)},${n(y)} Q${n(x)},${n(y - sh * 0.25)} ${n(x + sw * 0.52)},${n(y)} L${n(x + sw * 0.38)},${n(y + sh * 0.65)} Q${n(x)},${n(y + sh * 1.05)} ${n(x - sw * 0.38)},${n(y + sh * 0.65)} Z`;
      out += `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
      if (highlight) {
        out += `<path d="M${n(x - sw * 0.28)},${n(y + sh * 0.55)} Q${n(x)},${n(y + sh * 0.88)} ${n(x + sw * 0.28)},${n(y + sh * 0.55)}" fill="none" stroke="${highlight}" stroke-width="0.7" opacity="0.65"/>`;
      }
    }
  }
  return out;
}

export function ribCage(cx, cy, w, h, pairs = 4, boneFill = "#cfc6b0", shadowFill = "#030508", rimColor = "#f5edd9") {
  let out = `<path d="M${n(cx - w * 0.1)},${n(cy - h * 0.5)} L${n(cx + w * 0.1)},${n(cy - h * 0.5)} L${n(cx + w * 0.07)},${n(cy + h * 0.5)} L${n(cx - w * 0.07)},${n(cy + h * 0.5)} Z" fill="${boneFill}" stroke="${shadowFill}" stroke-width="1.3"/>`;
  for (let i = 0; i < pairs; i++) {
    const t = i / Math.max(1, pairs - 1);
    const ry = cy - h * 0.36 + t * h * 0.72;
    const rw = w * (0.48 - Math.abs(t - 0.35) * 0.22);
    const drop = 8 + i * 2.5;
    for (const s of [-1, 1]) {
      const sx = cx + s * w * 0.07;
      const ex = cx + s * rw;
      const ey = ry + drop;
      out += `<path d="M${n(sx)},${n(ry - 2.5)} C${n(cx + s * rw * 0.72)},${n(ry - 7)} ${n(ex + s * 6)},${n(ry + 4)} ${n(ex - s * 4)},${n(ey)} C${n(ex - s * 10)},${n(ey + 2)} ${n(cx + s * rw * 0.55)},${n(ry + 4)} ${n(sx)},${n(ry + 3.2)} Z" fill="${boneFill}" stroke="${shadowFill}" stroke-width="1.2"/>`;
      out += `<path d="M${n(sx + s * 2)},${n(ry - 1.2)} Q${n(cx + s * rw * 0.65)},${n(ry - 3.5)} ${n(ex - s * 3)},${n(ey - 2)}" fill="none" stroke="${rimColor}" stroke-width="0.8" opacity="0.7"/>`;
    }
  }
  return out;
}

export function tentaclePath(x1, y1, cx1, cy1, cx2, cy2, x2, y2, baseW = 14, tipW = 3, fill = "#172b28", stroke = "#030508", suckerColor = "#34d399", barbs = false) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const d = `M${n(x1 - nx * baseW * 0.5)},${n(y1 - ny * baseW * 0.5)} C${n(cx1 - nx * baseW * 0.38)},${n(cy1 - ny * baseW * 0.38)} ${n(cx2 - nx * tipW * 0.65)},${n(cy2 - ny * tipW * 0.65)} ${n(x2)},${n(y2)} C${n(cx2 + nx * tipW * 0.65)},${n(cy2 + ny * tipW * 0.65)} ${n(cx1 + nx * baseW * 0.38)},${n(cy1 + ny * baseW * 0.38)} ${n(x1 + nx * baseW * 0.5)},${n(y1 + ny * baseW * 0.5)} Z`;
  let details = "";
  const segs = 5;
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const mt = 1 - t;
    const px = mt * mt * mt * x1 + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * x2;
    const py = mt * mt * mt * y1 + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * y2;
    const r = (baseW * (1 - t) + tipW * t) * 0.22;
    if (barbs) {
      details += `<path d="M${n(px)},${n(py)} L${n(px + nx * r * 2.4)},${n(py + ny * r * 2.4 - 3)} L${n(px + dx * 0.04)},${n(py + dy * 0.04)} Z" fill="${suckerColor}" stroke="${stroke}" stroke-width="0.7"/>`;
    } else {
      details += `<circle cx="${n(px + nx * r * 0.6)}" cy="${n(py + ny * r * 0.6)}" r="${n(r)}" fill="${suckerColor}" stroke="${stroke}" stroke-width="0.7" opacity="0.85"/>`;
    }
  }
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>${details}`;
}

export function tatteredWing(side, originX, originY, spanX, heightY, struts = 4, tearSeed = 1, memFill = "#10211c", boneFill = "#2b3d37", rimColor = "#52b788", veinColor = "#10b981", style = "bat") {
  const rng = mulberry32(tearSeed);
  const s = side;
  const tipX = originX + s * spanX;
  const tipY = originY - heightY;
  const midElbowX = originX + s * spanX * 0.42;
  const midElbowY = originY - heightY * 0.92;

  if (style === "mech") {
    let out = "";
    for (let i = 0; i < struts + 1; i++) {
      const ang = -0.85 + i * 0.36;
      const bladeLen = spanX * (0.98 - i * 0.12);
      const bx = originX + s * Math.cos(ang) * bladeLen;
      const by = originY + Math.sin(ang) * bladeLen * 0.72;
      const bx2 = originX + s * Math.cos(ang + 0.16) * (bladeLen * 0.75);
      const by2 = originY + Math.sin(ang + 0.16) * (bladeLen * 0.56);
      out += `<path d="M${n(originX)},${n(originY)} L${n(bx)},${n(by)} L${n(bx2)},${n(by2)} Z" fill="${memFill}" stroke="#030508" stroke-width="1.8" stroke-linejoin="round"/>`;
      out += `<line x1="${n(originX)}" y1="${n(originY)}" x2="${n(bx)}" y2="${n(by)}" stroke="${rimColor}" stroke-width="1.3"/>`;
    }
    return out;
  }

  if (style === "seraph") {
    let out = "";
    for (let i = 0; i < struts + 2; i++) {
      const frac = i / (struts + 1);
      const fx = originX + s * spanX * (1 - frac * 0.38);
      const fy = originY - heightY * (0.95 - frac * 1.18);
      const ctrlX = originX + s * spanX * 0.52;
      const ctrlY = originY - heightY * (0.85 - frac * 0.7);
      out += `<path d="M${n(originX)},${n(originY)} Q${n(ctrlX)},${n(ctrlY)} ${n(fx)},${n(fy)} Q${n(ctrlX - s * 10)},${n(ctrlY + 12)} ${n(originX)},${n(originY + 9)} Z" fill="${memFill}" stroke="#030508" stroke-width="1.5"/>`;
      out += `<path d="M${n(originX)},${n(originY + 2)} Q${n(ctrlX)},${n(ctrlY + 2)} ${n(fx)},${n(fy)}" fill="none" stroke="${rimColor}" stroke-width="1" opacity="0.8"/>`;
    }
    return out;
  }

  const tips = [];
  for (let i = 0; i < struts; i++) {
    const f = i / Math.max(1, struts - 1);
    const sx = tipX - s * spanX * f * 0.52;
    const sy = tipY + heightY * (0.25 + f * 1.05);
    tips.push({ x: sx, y: sy });
  }

  let memD = `M${n(originX)},${n(originY)} Q${n(originX + s * spanX * 0.2)},${n(originY - heightY * 0.65)} ${n(midElbowX)},${n(midElbowY)} L${n(tipX)},${n(tipY)}`;
  for (let i = 0; i < tips.length; i++) {
    const cur = tips[i];
    const next = i < tips.length - 1 ? tips[i + 1] : { x: originX + s * 6, y: originY + 26 };
    const cx = (cur.x + next.x) * 0.5 - s * range(rng, 4, 12);
    const cy = (cur.y + next.y) * 0.5 - range(rng, 7, 17);
    memD += ` L${n(cur.x)},${n(cur.y)} Q${n(cx)},${n(cy)} ${n(next.x)},${n(next.y)}`;
  }
  memD += " Z";

  let out = `<path d="${memD}" fill="${memFill}" stroke="#030508" stroke-width="2" stroke-linejoin="round"/>`;
  // Glowing internal membrane veins & ragged holes
  for (let i = 0; i < tips.length; i++) {
    const t = tips[i];
    out += `<path d="M${n(midElbowX)},${n(midElbowY)} Q${n((midElbowX + t.x) * 0.5)},${n((midElbowY + t.y) * 0.5 - 6)} ${n(t.x)},${n(t.y)}" fill="none" stroke="${veinColor}" stroke-width="1.2" opacity="0.5"/>`;
    out += `<path d="M${n(midElbowX)},${n(midElbowY)} L${n(t.x)},${n(t.y)}" fill="none" stroke="${boneFill}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  // Wing top leading edge arm + claw spur
  out += `<path d="M${n(originX)},${n(originY)} Q${n(originX + s * spanX * 0.2)},${n(originY - heightY * 0.65)} ${n(midElbowX)},${n(midElbowY)} L${n(tipX)},${n(tipY)}" fill="none" stroke="${boneFill}" stroke-width="4" stroke-linecap="round"/>`;
  out += `<path d="M${n(originX)},${n(originY)} Q${n(originX + s * spanX * 0.2)},${n(originY - heightY * 0.65)} ${n(midElbowX)},${n(midElbowY)} L${n(tipX)},${n(tipY)}" fill="none" stroke="${rimColor}" stroke-width="1.3" stroke-linecap="round"/>`;
  out += `<path d="M${n(midElbowX)},${n(midElbowY)} L${n(midElbowX + s * 3)},${n(midElbowY - 12)} L${n(midElbowX + s * 8)},${n(midElbowY - 3)} Z" fill="#e5dec9" stroke="#030508" stroke-width="1"/>`;

  // Torn holes inside wing membrane
  if (style !== "bone") {
    for (let h = 0; h < 2; h++) {
      const hx = originX + s * spanX * range(rng, 0.38, 0.68);
      const hy = originY - heightY * range(rng, 0.15, 0.55);
      const hr = range(rng, 3.5, 7);
      out += `<ellipse cx="${n(hx)}" cy="${n(hy)}" rx="${n(hr)}" ry="${n(hr * 0.65)}" transform="rotate(${n(s * -24)} ${n(hx)} ${n(hy)})" fill="#04070b" stroke="#030508" stroke-width="1"/>`;
    }
  }
  return out;
}

export function rivetLine(x1, y1, x2, y2, count = 5, r = 1.6, fill = "#64748b", hi = "#cbd5e1") {
  let out = "";
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    out += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="#030508" stroke-width="0.7"/><circle cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.3)}" r="${n(r * 0.38)}" fill="${hi}"/>`;
  }
  return out;
}
