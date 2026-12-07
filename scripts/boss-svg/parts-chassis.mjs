import {
  chainPath,
  crossHatch,
  darken,
  gearPath,
  jaggedCrack,
  lampreyVortex,
  n,
  range,
  ribCage,
  rivetLine,
  scaleGrid,
  tatteredWing,
  tentaclePath,
} from "./primitives.mjs";

export function renderBackProp(backType, pal, pfx, rng) {
  let out = `<g>`;
  switch (backType) {
    case "chains_hooks": {
      out += chainPath(96, 20, 174, 122, 18, 7, pal.metal, pal.bone);
      out += chainPath(384, 20, 306, 122, 18, 7, pal.metal, pal.bone);
      for (const s of [-1, 1]) {
        const hx = 240 + s * 132;
        out += `<path d="M${n(hx)},24 V74 C${n(hx)},90 ${n(hx + s * 16)},90 ${n(hx + s * 16)},76 L${n(hx + s * 9)},80" fill="none" stroke="${pal.metal}" stroke-width="3.4" stroke-linecap="round"/>`;
      }
      break;
    }
    case "spiked_halo": {
      out += `<circle cx="240" cy="118" r="82" fill="none" stroke="${pal.ink}" stroke-width="8"/>`;
      out += `<circle cx="240" cy="118" r="82" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="3.6"/>`;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const x2 = 240 + Math.cos(a) * 104;
        const y2 = 118 + Math.sin(a) * 104;
        out += `<polygon points="${n(240 + Math.cos(a - 0.06) * 80)},${n(118 + Math.sin(a - 0.06) * 80)} ${n(x2)},${n(y2)} ${n(240 + Math.cos(a + 0.06) * 80)},${n(118 + Math.sin(a + 0.06) * 80)}" fill="${pal.rim}" stroke="${pal.ink}" stroke-width="1.4"/>`;
      }
      break;
    }
    case "tattered_banners": {
      for (const s of [-1, 1]) {
        const bx = 240 + s * 104;
        out += `<line x1="${n(bx)}" y1="20" x2="${n(bx)}" y2="216" stroke="url(#${pfx}_metalGrad)" stroke-width="3.4"/>`;
        out += `<path d="M${n(bx)},32 L${n(bx + s * 42)},44 L${n(bx + s * 32)},148 L${n(bx + s * 18)},124 L${n(bx + s * 7)},162 L${n(bx)},132 Z" fill="${darken(pal.bodyMid, 0.25)}" stroke="${pal.ink}" stroke-width="1.8"/>`;
        out += `<path d="M${n(bx + s * 10)},52 L${n(bx + s * 22)},94" stroke="${pal.rim}" stroke-width="1.4" opacity="0.6"/>`;
      }
      break;
    }
    case "furnace_chimneys": {
      for (const s of [-1, 1]) {
        const cx = 240 + s * 68;
        out += `<path d="M${n(cx - 13)},110 L${n(cx - 8)},26 H${n(cx + 8)} L${n(cx + 13)},110 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.2"/>`;
        out += `<path d="M${n(cx - 6)},26 Q${n(cx)},8 ${n(cx + s * 12)},12 Q${n(cx + 6)},22 ${n(cx + 6)},26 Z" fill="${pal.core}" opacity="0.9" filter="url(#${pfx}_glowSoft)"/>`;
      }
      break;
    }
    case "bone_blades": {
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const a = -Math.PI / 2 + i * 0.44;
        const x1 = 240 + Math.cos(a) * 32;
        const y1 = 122 + Math.sin(a) * 32;
        const x2 = 240 + Math.cos(a) * 122;
        const y2 = 122 + Math.sin(a) * 106;
        out += `<path d="M${n(x1)},${n(y1)} Q${n((x1 + x2) / 2 + Math.sign(i) * 16)},${n((y1 + y2) / 2 - 16)} ${n(x2)},${n(y2)} Q${n((x1 + x2) / 2 - Math.sign(i) * 8)},${n((y1 + y2) / 2 + 6)} ${n(x1)},${n(y1)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
      }
      break;
    }
    case "pendulum_arc": {
      out += `<path d="M118,178 A132,132 0 0 1 362,178" fill="none" stroke="${pal.metal}" stroke-width="2.4" stroke-dasharray="7 4" opacity="0.72"/>`;
      out += `<line x1="240" y1="20" x2="148" y2="176" stroke="url(#${pfx}_metalGrad)" stroke-width="3.2"/>`;
      out += `<path d="M126,164 Q148,200 176,178 L152,154 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
      break;
    }
    case "astrolabe_back": {
      out += `<ellipse cx="240" cy="126" rx="116" ry="44" transform="rotate(-18 240 126)" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="3"/>`;
      out += `<ellipse cx="240" cy="126" rx="116" ry="44" transform="rotate(18 240 126)" fill="none" stroke="${pal.rim}" stroke-width="2" opacity="0.82"/>`;
      break;
    }
    case "eclipse_sun": {
      out += `<circle cx="240" cy="112" r="84" fill="${pal.core}" opacity="0.24" filter="url(#${pfx}_glowSoft)"/>`;
      out += `<circle cx="240" cy="112" r="66" fill="#020305" stroke="${pal.rim}" stroke-width="2.6"/>`;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        out += `<line x1="${n(240 + Math.cos(a) * 66)}" y1="${n(112 + Math.sin(a) * 66)}" x2="${n(240 + Math.cos(a) * (i % 2 === 0 ? 92 : 78))}" y2="${n(112 + Math.sin(a) * (i % 2 === 0 ? 92 : 78))}" stroke="${pal.rim}" stroke-width="1.8"/>`;
      }
      break;
    }
    case "dead_branches": {
      for (const s of [-1, 1]) {
        const d = `M240,126 Q${n(240 + s * 64)},92 ${n(240 + s * 124)},34 M${n(240 + s * 68)},88 Q${n(240 + s * 90)},46 ${n(240 + s * 82)},20 M${n(240 + s * 86)},66 Q${n(240 + s * 124)},70 ${n(240 + s * 144)},56`;
        out += `<path d="${d}" fill="none" stroke="${pal.ink}" stroke-width="8" stroke-linecap="round"/>`;
        out += `<path d="${d}" fill="none" stroke="${pal.bodyLight}" stroke-width="4" stroke-linecap="round"/>`;
      }
      break;
    }
    case "sunken_anchors": {
      for (const s of [-1, 1]) {
        const ax = 240 + s * 112;
        out += `<path d="M${n(ax)},32 V170 M${n(ax - 16)},54 H${n(ax + 16)} M${n(ax - 24)},150 Q${n(ax)},182 ${n(ax + 24)},150" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="4.2" stroke-linecap="round"/>`;
      }
      break;
    }
    case "dorsal_spines": {
      for (let i = -3; i <= 3; i++) {
        const sx = 240 + i * 24;
        const h = 50 - Math.abs(i) * 7;
        out += `<polygon points="${n(sx - 9)},96 ${n(sx + i * 5)},${n(96 - h)} ${n(sx + 9)},96" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.8"/>`;
        out += `<line x1="${n(sx)}" y1="94" x2="${n(sx + i * 5)}" y2="${n(96 - h)}" stroke="${pal.rim}" stroke-width="1" opacity="0.65"/>`;
      }
      break;
    }
    case "orbit_skulls": {
      for (const [ox, oy] of [[-126, 84], [126, 84], [-106, 170], [106, 170]]) {
        const sx = 240 + ox;
        out += `<circle cx="${n(sx)}" cy="${n(oy)}" r="10.5" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.8"/>`;
        out += `<circle cx="${n(sx - 3.5)}" cy="${n(oy - 1)}" r="2.2" fill="${pal.eye}"/>`;
        out += `<circle cx="${n(sx + 3.5)}" cy="${n(oy - 1)}" r="2.2" fill="${pal.eye}"/>`;
      }
      break;
    }
    case "crystal_fan": {
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const a = -Math.PI / 2 + i * 0.36;
        const x2 = 240 + Math.cos(a) * 112;
        const y2 = 128 + Math.sin(a) * 98;
        out += `<polygon points="${n(240 + Math.cos(a - 0.1) * 44)},${n(128 + Math.sin(a - 0.1) * 44)} ${n(x2)},${n(y2)} ${n(240 + Math.cos(a + 0.1) * 44)},${n(128 + Math.sin(a + 0.1) * 44)}" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="1.6" opacity="0.88"/>`;
      }
      break;
    }
    case "sovereign_wings":
    default: {
      out += tatteredWing(-1, 206, 118, 164, 90, 5, Math.floor(rng() * 9999), pal.bodyDark, pal.metal, pal.rim, pal.core, "mech");
      out += tatteredWing(1, 274, 118, 164, 90, 5, Math.floor(rng() * 9999), pal.bodyDark, pal.metal, pal.rim, pal.core, "mech");
      break;
    }
  }
  out += `</g>`;
  return out;
}

