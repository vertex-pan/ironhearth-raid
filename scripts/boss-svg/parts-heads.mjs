import {
  crossHatch,
  darken,
  drippingStrands,
  fangRow,
  jaggedCrack,
  lampreyVortex,
  lighten,
  n,
  range,
  rivetLine,
} from "./primitives.mjs";

export function renderCrown(crownType, cx, cy, pal, pfx, rng) {
  let out = `<g>`;
  switch (crownType) {
    case "demon_swept": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 10)},${n(cy - 10)} C${n(cx + s * 28)},${n(cy - 38)} ${n(cx + s * 62)},${n(cy - 32)} ${n(cx + s * 58)},${n(cy - 58)} C${n(cx + s * 44)},${n(cy - 40)} ${n(cx + s * 24)},${n(cy - 44)} ${n(cx + s * 6)},${n(cy - 20)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
        out += `<path d="M${n(cx + s * 18)},${n(cy - 26)} L${n(cx + s * 24)},${n(cy - 32)} M${n(cx + s * 30)},${n(cy - 34)} L${n(cx + s * 35)},${n(cy - 41)} M${n(cx + s * 42)},${n(cy - 40)} L${n(cx + s * 46)},${n(cy - 47)}" stroke="${pal.rim}" stroke-width="1.3" opacity="0.85"/>`;
      }
      break;
    }
    case "ram_spiral": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 12)},${n(cy - 10)} C${n(cx + s * 48)},${n(cy - 48)} ${n(cx + s * 66)},${n(cy - 4)} ${n(cx + s * 46)},${n(cy + 16)} C${n(cx + s * 30)},${n(cy + 18)} ${n(cx + s * 28)},${n(cy - 4)} ${n(cx + s * 38)},${n(cy - 6)} C${n(cx + s * 42)},${n(cy + 4)} ${n(cx + s * 52)},${n(cy - 6)} ${n(cx + s * 42)},${n(cy - 18)} C${n(cx + s * 28)},${n(cy - 30)} ${n(cx + s * 16)},${n(cy - 22)} ${n(cx + s * 10)},${n(cy - 16)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
        out += `<path d="M${n(cx + s * 22)},${n(cy - 24)} Q${n(cx + s * 44)},${n(cy - 32)} ${n(cx + s * 52)},${n(cy - 12)}" fill="none" stroke="${pal.rim}" stroke-width="1.2" opacity="0.7"/>`;
      }
      break;
    }
    case "iron_crown": {
      out += `<path d="M${n(cx - 26)},${n(cy - 12)} L${n(cx - 34)},${n(cy - 40)} L${n(cx - 16)},${n(cy - 22)} L${n(cx)},${n(cy - 50)} L${n(cx + 16)},${n(cy - 22)} L${n(cx + 34)},${n(cy - 40)} L${n(cx + 26)},${n(cy - 12)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
      out += rivetLine(cx - 22, cy - 16, cx + 22, cy - 16, 5, 1.5, pal.bodyDark, pal.rim);
      break;
    }
    case "gold_halo_crown": {
      out += `<path d="M${n(cx - 28)},${n(cy - 12)} L${n(cx - 36)},${n(cy - 42)} L${n(cx - 16)},${n(cy - 24)} L${n(cx)},${n(cy - 54)} L${n(cx + 16)},${n(cy - 24)} L${n(cx + 36)},${n(cy - 42)} L${n(cx + 28)},${n(cy - 12)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
      out += `<polygon points="${n(cx)},${n(cy - 36)} ${n(cx + 5)},${n(cy - 24)} ${n(cx)},${n(cy - 14)} ${n(cx - 5)},${n(cy - 24)}" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="1"/>`;
      break;
    }
    case "obsidian_tiara": {
      for (let i = -3; i <= 3; i++) {
        const h = 42 - Math.abs(i) * 6;
        const bx = cx + i * 8.5;
        const tx = bx + i * 4;
        out += `<polygon points="${n(bx - 4.5)},${n(cy - 8)} ${n(tx)},${n(cy - h)} ${n(bx + 4.5)},${n(cy - 8)}" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.7"/>`;
        out += `<line x1="${n(bx)}" y1="${n(cy - 10)}" x2="${n(tx)}" y2="${n(cy - h + 3)}" stroke="${pal.rim}" stroke-width="1.2" opacity="0.85"/>`;
      }
      break;
    }
    case "blight_antlers": {
      for (const s of [-1, 1]) {
        const d = `M${n(cx + s * 10)},${n(cy - 10)} Q${n(cx + s * 30)},${n(cy - 32)} ${n(cx + s * 52)},${n(cy - 54)} M${n(cx + s * 24)},${n(cy - 24)} L${n(cx + s * 22)},${n(cy - 48)} M${n(cx + s * 38)},${n(cy - 38)} L${n(cx + s * 58)},${n(cy - 34)} M${n(cx + s * 34)},${n(cy - 34)} L${n(cx + s * 40)},${n(cy - 56)}`;
        out += `<path d="${d}" fill="none" stroke="${pal.ink}" stroke-width="5.8" stroke-linecap="round"/>`;
        out += `<path d="${d}" fill="none" stroke="url(#${pfx}_boneGrad)" stroke-width="2.8" stroke-linecap="round"/>`;
      }
      break;
    }
    case "icicle_crest": {
      for (let i = -3; i <= 3; i++) {
        const bx = cx + i * 8;
        const tipX = bx + i * 5;
        const tipY = cy - (48 - Math.abs(i) * 7);
        out += `<polygon points="${n(bx - 5)},${n(cy - 8)} ${n(tipX)},${n(tipY)} ${n(bx + 5)},${n(cy - 8)}" fill="${pal.bodyLight}" stroke="${pal.ink}" stroke-width="1.5"/>`;
        out += `<polygon points="${n(bx)},${n(cy - 10)} ${n(tipX)},${n(tipY)} ${n(bx + 3)},${n(cy - 10)}" fill="${pal.coreHot}" opacity="0.65"/>`;
      }
      break;
    }
    case "fire_mane": {
      for (let i = -4; i <= 4; i++) {
        const bx = cx + i * 7;
        const len = 38 - Math.abs(i) * 4 + range(rng, 0, 8);
        out += `<path d="M${n(bx - 5.5)},${n(cy - 6)} Q${n(bx + i * 2)},${n(cy - len * 0.6)} ${n(bx + i * 4.5)},${n(cy - len)} Q${n(bx + 6.5)},${n(cy - len * 0.45)} ${n(bx + 5.5)},${n(cy - 6)} Z" fill="${i % 2 === 0 ? pal.core : pal.rim}" stroke="${pal.ink}" stroke-width="1.2" opacity="0.95"/>`;
      }
      break;
    }
    case "gear_crown": {
      out += `<path d="M${n(cx - 26)},${n(cy - 10)} A26,26 0 0 1 ${n(cx + 26)},${n(cy - 10)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
      for (let i = -3; i <= 3; i++) {
        const ang = -Math.PI / 2 + i * 0.38;
        const x1 = cx + Math.cos(ang) * 25;
        const y1 = cy - 10 + Math.sin(ang) * 25;
        const x2 = cx + Math.cos(ang) * 40;
        const y2 = cy - 10 + Math.sin(ang) * 40;
        out += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${pal.ink}" stroke-width="6.5"/>`;
        out += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${pal.metal}" stroke-width="3.6"/>`;
      }
      break;
    }
    case "thorn_mitre": {
      out += `<path d="M${n(cx - 22)},${n(cy - 8)} L${n(cx - 15)},${n(cy - 44)} L${n(cx)},${n(cy - 56)} L${n(cx + 15)},${n(cy - 44)} L${n(cx + 22)},${n(cy - 8)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.2"/>`;
      out += `<path d="M${n(cx)},${n(cy - 48)} V${n(cy - 14)} M${n(cx - 11)},${n(cy - 30)} H${n(cx + 11)}" stroke="${pal.rim}" stroke-width="2"/>`;
      break;
    }
    case "chandelier_crown": {
      out += `<path d="M${n(cx - 30)},${n(cy - 12)} Q${n(cx)},${n(cy - 22)} ${n(cx + 30)},${n(cy - 12)}" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="3.2"/>`;
      for (const ox of [-28, -13, 0, 13, 28]) {
        const topY = cy - (ox === 0 ? 46 : Math.abs(ox) === 13 ? 38 : 30);
        out += `<line x1="${n(cx + ox)}" y1="${n(cy - 14)}" x2="${n(cx + ox)}" y2="${n(topY)}" stroke="${pal.metal}" stroke-width="2.6"/>`;
        out += `<ellipse cx="${n(cx + ox)}" cy="${n(topY - 4)}" rx="3" ry="5.5" fill="${pal.coreHot}" stroke="${pal.core}" stroke-width="1"/>`;
      }
      break;
    }
    case "solar_spikes": {
      for (let i = -4; i <= 4; i++) {
        const ang = -Math.PI / 2 + i * 0.34;
        const rIn = 18;
        const rOut = i % 2 === 0 ? 48 : 36;
        out += `<polygon points="${n(cx + Math.cos(ang - 0.1) * rIn)},${n(cy - 6 + Math.sin(ang - 0.1) * rIn)} ${n(cx + Math.cos(ang) * rOut)},${n(cy - 6 + Math.sin(ang) * rOut)} ${n(cx + Math.cos(ang + 0.1) * rIn)},${n(cy - 6 + Math.sin(ang + 0.1) * rIn)}" fill="${pal.rim}" stroke="${pal.ink}" stroke-width="1.3"/>`;
      }
      break;
    }
    case "anvil_crest": {
      out += `<path d="M${n(cx - 32)},${n(cy - 28)} H${n(cx + 32)} L${n(cx + 20)},${n(cy - 10)} H${n(cx - 20)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
      out += `<path d="M${n(cx - 28)},${n(cy - 26)} L${n(cx - 46)},${n(cy - 20)} L${n(cx - 26)},${n(cy - 14)} Z" fill="${pal.bodyLight}" stroke="${pal.ink}" stroke-width="1.8"/>`;
      break;
    }
    case "coral_fan": {
      for (const s of [-1, 1]) {
        const d = `M${n(cx + s * 8)},${n(cy - 10)} Q${n(cx + s * 24)},${n(cy - 28)} ${n(cx + s * 38)},${n(cy - 46)} M${n(cx + s * 20)},${n(cy - 22)} Q${n(cx + s * 16)},${n(cy - 38)} ${n(cx + s * 20)},${n(cy - 50)} M${n(cx + s * 26)},${n(cy - 28)} Q${n(cx + s * 44)},${n(cy - 28)} ${n(cx + s * 50)},${n(cy - 40)}`;
        out += `<path d="${d}" fill="none" stroke="${pal.ink}" stroke-width="5.2" stroke-linecap="round"/>`;
        out += `<path d="${d}" fill="none" stroke="${pal.rim}" stroke-width="2.6" stroke-linecap="round"/>`;
      }
      break;
    }
    case "crystal_spikes": {
      for (const [ox, oy, w] of [[-26, -28, 6], [-13, -40, 7], [0, -52, 8], [13, -40, 7], [26, -28, 6]]) {
        out += `<polygon points="${n(cx + ox - w)},${n(cy - 6)} ${n(cx + ox)},${n(cy + oy)} ${n(cx + ox + w)},${n(cy - 6)}" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="1.6"/>`;
        out += `<polygon points="${n(cx + ox)},${n(cy - 8)} ${n(cx + ox)},${n(cy + oy)} ${n(cx + ox + w * 0.6)},${n(cy - 8)}" fill="${pal.coreHot}" opacity="0.48"/>`;
      }
      break;
    }
    case "sovereign_nine_star": {
      for (let i = -4; i <= 4; i++) {
        const ang = -Math.PI / 2 + i * 0.34;
        const r1 = 20;
        const r2 = i === 0 ? 56 : Math.abs(i) % 2 === 0 ? 46 : 36;
        out += `<polygon points="${n(cx + Math.cos(ang - 0.08) * r1)},${n(cy - 10 + Math.sin(ang - 0.08) * r1)} ${n(cx + Math.cos(ang) * r2)},${n(cy - 10 + Math.sin(ang) * r2)} ${n(cx + Math.cos(ang + 0.08) * r1)},${n(cy - 10 + Math.sin(ang + 0.08) * r1)}" fill="${i % 2 === 0 ? `url(#${pfx}_metalGrad)` : pal.rim}" stroke="${pal.ink}" stroke-width="1.4"/>`;
      }
      break;
    }
    default:
      break;
  }
  out += `</g>`;
  return out;
}

export function renderEyes(eyeType, cx, cy, pal, pfx) {
  let out = `<g>`;
  // Deep recessed orbital shadow brow socket behind eyes
  out += `<path d="M${n(cx - 26)},${n(cy - 11)} L${n(cx - 4)},${n(cy - 1)} L${n(cx - 24)},${n(cy + 5)} Z M${n(cx + 26)},${n(cy - 11)} L${n(cx + 4)},${n(cy - 1)} L${n(cx + 24)},${n(cy + 5)} Z" fill="#020305" opacity="0.88"/>`;
  out += `<g filter="url(#${pfx}_glowHot)">`;
  const pupil = "#ffffff";
  switch (eyeType) {
    case "slit": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 7)},${n(cy - 1)} Q${n(cx + s * 17)},${n(cy - 10)} ${n(cx + s * 25)},${n(cy - 6)} Q${n(cx + s * 17)},${n(cy + 2)} ${n(cx + s * 7)},${n(cy - 1)} Z" fill="${pal.eye}"/>`;
        out += `<ellipse cx="${n(cx + s * 17)}" cy="${n(cy - 4)}" rx="1.4" ry="3.3" fill="#030508"/>`;
      }
      break;
    }
    case "hollow_socket": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 6)},${n(cy - 6)} Q${n(cx + s * 14)},${n(cy - 12)} ${n(cx + s * 20)},${n(cy - 4)} Q${n(cx + s * 14)},${n(cy + 4)} ${n(cx + s * 6)},${n(cy - 6)} Z" fill="#020305"/>`;
        out += `<circle cx="${n(cx + s * 13)}" cy="${n(cy - 4)}" r="3.6" fill="${pal.eye}"/>`;
        out += `<circle cx="${n(cx + s * 13)}" cy="${n(cy - 4)}" r="1.5" fill="${pupil}"/>`;
      }
      break;
    }
    case "triple_occult": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 7)},${n(cy - 1)} L${n(cx + s * 22)},${n(cy - 7)} L${n(cx + s * 16)},${n(cy + 2)} Z" fill="${pal.eye}"/>`;
      }
      out += `<path d="M${n(cx)},${n(cy - 22)} L${n(cx + 4.5)},${n(cy - 13)} L${n(cx)},${n(cy - 5)} L${n(cx - 4.5)},${n(cy - 13)} Z" fill="${pal.coreHot}"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy - 13)}" r="1.6" fill="#030508"/>`;
      break;
    }
    case "arachnid_6": {
      const pts = [[-15, -4, 3.8], [15, -4, 3.8], [-22, -10, 2.5], [22, -10, 2.5], [-9, -11, 2.2], [9, -11, 2.2]];
      for (const [ox, oy, r] of pts) {
        out += `<circle cx="${n(cx + ox)}" cy="${n(cy + oy)}" r="${n(r)}" fill="${pal.eye}"/>`;
        out += `<circle cx="${n(cx + ox)}" cy="${n(cy + oy)}" r="${n(r * 0.4)}" fill="${pupil}"/>`;
      }
      break;
    }
    case "arachnid_8": {
      const pts = [[-14, -3, 3.6], [14, -3, 3.6], [-22, -8, 2.6], [22, -8, 2.6], [-18, -14, 2], [18, -14, 2], [-7, -10, 2.1], [7, -10, 2.1]];
      for (const [ox, oy, r] of pts) {
        out += `<circle cx="${n(cx + ox)}" cy="${n(cy + oy)}" r="${n(r)}" fill="${pal.eye}"/>`;
      }
      break;
    }
    case "visor_slit": {
      out += `<path d="M${n(cx - 24)},${n(cy - 6)} L${n(cx - 4)},${n(cy - 2)} L${n(cx - 6)},${n(cy + 2)} L${n(cx - 21)},${n(cy)} Z" fill="${pal.eye}"/>`;
      out += `<path d="M${n(cx + 24)},${n(cy - 6)} L${n(cx + 4)},${n(cy - 2)} L${n(cx + 6)},${n(cy + 2)} L${n(cx + 21)},${n(cy)} Z" fill="${pal.eye}"/>`;
      out += `<line x1="${n(cx - 20)}" y1="${n(cy - 2)}" x2="${n(cx + 20)}" y2="${n(cy - 2)}" stroke="${pupil}" stroke-width="1" opacity="0.7"/>`;
      break;
    }
    case "weeping_blood": {
      for (const s of [-1, 1]) {
        out += `<circle cx="${n(cx + s * 13)}" cy="${n(cy - 4)}" r="4.2" fill="${pal.eye}"/>`;
        out += `<path d="M${n(cx + s * 13 - 2)},${n(cy)} Q${n(cx + s * 14)},${n(cy + 12)} ${n(cx + s * 12)},${n(cy + 22)}" fill="none" stroke="${pal.core}" stroke-width="2.2" stroke-linecap="round"/>`;
      }
      break;
    }
    case "scarred_blind": {
      out += `<path d="M${n(cx - 22)},${n(cy - 14)} L${n(cx - 6)},${n(cy + 8)}" stroke="${pal.ink}" stroke-width="3.2"/>`;
      out += `<line x1="${n(cx - 18)}" y1="${n(cy - 4)}" x2="${n(cx - 9)}" y2="${n(cy - 3)}" stroke="${pal.rim}" stroke-width="1.4" opacity="0.6"/>`;
      out += `<path d="M${n(cx + 8)},${n(cy - 2)} Q${n(cx + 17)},${n(cy - 10)} ${n(cx + 25)},${n(cy - 5)} Q${n(cx + 17)},${n(cy + 3)} ${n(cx + 8)},${n(cy - 2)} Z" fill="${pal.eye}"/>`;
      out += `<circle cx="${n(cx + 16)}" cy="${n(cy - 4)}" r="2" fill="${pupil}"/>`;
      break;
    }
    case "halo_eyes": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 7)},${n(cy - 2)} Q${n(cx + s * 15)},${n(cy - 10)} ${n(cx + s * 23)},${n(cy - 5)} Q${n(cx + s * 15)},${n(cy + 2)} ${n(cx + s * 7)},${n(cy - 2)} Z" fill="${pal.eye}"/>`;
      }
      for (let i = -2; i <= 2; i++) {
        const ang = -Math.PI / 2 + i * 0.45;
        const ex = cx + Math.cos(ang) * 32;
        const ey = cy - 12 + Math.sin(ang) * 32;
        out += `<ellipse cx="${n(ex)}" cy="${n(ey)}" rx="4.2" ry="2.4" fill="${pal.coreHot}"/>`;
        out += `<circle cx="${n(ex)}" cy="${n(ey)}" r="1.2" fill="#030508"/>`;
      }
      break;
    }
    case "lantern_stalks": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 10)},${n(cy - 8)} Q${n(cx + s * 22)},${n(cy - 24)} ${n(cx + s * 30)},${n(cy - 12)}" fill="none" stroke="${pal.bodyLight}" stroke-width="2.5"/>`;
        out += `<circle cx="${n(cx + s * 30)}" cy="${n(cy - 12)}" r="4.8" fill="${pal.eye}"/>`;
        out += `<circle cx="${n(cx + s * 12)}" cy="${n(cy - 2)}" r="3.2" fill="${pal.coreHot}"/>`;
      }
      break;
    }
    case "eclipse_rings": {
      for (const s of [-1, 1]) {
        out += `<circle cx="${n(cx + s * 14)}" cy="${n(cy - 4)}" r="5.5" fill="${pal.eye}"/>`;
        out += `<circle cx="${n(cx + s * 14)}" cy="${n(cy - 4)}" r="3.3" fill="#030508"/>`;
      }
      break;
    }
    case "void_x":
    default: {
      for (const s of [-1, 1]) {
        out += `<circle cx="${n(cx + s * 14)}" cy="${n(cy - 4)}" r="4.4" fill="${pal.eye}"/>`;
        out += `<path d="M${n(cx + s * 14 - 5)},${n(cy - 9)} L${n(cx + s * 14 + 5)},${n(cy + 1)} M${n(cx + s * 14 + 5)},${n(cy - 9)} L${n(cx + s * 14 - 5)},${n(cy + 1)}" stroke="${pupil}" stroke-width="1.3"/>`;
      }
      break;
    }
  }
  out += `</g></g>`;
  return out;
}