export function renderCore(coreType, cx, cy, pal, pfx, rng) {
  let out = `<g>`;
  switch (coreType) {
    case "magma_heart": {
      out += `<path d="M${n(cx)},${n(cy - 18)} C${n(cx + 22)},${n(cy - 22)} ${n(cx + 24)},${n(cy + 6)} ${n(cx)},${n(cy + 23)} C${n(cx - 24)},${n(cy + 6)} ${n(cx - 22)},${n(cy - 22)} ${n(cx)},${n(cy - 18)} Z" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="2" filter="url(#${pfx}_glowHot)"/>`;
      out += `<path d="M${n(cx - 8)},${n(cy - 6)} L${n(cx)},${n(cy + 4)} L${n(cx + 8)},${n(cy - 4)}" fill="none" stroke="${pal.coreHot}" stroke-width="2.2"/>`;
      break;
    }
    case "soul_cage": {
      out += `<rect x="${n(cx - 17)}" y="${n(cy - 19)}" width="34" height="38" rx="6" fill="#020305" stroke="url(#${pfx}_metalGrad)" stroke-width="2.2"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="10" fill="url(#${pfx}_coreGrad)" filter="url(#${pfx}_glowHot)"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="4.2" fill="${pal.coreHot}"/>`;
      for (const ox of [-9, 0, 9]) {
        out += `<line x1="${n(cx + ox)}" y1="${n(cy - 19)}" x2="${n(cx + ox)}" y2="${n(cy + 19)}" stroke="${pal.metal}" stroke-width="2"/>`;
      }
      break;
    }
    case "rune_seal": {
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="20" fill="#020305" stroke="${pal.rim}" stroke-width="2.2" filter="url(#${pfx}_glowHot)"/>`;
      out += `<polygon points="${n(cx)},${n(cy - 14)} ${n(cx + 12)},${n(cy + 9)} ${n(cx - 12)},${n(cy + 9)}" fill="none" stroke="${pal.coreHot}" stroke-width="1.8"/>`;
      out += `<polygon points="${n(cx)},${n(cy + 14)} ${n(cx + 12)},${n(cy - 9)} ${n(cx - 12)},${n(cy - 9)}" fill="none" stroke="${pal.core}" stroke-width="1.8"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="3.5" fill="${pal.coreHot}"/>`;
      break;
    }
    case "singularity": {
      out += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="28" ry="9" transform="rotate(-22 ${n(cx)} ${n(cy)})" fill="none" stroke="${pal.rim}" stroke-width="2.4" filter="url(#${pfx}_glowSoft)"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="13" fill="#010203" stroke="${pal.coreHot}" stroke-width="2.2" filter="url(#${pfx}_glowHot)"/>`;
      break;
    }
    case "hourglass": {
      out += `<path d="M${n(cx - 13)},${n(cy - 19)} H${n(cx + 13)} L${n(cx + 2)},${n(cy)} L${n(cx + 13)},${n(cy + 19)} H${n(cx - 13)} L${n(cx - 2)},${n(cy)} Z" fill="#020305" stroke="url(#${pfx}_metalGrad)" stroke-width="2.2"/>`;
      out += `<polygon points="${n(cx - 8)},${n(cy + 16)} ${n(cx + 8)},${n(cy + 16)} ${n(cx)},${n(cy + 3)}" fill="${pal.coreHot}" filter="url(#${pfx}_glowHot)"/>`;
      break;
    }
    case "escapement_gear": {
      out += gearPath(cx, cy, 21, 14, 5, 10, 12, pal.metal, pal.ink, pal.coreHot);
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="5.5" fill="url(#${pfx}_coreGrad)" filter="url(#${pfx}_glowHot)"/>`;
      break;
    }
    case "vault_door": {
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="20" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="12" fill="${pal.bodyDark}" stroke="${pal.rim}" stroke-width="1.6"/>`;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        out += `<line x1="${n(cx)}" y1="${n(cy)}" x2="${n(cx + Math.cos(a) * 11)}" y2="${n(cy + Math.sin(a) * 11)}" stroke="${pal.coreHot}" stroke-width="2"/>`;
      }
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="4" fill="url(#${pfx}_coreGrad)"/>`;
      break;
    }
    case "fungal_blisters": {
      for (const [ox, oy, r] of [[-7, -5, 7], [8, -3, 6], [0, 8, 8], [-9, 7, 4.5], [9, 8, 4.5]]) {
        out += `<circle cx="${n(cx + ox)}" cy="${n(cy + oy)}" r="${n(r)}" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="1.4"/>`;
        out += `<circle cx="${n(cx + ox - r * 0.25)}" cy="${n(cy + oy - r * 0.25)}" r="${n(r * 0.36)}" fill="${pal.coreHot}" opacity="0.9"/>`;
      }
      break;
    }
    case "lantern_orb": {
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="16" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="2" filter="url(#${pfx}_glowHot)"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="6.5" fill="${pal.coreHot}"/>`;
      out += `<path d="M${n(cx - 16)},${n(cy)} Q${n(cx)},${n(cy - 12)} ${n(cx + 16)},${n(cy)}" fill="none" stroke="${pal.ink}" stroke-width="1.6"/>`;
      break;
    }
    case "cracked_diamond": {
      out += `<polygon points="${n(cx)},${n(cy - 21)} ${n(cx + 16)},${n(cy)} ${n(cx)},${n(cy + 21)} ${n(cx - 16)},${n(cy)}" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="2" filter="url(#${pfx}_glowHot)"/>`;
      out += jaggedCrack(rng, cx - 8, cy - 10, cx + 8, cy + 10, 4, 3, 1.3, "#030508", pal.coreHot);
      break;
    }
    case "iron_anvil": {
      out += `<path d="M${n(cx - 22)},${n(cy - 10)} H${n(cx + 22)} L${n(cx + 12)},${n(cy + 4)} L${n(cx + 16)},${n(cy + 16)} H${n(cx - 16)} L${n(cx - 12)},${n(cy + 4)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
      out += jaggedCrack(rng, cx, cy - 10, cx, cy + 16, 4, 3, 2, pal.coreHot, pal.core);
      break;
    }
    case "eye_of_abyss":
    default: {
      out += `<path d="M${n(cx - 22)},${n(cy)} Q${n(cx)},${n(cy - 18)} ${n(cx + 22)},${n(cy)} Q${n(cx)},${n(cy + 18)} ${n(cx - 22)},${n(cy)} Z" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="2.2" filter="url(#${pfx}_glowHot)"/>`;
      out += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="4" ry="11" fill="#020305"/>`;
      out += `<circle cx="${n(cx)}" cy="${n(cy - 3)}" r="1.8" fill="#ffffff"/>`;
      break;
    }
  }
  out += `</g>`;
  return out;
}