export function renderMaw(mawType, cx, cy, pal, pfx, rng, drips) {
  let out = "";
  switch (mawType) {
    case "lamprey_vortex": {
      out += lampreyVortex(rng, cx, cy + 4, 22, 19, 3, "#020305", pal.core, pal.bone);
      break;
    }
    case "split_mandible": {
      out += `<path d="M${n(cx - 22)},${n(cy - 4)} Q${n(cx)},${n(cy - 10)} ${n(cx + 22)},${n(cy - 4)} L${n(cx + 16)},${n(cy + 19)} L${n(cx)},${n(cy + 9)} L${n(cx - 16)},${n(cy + 19)} Z" fill="#020305" stroke="${pal.ink}" stroke-width="1.8"/>`;
      out += `<ellipse cx="${n(cx)}" cy="${n(cy + 4)}" rx="11" ry="6" fill="url(#${pfx}_coreGrad)" opacity="0.65"/>`;
      out += fangRow(rng, cx - 18, cy - 3, cx + 18, cy - 3, 2, 7, 5, 11, 1, pal.bone, pal.ink);
      out += `<path d="M${n(cx - 24)},${n(cy - 2)} L${n(cx - 30)},${n(cy + 17)} L${n(cx - 12)},${n(cy + 19)} Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="1.6"/>`;
      out += `<path d="M${n(cx + 24)},${n(cy - 2)} L${n(cx + 30)},${n(cy + 17)} L${n(cx + 12)},${n(cy + 19)} Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="1.6"/>`;
      break;
    }
    case "needle_grin": {
      out += `<path d="M${n(cx - 25)},${n(cy - 2)} Q${n(cx)},${n(cy + 12)} ${n(cx + 25)},${n(cy - 2)} Q${n(cx)},${n(cy + 21)} ${n(cx - 25)},${n(cy - 2)} Z" fill="#020305" stroke="${pal.ink}" stroke-width="1.6"/>`;
      out += fangRow(rng, cx - 22, cy, cx + 22, cy, 4, 11, 5, 10, 1, pal.bone, pal.ink);
      out += fangRow(rng, cx - 20, cy + 12, cx + 20, cy + 12, 3, 9, 4, 8, -1, pal.bone, pal.ink);
      break;
    }
    case "bolted_iron_jaw": {
      out += `<path d="M${n(cx - 22)},${n(cy - 2)} H${n(cx + 22)} L${n(cx + 16)},${n(cy + 16)} H${n(cx - 16)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
      for (let i = -2; i <= 2; i++) {
        out += `<line x1="${n(cx + i * 7)}" y1="${n(cy - 1)}" x2="${n(cx + i * 6)}" y2="${n(cy + 15)}" stroke="${pal.ink}" stroke-width="2.2"/>`;
      }
      out += rivetLine(cx - 18, cy + 2, cx + 18, cy + 2, 4, 1.4, pal.bodyDark, pal.rim);
      break;
    }
    case "furnace_grate": {
      out += `<rect x="${n(cx - 20)}" y="${n(cy - 4)}" width="40" height="18" rx="4" fill="#020305" stroke="${pal.ink}" stroke-width="2"/>`;
      out += `<rect x="${n(cx - 16)}" y="${n(cy - 1)}" width="32" height="12" rx="2" fill="url(#${pfx}_coreGrad)" opacity="0.92"/>`;
      for (let i = -12; i <= 12; i += 6) {
        out += `<line x1="${n(cx + i)}" y1="${n(cy - 4)}" x2="${n(cx + i)}" y2="${n(cy + 14)}" stroke="${pal.ink}" stroke-width="2.6"/>`;
      }
      break;
    }
    case "stitched_lips": {
      out += `<path d="M${n(cx - 20)},${n(cy + 2)} Q${n(cx)},${n(cy + 8)} ${n(cx + 20)},${n(cy + 2)}" fill="none" stroke="#020305" stroke-width="4.5" stroke-linecap="round"/>`;
      for (let i = -3; i <= 3; i++) {
        const sx = cx + i * 5.5;
        out += `<line x1="${n(sx - 2)}" y1="${n(cy - 3)}" x2="${n(sx + 2)}" y2="${n(cy + 9)}" stroke="${pal.bone}" stroke-width="1.6"/>`;
      }
      break;
    }
    case "gaping_scream": {
      out += `<ellipse cx="${n(cx)}" cy="${n(cy + 6)}" rx="15" ry="14" fill="#020305" stroke="${pal.ink}" stroke-width="2"/>`;
      out += `<ellipse cx="${n(cx)}" cy="${n(cy + 8)}" rx="9" ry="9" fill="url(#${pfx}_coreGrad)" opacity="0.72"/>`;
      out += fangRow(rng, cx - 13, cy - 4, cx + 13, cy - 4, -2, 6, 4, 8, 1, pal.bone, pal.ink);
      out += fangRow(rng, cx - 12, cy + 16, cx + 12, cy + 16, 2, 6, 4, 7, -1, pal.bone, pal.ink);
      break;
    }
    case "serrated_beak": {
      out += `<path d="M${n(cx - 15)},${n(cy - 6)} L${n(cx)},${n(cy + 19)} L${n(cx + 15)},${n(cy - 6)} Q${n(cx)},${n(cy - 10)} ${n(cx - 15)},${n(cy - 6)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2"/>`;
      out += `<path d="M${n(cx)},${n(cy - 4)} V${n(cy + 17)}" stroke="${pal.rim}" stroke-width="1.2"/>`;
      out += fangRow(rng, cx - 11, cy + 2, cx + 11, cy + 2, 3, 5, 3, 5, 1, pal.bone, pal.ink);
      break;
    }
    case "twin_fang_viper": {
      out += `<path d="M${n(cx - 20)},${n(cy)} Q${n(cx)},${n(cy + 14)} ${n(cx + 20)},${n(cy)} L${n(cx + 14)},${n(cy + 16)} L${n(cx - 14)},${n(cy + 16)} Z" fill="#020305"/>`;
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 13)},${n(cy - 2)} Q${n(cx + s * 15)},${n(cy + 10)} ${n(cx + s * 8)},${n(cy + 20)} Q${n(cx + s * 8)},${n(cy + 9)} ${n(cx + s * 8)},${n(cy - 2)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`;
      }
      out += `<path d="M${n(cx)},${n(cy + 8)} Q${n(cx + 3)},${n(cy + 19)} ${n(cx)},${n(cy + 26)} M${n(cx)},${n(cy + 23)} L${n(cx - 5)},${n(cy + 30)} M${n(cx)},${n(cy + 23)} L${n(cx + 5)},${n(cy + 30)}" fill="none" stroke="${pal.core}" stroke-width="1.7" stroke-linecap="round"/>`;
      break;
    }
    case "triple_jaw_apex":
    default: {
      out += `<path d="M${n(cx - 26)},${n(cy - 4)} L${n(cx)},${n(cy + 22)} L${n(cx + 26)},${n(cy - 4)} Z" fill="#020305" stroke="${pal.ink}" stroke-width="2"/>`;
      out += `<ellipse cx="${n(cx)}" cy="${n(cy + 6)}" rx="12" ry="7" fill="url(#${pfx}_coreGrad)" opacity="0.82"/>`;
      out += fangRow(rng, cx - 22, cy - 3, cx + 22, cy - 3, 2, 9, 5, 12, 1, pal.bone, pal.ink);
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 24)},${n(cy - 2)} L${n(cx + s * 32)},${n(cy + 14)} L${n(cx + s * 12)},${n(cy + 22)} Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="1.6"/>`;
      }
      break;
    }
  }

  if (drips) {
    out += drippingStrands(
      rng,
      [
        { x: cx - 12, y: cy + 12 },
        { x: cx - 2, y: cy + 15 },
        { x: cx + 11, y: cy + 12 },
      ],
      7,
      19,
      pal.core,
      pal.coreHot
    );
  }
  return out;
}

export function renderHead(spec, pal, pfx, rng, cx, cy, hideMaw = false) {
  const hType = spec.head || "drake_skull";
  let out = `<g>`;

  out += renderCrown(spec.crown || "demon_swept", cx, cy, pal, pfx, rng);

  switch (hType) {
    case "drake_skull":
    case "drake_horned": {
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * 26)},${n(cy - 2)} L${n(cx + s * 48)},${n(cy + 8)} L${n(cx + s * 24)},${n(cy + 16)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.8"/>`;
      }
      out += `<path d="M${n(cx - 34)},${n(cy - 14)} L${n(cx - 18)},${n(cy - 30)} L${n(cx)},${n(cy - 24)} L${n(cx + 18)},${n(cy - 30)} L${n(cx + 34)},${n(cy - 14)} L${n(cx + 25)},${n(cy + 18)} L${n(cx)},${n(cy + 30)} L${n(cx - 25)},${n(cy + 18)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
      out += `<path d="M${n(cx - 28)},${n(cy - 13)} L${n(cx)},${n(cy - 2)} L${n(cx + 28)},${n(cy - 13)}" fill="none" stroke="${pal.rim}" stroke-width="1.8" opacity="0.88"/>`;
      out += `<path d="M${n(cx)},${n(cy - 24)} L${n(cx + 5)},${n(cy - 2)} L${n(cx)},${n(cy + 6)} L${n(cx - 5)},${n(cy - 2)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.3"/>`;
      break;
    }
    case "drake_wyvern_beak":
    case "drake_matriarch": {
      out += `<path d="M${n(cx - 30)},${n(cy - 16)} Q${n(cx)},${n(cy - 34)} ${n(cx + 30)},${n(cy - 16)} L${n(cx + 22)},${n(cy + 14)} L${n(cx)},${n(cy + 28)} L${n(cx - 22)},${n(cy + 14)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.4"/>`;
      out += `<path d="M${n(cx - 28)},${n(cy - 12)} L${n(cx - 42)},${n(cy - 2)} L${n(cx - 22)},${n(cy + 8)} Z M${n(cx + 28)},${n(cy - 12)} L${n(cx + 42)},${n(cy - 2)} L${n(cx + 22)},${n(cy + 8)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.7"/>`;
      break;
    }
    case "drake_furnace": {
      out += `<path d="M${n(cx - 32)},${n(cy - 16)} L${n(cx - 20)},${n(cy - 28)} H${n(cx + 20)} L${n(cx + 32)},${n(cy - 16)} L${n(cx + 25)},${n(cy + 20)} H${n(cx - 25)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.4"/>`;
      out += rivetLine(cx - 24, cy - 16, cx + 24, cy - 16, 5, 1.4, pal.bodyDark, pal.coreHot);
      break;
    }
    case "golem_anvil_helm":
    case "golem_siege_ram": {
      out += `<polygon points="${n(cx - 36)},${n(cy - 18)} ${n(cx - 22)},${n(cy - 32)} ${n(cx + 22)},${n(cy - 32)} ${n(cx + 36)},${n(cy - 18)} ${n(cx + 28)},${n(cy + 20)} ${n(cx)},${n(cy + 28)} ${n(cx - 28)},${n(cy + 20)}" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      out += `<path d="M${n(cx - 26)},${n(cy - 18)} H${n(cx + 26)}" stroke="${pal.rim}" stroke-width="1.8"/>`;
      out += jaggedCrack(rng, cx - 14, cy - 26, cx + 6, cy - 2, 4, 4, 1.4, pal.core, pal.rim);
      break;
    }
    case "golem_monolith_face":
    case "golem_idol_weeping":
    case "golem_cask_visor": {
      out += `<path d="M${n(cx - 30)},${n(cy - 24)} L${n(cx)},${n(cy - 36)} L${n(cx + 30)},${n(cy - 24)} L${n(cx + 32)},${n(cy + 16)} L${n(cx)},${n(cy + 28)} L${n(cx - 32)},${n(cy + 16)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.5"/>`;
      out += `<polygon points="${n(cx - 22)},${n(cy - 18)} ${n(cx + 22)},${n(cy - 18)} ${n(cx + 16)},${n(cy + 14)} ${n(cx - 16)},${n(cy + 14)}" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="1.5"/>`;
      break;
    }
    case "lich_cranium":
    case "lich_antler_skull": {
      out += `<path d="M${n(cx - 25)},${n(cy - 14)} C${n(cx - 27)},${n(cy - 36)} ${n(cx + 27)},${n(cy - 36)} ${n(cx + 25)},${n(cy - 14)} L${n(cx + 19)},${n(cy + 12)} L${n(cx + 11)},${n(cy + 24)} H${n(cx - 11)} L${n(cx - 19)},${n(cy + 12)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="2.3"/>`;
      out += crossHatch(rng, cx, cy - 18, 28, 12, 6, 30, pal.ink, 0.35);
      out += `<path d="M${n(cx)},${n(cy - 1)} L${n(cx + 3.5)},${n(cy + 7)} H${n(cx - 3.5)} Z" fill="#030508"/>`;
      break;
    }
    case "lich_hood_void": {
      out += `<path d="M${n(cx - 36)},${n(cy + 22)} C${n(cx - 38)},${n(cy - 18)} ${n(cx - 18)},${n(cy - 40)} ${n(cx)},${n(cy - 42)} C${n(cx + 18)},${n(cy - 40)} ${n(cx + 38)},${n(cy - 18)} ${n(cx + 36)},${n(cy + 22)} Q${n(cx)},${n(cy + 10)} ${n(cx - 36)},${n(cy + 22)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.5"/>`;
      out += `<ellipse cx="${n(cx)}" cy="${n(cy + 2)}" rx="22" ry="23" fill="#020305" stroke="${pal.rim}" stroke-width="1.3"/>`;
      break;
    }
    case "lich_plague_mask": {
      out += `<path d="M${n(cx - 28)},${n(cy + 14)} Q${n(cx - 30)},${n(cy - 28)} ${n(cx)},${n(cy - 36)} Q${n(cx + 30)},${n(cy - 28)} ${n(cx + 28)},${n(cy + 14)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.3"/>`;
      out += `<path d="M${n(cx - 17)},${n(cy - 10)} L${n(cx)},${n(cy + 29)} L${n(cx + 17)},${n(cy - 10)} Q${n(cx)},${n(cy - 20)} ${n(cx - 17)},${n(cy - 10)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
      break;
    }
    case "lich_pharaoh_mask":
    case "lich_inquisitor_iron": {
      out += `<path d="M${n(cx - 38)},${n(cy + 24)} L${n(cx - 30)},${n(cy - 22)} L${n(cx)},${n(cy - 36)} L${n(cx + 30)},${n(cy - 22)} L${n(cx + 38)},${n(cy + 24)} L${n(cx + 18)},${n(cy + 18)} L${n(cx)},${n(cy + 28)} L${n(cx - 18)},${n(cy + 18)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.4"/>`;
      out += `<path d="M${n(cx - 21)},${n(cy - 14)} H${n(cx + 21)} L${n(cx + 15)},${n(cy + 18)} H${n(cx - 15)} Z" fill="${darken(pal.bodyDark, 0.2)}" stroke="${pal.rim}" stroke-width="1.2"/>`;
      break;
    }
    case "wyrm_lamprey":
    case "wyrm_cobra_viper":
    case "wyrm_bone_leviathan":
    case "wyrm_apex_sovereign":
    default: {
      const w = hType === "wyrm_cobra_viper" ? 44 : hType === "wyrm_apex_sovereign" ? 44 : 36;
      for (const s of [-1, 1]) {
        out += `<path d="M${n(cx + s * (w - 6))},${n(cy - 12)} L${n(cx + s * (w + 18))},${n(cy - 20)} L${n(cx + s * (w + 8))},${n(cy + 8)} L${n(cx + s * (w - 8))},${n(cy + 14)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.8"/>`;
      }
      out += `<path d="M${n(cx - w)},${n(cy - 4)} C${n(cx - w * 0.9)},${n(cy - 32)} ${n(cx - 16)},${n(cy - 38)} ${n(cx)},${n(cy - 30)} C${n(cx + 16)},${n(cy - 38)} ${n(cx + w * 0.9)},${n(cy - 32)} ${n(cx + w)},${n(cy - 4)} C${n(cx + w * 0.78)},${n(cy + 24)} ${n(cx + 18)},${n(cy + 32)} ${n(cx)},${n(cy + 30)} C${n(cx - 18)},${n(cy + 32)} ${n(cx - w * 0.78)},${n(cy + 24)} ${n(cx - w)},${n(cy - 4)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.5"/>`;
      out += `<path d="M${n(cx - w * 0.65)},${n(cy - 12)} Q${n(cx)},${n(cy - 22)} ${n(cx + w * 0.65)},${n(cy - 12)}" fill="none" stroke="${pal.rim}" stroke-width="1.5" opacity="0.85"/>`;
      if (hType === "wyrm_bone_leviathan" || hType === "wyrm_apex_sovereign") {
        out += `<path d="M${n(cx - 24)},${n(cy - 18)} L${n(cx)},${n(cy - 28)} L${n(cx + 24)},${n(cy - 18)} L${n(cx + 18)},${n(cy - 4)} H${n(cx - 18)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.7"/>`;
      }
      break;
    }
  }

  if (!hideMaw) {
    out += renderMaw(spec.maw || "split_mandible", cx, cy + 9, pal, pfx, rng, Boolean(spec.drips));
  }
  out += renderEyes(spec.eyes || "slit", cx, cy - 4, pal, pfx);
  out += `<path d="M${n(cx - 16)},${n(cy - 22)} Q${n(cx)},${n(cy - 28)} ${n(cx + 16)},${n(cy - 22)}" fill="none" stroke="${lighten(pal.rim, 0.35)}" stroke-width="1.2" opacity="0.65"/>`;

  out += `</g>`;
  return out;
}