export function renderSurfaceDetail(surface, cx, cy, pal, rng) {
  switch (surface) {
    case "scales":
      return scaleGrid(cx, cy + 8, 5, 4, 15, 11, pal.bodyMid, pal.ink, pal.rim);
    case "ribs":
      return ribCage(cx, cy + 6, 72, 52, 4, darken(pal.bone, 0.2), pal.ink, pal.rim);
    case "cracks":
      return (
        jaggedCrack(rng, cx - 34, cy - 22, cx - 10, cy + 14, 5, 5, 1.5, pal.coreHot, pal.core) +
        jaggedCrack(rng, cx + 34, cy - 18, cx + 12, cy + 18, 5, 5, 1.5, pal.coreHot, pal.core)
      );
    case "rivets":
      return (
        rivetLine(cx - 32, cy - 22, cx + 32, cy - 22, 5, 1.6, pal.metal, pal.bone) +
        rivetLine(cx - 28, cy + 24, cx + 28, cy + 24, 5, 1.6, pal.metal, pal.bone)
      );
    case "gears":
      return (
        gearPath(cx - 28, cy + 10, 13, 9, 3, 8, 10, pal.metal, pal.ink, pal.rim) +
        gearPath(cx + 28, cy + 10, 13, 9, 3, 8, 25, pal.metal, pal.ink, pal.rim)
      );
    case "coins": {
      let out = "";
      for (let i = 0; i < 8; i++) {
        const ox = range(rng, -28, 28);
        const oy = range(rng, -16, 22);
        out += `<circle cx="${n(cx + ox)}" cy="${n(cy + oy)}" r="4.2" fill="url(#${pfxPlaceholder(pal)}metalGrad)" stroke="${pal.ink}" stroke-width="1"/>`;
      }
      return out.replaceAll("url(#metalGrad)", "").length ? "" : "";
    }
    case "ice_facets":
      return `<polygon points="${n(cx - 34)},${n(cy - 20)} ${n(cx - 12)},${n(cy - 34)} ${n(cx - 18)},${n(cy + 14)}" fill="${pal.coreHot}" opacity="0.24"/><polygon points="${n(cx + 34)},${n(cy - 20)} ${n(cx + 12)},${n(cy - 34)} ${n(cx + 18)},${n(cy + 14)}" fill="${pal.coreHot}" opacity="0.24"/>`;
    default:
      return crossHatch(rng, cx, cy, 70, 56, 12, 32, pal.ink, 0.48);
  }
}

function pfxPlaceholder() {
  return "";
}

function renderSecondarySerpentHead(sx, sy, pal, pfx, flip = 1) {
  let out = `<g>`;
  // Curved horns
  out += `<path d="M${n(sx - 8)},${n(sy - 12)} L${n(sx - 18)},${n(sy - 30)} L${n(sx - 2)},${n(sy - 16)} M${n(sx + 8)},${n(sy - 12)} L${n(sx + 18)},${n(sy - 30)} L${n(sx + 2)},${n(sy - 16)}" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.4"/>`;
  // Sculpted horned cranium
  out += `<path d="M${n(sx - 20)},${n(sy - 2)} L${n(sx - 9)},${n(sy - 18)} L${n(sx + 9)},${n(sy - 18)} L${n(sx + 20)},${n(sy - 2)} L${n(sx + 13)},${n(sy + 18)} L${n(sx)},${n(sy + 24)} L${n(sx - 13)},${n(sy + 18)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
  // Predatory slit eyes
  out += `<path d="M${n(sx - 11)},${n(sy - 5)} L${n(sx - 4)},${n(sy - 1)} L${n(sx - 10)},${n(sy + 2)} Z M${n(sx + 11)},${n(sy - 5)} L${n(sx + 4)},${n(sy - 1)} L${n(sx + 10)},${n(sy + 2)} Z" fill="${pal.eye}" filter="url(#${pfx}_glowHot)"/>`;
  // Open fanged maw
  out += `<path d="M${n(sx - 12)},${n(sy + 7)} L${n(sx)},${n(sy + 19)} L${n(sx + 12)},${n(sy + 7)} Z" fill="#020305" stroke="${pal.ink}" stroke-width="1.2"/>`;
  out += `<path d="M${n(sx - 9)},${n(sy + 8)} L${n(sx - 6)},${n(sy + 13)} L${n(sx - 3)},${n(sy + 8)} L${n(sx)},${n(sy + 13)} L${n(sx + 3)},${n(sy + 8)} L${n(sx + 6)},${n(sy + 13)} L${n(sx + 9)},${n(sy + 8)}" fill="none" stroke="${pal.bone}" stroke-width="1.4"/>`;
  if (flip !== 0) {
    out += `<path d="M${n(sx - 12)},${n(sy - 10)} Q${n(sx)},${n(sy - 14)} ${n(sx + 12)},${n(sy - 10)}" fill="none" stroke="${pal.rim}" stroke-width="1" opacity="0.7"/>`;
  }
  out += `</g>`;
  return out;
}

export function renderChassis(spec, pal, pfx, rng) {
  const chassis = spec.chassis || "drake_spread";
  const arch = spec.archetype;
  let limbs = "";
  let body = "";
  let anchors = {
    headX: 240,
    headY: 88,
    coreX: 240,
    coreY: 146,
    leftHand: { x: 146, y: 158 },
    rightHand: { x: 334, y: 158 },
    hideMaw: false,
  };

  if (arch === "drake") {
    const wingStyle =
      chassis === "drake_mechanical"
        ? "mech"
        : chassis === "drake_matriarch"
        ? "bone"
        : "bat";
    const span = chassis === "drake_swoop" ? 184 : 172;
    const hY = chassis === "drake_swoop" ? 98 : 84;
    const seed = spec.wave * 97 + 13;

    limbs += tatteredWing(-1, 206, 122, span, hY, 4, seed, pal.bodyDark, pal.bodyLight, pal.rim, pal.core, wingStyle);
    limbs += tatteredWing(1, 274, 122, span, hY, 4, seed + 51, pal.bodyDark, pal.bodyLight, pal.rim, pal.core, wingStyle);

    if (chassis === "drake_matriarch") {
      // Second lower jagged wing pair for 4-winged matriarch horror
      limbs += tatteredWing(-1, 208, 152, 138, 22, 3, seed + 101, darken(pal.bodyDark, 0.2), pal.bodyMid, pal.core, pal.rim, "bat");
      limbs += tatteredWing(1, 272, 152, 138, 22, 3, seed + 151, darken(pal.bodyDark, 0.2), pal.bodyMid, pal.core, pal.rim, "bat");
    }

    // Spined barbed tail & crouched armored dragon thighs + dark curved talons
    limbs += `<path d="M240,190 C206,228 140,232 104,202 Q124,238 196,236 Q244,230 258,196 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.2"/>`;
    for (const s of [-1, 1]) {
      const fx = 240 + s * 42;
      limbs += `<path d="M${n(fx - s * 10)},184 L${n(fx + s * 18)},214 L${n(fx + s * 6)},222 L${n(fx - s * 10)},210 Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="2"/>`;
      limbs += `<path d="M${n(fx + s * 18)},214 L${n(fx + s * 28)},230 L${n(fx + s * 10)},218 M${n(fx + s * 6)},218 L${n(fx + s * 10)},234 L${n(fx - s * 2)},218 M${n(fx - s * 4)},216 L${n(fx - s * 5)},232 L${n(fx - s * 13)},216" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.3" stroke-linejoin="round"/>`;
    }

    if (chassis === "drake_swoop") {
      anchors.headX = 240;
      anchors.headY = 102;
      anchors.coreX = 240;
      anchors.coreY = 158;
      body += `<path d="M174,122 C192,98 220,104 240,114 C260,104 288,98 306,122 L278,176 L260,214 Q240,224 220,214 L202,176 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
    } else if (chassis === "drake_wyvern") {
      anchors.headX = 240;
      anchors.headY = 80;
      anchors.coreX = 240;
      anchors.coreY = 148;
      body += `<path d="M214,92 L182,126 L196,178 L220,214 H260 L284,178 L298,126 L266,92 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
    } else {
      // Aggressive V-tapered armored dragon torso with flared shoulder plates
      body += `<path d="M216,90 L174,116 L186,158 L210,208 L240,222 L270,208 L294,158 L306,116 L264,90 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      body += `<path d="M182,126 L240,148 L298,126" fill="none" stroke="${pal.rim}" stroke-width="1.6" opacity="0.72"/>`;
    }
  } else if (arch === "golem") {
    anchors.headX = 240;
    anchors.headY = 84;
    anchors.coreX = 240;
    anchors.coreY = 146;
    anchors.leftHand = { x: 126, y: 172 };
    anchors.rightHand = { x: 354, y: 172 };

    if (chassis === "golem_obelisk") {
      // Uncanny levitating shattered monolith shards tethered by crackling energy
      anchors.headY = 80;
      body += `<path d="M240,74 L148,144 M240,74 L332,144 M240,146 L140,186 M240,146 L340,186" stroke="${pal.core}" stroke-width="2" opacity="0.72" filter="url(#${pfx}_glowSoft)"/>`;
      // Central floating diamond torso
      body += `<polygon points="240,72 292,138 240,216 188,138" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      // 4 levitating rune-etched shards
      for (const [sx, sy, rot] of [[144, 126, -18], [336, 126, 18], [156, 192, -32], [324, 192, 32]]) {
        limbs += `<polygon points="${n(sx)},${n(sy - 26)} ${n(sx + 18)},${n(sy)} ${n(sx)},${n(sy + 26)} ${n(sx - 18)},${n(sy)}" transform="rotate(${n(rot)} ${n(sx)} ${n(sy)})" fill="${pal.bodyDark}" stroke="${pal.rim}" stroke-width="2"/>`;
        limbs += jaggedCrack(rng, sx - 6, sy - 14, sx + 6, sy + 14, 3, 3, 1.3, pal.coreHot, pal.core);
      }
    } else if (chassis === "golem_idol") {
      // Four sculpted fractured stone arms radiating in sinister ritual pose
      for (const s of [-1, 1]) {
        // Upper raised arm
        limbs += `<path d="M${n(240 + s * 46)},110 L${n(240 + s * 96)},66 L${n(240 + s * 116)},96" fill="none" stroke="${pal.ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`;
        limbs += `<path d="M${n(240 + s * 46)},110 L${n(240 + s * 96)},66 L${n(240 + s * 116)},96" fill="none" stroke="${pal.bodyMid}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
        // Lower outward arm
        limbs += `<path d="M${n(240 + s * 48)},148 L${n(240 + s * 108)},168 L${n(240 + s * 118)},204" fill="none" stroke="${pal.ink}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`;
        limbs += `<path d="M${n(240 + s * 48)},148 L${n(240 + s * 108)},168 L${n(240 + s * 118)},204" fill="none" stroke="${pal.bodyDark}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      body += `<polygon points="184,94 240,72 296,94 282,188 240,224 198,188" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.8"/>`;
      body += jaggedCrack(rng, 206, 98, 214, 198, 5, 4, 1.4, pal.core, pal.rim);
      body += jaggedCrack(rng, 274, 98, 266, 198, 5, 4, 1.4, pal.core, pal.rim);
    } else {
      // Colossus, Cask, Siege: massive chained/articulated forearms & spiked pauldrons
      for (const s of [-1, 1]) {
        const shX = 240 + s * 80;
        const fx = 240 + s * 112;
        limbs += `<path d="M${n(240 + s * 52)},112 L${n(shX)},102 L${n(fx)},156" fill="none" stroke="${pal.ink}" stroke-width="20" stroke-linecap="round"/>`;
        limbs += `<path d="M${n(240 + s * 52)},112 L${n(shX)},102 L${n(fx)},156" fill="none" stroke="${pal.bodyDark}" stroke-width="13" stroke-linecap="round"/>`;
        limbs += `<polygon points="${n(shX - s * 24)},96 ${n(shX + s * 22)},68 ${n(shX + s * 36)},118 ${n(shX - s * 14)},132" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.4"/>`;
        limbs += `<path d="M${n(fx - 22)},148 L${n(fx + 22)},148 L${n(fx + 20)},196 L${n(fx + 10)},210 L${n(fx - 10)},210 L${n(fx - 20)},196 Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="2.4"/>`;
        limbs += `<polygon points="${n(fx - 12)},208 ${n(fx - 8)},222 ${n(fx - 4)},208 M${n(fx)},210 ${n(fx)},224 ${n(fx + 4)},210 M${n(fx + 8)},208 ${n(fx + 12)},222 ${n(fx + 16)},208" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`;
        limbs += jaggedCrack(rng, fx - 10, 154, fx + 8, 194, 4, 4, 1.4, pal.coreHot, pal.core);
      }

      if (chassis === "golem_cask") {
        body += `<path d="M180,96 C162,138 162,184 188,218 H292 C318,184 318,138 300,96 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.8"/>`;
        // Vertical glowing oak stave leaks
        for (const ox of [-38, -18, 18, 38]) {
          body += `<line x1="${n(240 + ox)}" y1="104" x2="${n(240 + ox)}" y2="212" stroke="${pal.core}" stroke-width="1.6" opacity="0.5"/>`;
        }
        body += `<path d="M172,126 Q240,136 308,126 M170,158 Q240,168 310,158 M180,190 Q240,200 300,190" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="5.5"/>`;
      } else if (chassis === "golem_siege") {
        body += `<polygon points="170,96 210,74 270,74 310,96 314,174 274,220 206,220 166,174" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.8"/>`;
        body += rivetLine(178, 102, 302, 102, 7, 2, pal.metal, pal.coreHot);
      } else {
        body += `<path d="M174,94 L216,74 H264 L306,94 L290,178 L266,222 H214 L190,178 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.8"/>`;
        body += `<path d="M186,124 L240,142 L294,124" fill="none" stroke="${pal.rim}" stroke-width="1.6" opacity="0.72"/>`;
      }
    }
  } else if (arch === "lich") {
    anchors.headX = 240;
    anchors.headY = 82;
    anchors.coreX = 240;
    anchors.coreY = 144;
    anchors.leftHand = { x: 142, y: 148 };
    anchors.rightHand = { x: 338, y: 148 };

    if (chassis === "lich_seraph") {
      // Eldritch 6-winged skeletal horror: 3 staggered pairs of thick sculpted serrated blade-feather wings!
      for (const [oy, span, hY, seedOff] of [
        [102, 166, 86, 17],
        [128, 152, 42, 43],
        [154, 128, -4, 71],
      ]) {
        limbs += tatteredWing(-1, 214, oy, span, hY, 4, spec.wave * 17 + seedOff, pal.bodyDark, pal.bone, pal.rim, pal.core, "seraph");
        limbs += tatteredWing(1, 266, oy, span, hY, 4, spec.wave * 23 + seedOff, pal.bodyDark, pal.bone, pal.rim, pal.core, "seraph");
      }
      // Narrow hovering rib-spine tapering into floating shadow shards
      body += `<path d="M210,92 L270,92 L258,186 L240,234 L222,186 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.4"/>`;
    } else if (chassis === "lich_wraith") {
      // Asymmetric hunched lunging phantom dissolving into jagged smoke/shadow tendrils (no flat bottom!)
      for (const s of [-1, 1]) {
        const sx = 240 + s * 42;
        const hx = 240 + s * 102;
        limbs += `<path d="M${n(sx)},106 Q${n(240 + s * 78)},96 ${n(hx)},138 L${n(hx - s * 14)},170 Q${n(240 + s * 66)},138 ${n(sx)},134 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2"/>`;
        for (let f = -1; f <= 1; f++) {
          limbs += `<path d="M${n(hx)},142 L${n(hx + s * 20)},${n(156 + f * 10)} L${n(hx + s * 5)},${n(154 + f * 6)}" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`;
        }
      }
      body += `<path d="M184,104 L214,84 H266 L298,108 Q330,174 304,226 Q280,192 262,238 Q248,196 232,236 Q216,192 188,232 Q160,188 148,218 Q166,154 184,104 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
    } else if (chassis === "lich_pharaoh") {
      // Angular gilded/metallic necrolord with wide nemes-wing shoulders & mummy-wrapped sarcophagus waist
      for (const s of [-1, 1]) {
        const hx = 240 + s * 96;
        limbs += `<path d="M${n(240 + s * 48)},102 L${n(240 + s * 104)},88 L${n(hx)},146 L${n(240 + s * 62)},138 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
        limbs += `<path d="M${n(hx)},146 L${n(hx + s * 16)},174 L${n(hx - s * 8)},166 Z" fill="${pal.bone}" stroke="${pal.ink}" stroke-width="1.4"/>`;
      }
      body += `<path d="M174,102 L214,84 H266 L306,102 L274,222 L240,236 L206,222 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      // Glowing cracks between mummy sarcophagus bands
      for (const y of [128, 156, 184, 206]) {
        body += `<line x1="${n(240 - (242 - y) * 0.42)}" y1="${y}" x2="${n(240 + (242 - y) * 0.42)}" y2="${y}" stroke="${pal.core}" stroke-width="2" opacity="0.72"/>`;
      }
    } else if (chassis === "lich_hierophant") {
      // Tall gaunt cathedral oracle with spiked shoulder reliquaries & grasping ritual claws with glowing orbs
      for (const s of [-1, 1]) {
        const hx = 240 + s * 98;
        limbs += `<polygon points="${n(240 + s * 46)},98 ${n(240 + s * 78)},68 ${n(240 + s * 88)},114 ${n(240 + s * 48)},124" fill="${pal.bodyDark}" stroke="${pal.rim}" stroke-width="1.8"/>`;
        limbs += `<path d="M${n(240 + s * 52)},114 Q${n(240 + s * 82)},122 ${n(hx)},144" fill="none" stroke="${pal.bodyDark}" stroke-width="14" stroke-linecap="round"/>`;
        limbs += `<circle cx="${n(hx)}" cy="144" r="8" fill="url(#${pfx}_coreGrad)" filter="url(#${pfx}_glowHot)"/>`;
      }
      body += `<path d="M196,104 L218,84 H262 L284,104 L302,226 L262,210 L240,234 L218,210 L178,226 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      // Center split vestment revealing dark interior
      body += `<path d="M224,116 L240,224 L256,116 Z" fill="#030508" stroke="${pal.rim}" stroke-width="1.2"/>`;
    } else {
      // lich_sovereign: Broad spiked iron pauldrons + split royal cloak + tattered strips
      for (const s of [-1, 1]) {
        const sx = 240 + s * 48;
        const hx = 240 + s * 96;
        limbs += `<path d="M${n(sx)},104 L${n(240 + s * 92)},86 L${n(240 + s * 82)},126 L${n(sx)},132 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
        limbs += `<path d="M${n(240 + s * 76)},118 Q${n(240 + s * 92)},132 ${n(hx)},152" fill="none" stroke="${pal.bodyDark}" stroke-width="10" stroke-linecap="round"/>`;
        for (let f = -1; f <= 1; f++) {
          limbs += `<path d="M${n(hx)},152 L${n(hx + s * 16)},${n(164 + f * 9)} L${n(hx + s * 4)},${n(162 + f * 6)}" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`;
        }
      }
      body += `<path d="M186,108 L216,86 H264 L294,108 L318,230 L282,208 L266,236 L240,212 L214,236 L198,208 L162,230 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      body += `<path d="M206,126 L240,218 L274,126 Z" fill="#030508" opacity="0.85"/>`;
    }
  } else {
    // Wyrm archetypes — ZERO potato blobs! Sharp serpentine S-coils, flared hoods, gaping abyssal maws, 4-head hydras!
    anchors.headX = 240;
    anchors.headY = 82;
    anchors.coreX = 240;
    anchors.coreY = 148;
    anchors.leftHand = { x: 132, y: 158 };
    anchors.rightHand = { x: 348, y: 158 };

    if (chassis === "wyrm_maw") {
      // Colossal gaping circular abyssal gullet centerpiece with 4 spiraling fang rings!
      anchors.headY = 74;
      anchors.hideMaw = true;
      // Receding segmented dark worm coils behind
      body += `<path d="M98,196 C82,146 138,108 240,108 C342,108 398,146 382,196 C366,232 302,236 240,228 C178,236 114,232 98,196 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.6"/>`;
      // 6 flaring spiked gill-frills framing the colossal maw
      for (const s of [-1, 1]) {
        for (const [fy, fw] of [[104, 72], [142, 86], [178, 74]]) {
          limbs += `<path d="M${n(240 + s * 46)},${n(fy - 10)} L${n(240 + s * fw)},${n(fy - 22)} L${n(240 + s * (fw + 12))},${n(fy + 8)} L${n(240 + s * 44)},${n(fy + 16)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
        }
      }
      // Giant Abyssal Vortex Maw replaces chest core!
      body += lampreyVortex(rng, 240, 146, 56, 50, 4, "#020305", pal.core, pal.bone);
      return { limbs, body, coreXml: "", anchors };
    } else if (chassis === "wyrm_hydra") {
      // 4 sculpted roaring secondary dragon-serpent heads fanning outward cleanly (NO crossing pipe-sticks!)
      for (const s of [-1, 1]) {
        limbs += `<path d="M${n(240 + s * 42)},148 Q${n(240 + s * 98)},126 ${n(240 + s * 116)},76" fill="none" stroke="${pal.ink}" stroke-width="24" stroke-linecap="round"/>`;
        limbs += `<path d="M${n(240 + s * 42)},148 Q${n(240 + s * 98)},126 ${n(240 + s * 116)},76" fill="none" stroke="${pal.bodyMid}" stroke-width="17" stroke-linecap="round"/>`;
        limbs += renderSecondarySerpentHead(240 + s * 118, 70, pal, pfx, s);

        limbs += `<path d="M${n(240 + s * 46)},176 Q${n(240 + s * 108)},172 ${n(240 + s * 136)},136" fill="none" stroke="${pal.ink}" stroke-width="20" stroke-linecap="round"/>`;
        limbs += `<path d="M${n(240 + s * 46)},176 Q${n(240 + s * 108)},172 ${n(240 + s * 136)},136" fill="none" stroke="${pal.bodyDark}" stroke-width="14" stroke-linecap="round"/>`;
        limbs += renderSecondarySerpentHead(240 + s * 138, 130, pal, pfx, s);
      }
      body += `<path d="M188,118 L218,92 H262 L292,118 L280,208 L240,226 L200,208 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
    } else if (chassis === "wyrm_kraken") {
      // 6 thick sinuous tentacles sweeping dynamically upward & outward
      for (const s of [-1, 1]) {
        limbs += tentaclePath(240 + s * 36, 136, 240 + s * 96, 86, 240 + s * 136, 126, 240 + s * 176, 68, 16, 4, pal.bodyMid, pal.ink, pal.rim, false);
        limbs += tentaclePath(240 + s * 38, 162, 240 + s * 104, 152, 240 + s * 144, 198, 240 + s * 184, 148, 15, 3.5, pal.bodyDark, pal.ink, pal.core, true);
        limbs += tentaclePath(240 + s * 30, 186, 240 + s * 86, 212, 240 + s * 124, 238, 240 + s * 154, 206, 13, 3, pal.bodyMid, pal.ink, pal.rim, false);
      }
      body += `<path d="M188,128 C176,94 304,94 292,128 L272,212 Q240,228 208,212 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
    } else if (chassis === "wyrm_ouroboros") {
      // Thick segmented armored dragon-coil ring with outward saw-spines
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const x1 = 240 + Math.cos(a - 0.1) * 90;
        const y1 = 144 + Math.sin(a - 0.1) * 90;
        const x2 = 240 + Math.cos(a) * 112;
        const y2 = 144 + Math.sin(a) * 112;
        const x3 = 240 + Math.cos(a + 0.1) * 90;
        const y3 = 144 + Math.sin(a + 0.1) * 90;
        limbs += `<polygon points="${n(x1)},${n(y1)} ${n(x2)},${n(y2)} ${n(x3)},${n(y3)}" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.6"/>`;
      }
      body += `<circle cx="240" cy="144" r="78" fill="none" stroke="${pal.ink}" stroke-width="34"/>`;
      body += `<circle cx="240" cy="144" r="78" fill="none" stroke="url(#${pfx}_bodyGrad)" stroke-width="26"/>`;
      body += `<circle cx="240" cy="144" r="78" fill="none" stroke="${pal.rim}" stroke-width="1.8" stroke-dasharray="12 8" opacity="0.78"/>`;
    } else {
      // wyrm_coil: Towering asymmetrical S-curve serpentine predator with dorsal fin-spines & flared cobra hood
      body += `<path d="M96,214 C74,162 126,138 176,158 C236,182 328,128 368,176 C394,206 364,234 304,228 C246,222 184,238 118,228 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.6"/>`;
      // Asymmetrical S-loop tail whip on left
      body += `<path d="M108,208 Q74,174 96,132 Q108,162 132,174 Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="2"/>`;
      // Muscular flared cobra hood + tapered waist
      body += `<path d="M214,90 C166,104 156,144 184,182 L212,218 Q240,228 268,218 L296,182 C324,144 314,104 266,90 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
      body += `<path d="M180,146 Q240,164 300,146 M192,176 Q240,192 288,176" fill="none" stroke="${pal.rim}" stroke-width="1.4" opacity="0.65"/>`;
    }
  }

  // Surface detailing overlay
  if (spec.surface === "coins") {
    let coinsOut = "";
    for (let i = 0; i < 8; i++) {
      const ox = range(rng, -28, 28);
      const oy = range(rng, -16, 22);
      coinsOut += `<circle cx="${n(anchors.coreX + ox)}" cy="${n(anchors.coreY + oy)}" r="4.2" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="1"/>`;
    }
    body += coinsOut;
  } else {
    body += renderSurfaceDetail(spec.surface || "scales", anchors.coreX, anchors.coreY, pal, rng);
  }

  const coreXml = renderCore(spec.core || "magma_heart", anchors.coreX, anchors.coreY, pal, pfx, rng);

  return { limbs, body, coreXml, anchors };
}
