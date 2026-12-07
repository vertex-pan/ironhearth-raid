import {
  darken,
  gearPath,
  jaggedCrack,
  lighten,
  mixHex,
  n,
  range,
  runeCircle,
  shiftHue,
} from "./primitives.mjs";

export const ACT_PALETTES = {
  1: {
    name: "Tavern Cellar",
    bgTop: "#090807",
    bgBot: "#17110d",
    arch: "#1c1410",
    bodyDark: "#14100e",
    bodyMid: "#29201b",
    bodyLight: "#49372e",
    rim: "#ea580c",
    core: "#f97316",
    coreHot: "#fef08a",
    eye: "#fb923c",
    metal: "#6b7280",
    bone: "#d6cab4",
  },
  2: {
    name: "Smoldering Foundry",
    bgTop: "#0a0504",
    bgBot: "#210c06",
    arch: "#26100a",
    bodyDark: "#161110",
    bodyMid: "#2e2422",
    bodyLight: "#533d35",
    rim: "#f59e0b",
    core: "#ef4444",
    coreHot: "#fef9c3",
    eye: "#fbbf24",
    metal: "#78716c",
    bone: "#cbb59d",
  },
  3: {
    name: "Emerald Underroot",
    bgTop: "#040a07",
    bgBot: "#0d2116",
    arch: "#10281b",
    bodyDark: "#0b1711",
    bodyMid: "#183022",
    bodyLight: "#2c543a",
    rim: "#22c55e",
    core: "#84cc16",
    coreHot: "#ecfccb",
    eye: "#a3e635",
    metal: "#4d5e54",
    bone: "#cfd9bf",
  },
  4: {
    name: "Sunken Cistern",
    bgTop: "#030910",
    bgBot: "#091c2b",
    arch: "#0b2233",
    bodyDark: "#09141d",
    bodyMid: "#142a3a",
    bodyLight: "#264e66",
    rim: "#06b6d4",
    core: "#22d3ee",
    coreHot: "#ecfeff",
    eye: "#67e8f9",
    metal: "#526875",
    bone: "#cbd8de",
  },
  5: {
    name: "Gilded Catacombs",
    bgTop: "#090705",
    bgBot: "#1c1508",
    arch: "#231a0b",
    bodyDark: "#14110b",
    bodyMid: "#2c2415",
    bodyLight: "#574423",
    rim: "#f59e0b",
    core: "#eab308",
    coreHot: "#fef9c3",
    eye: "#fde047",
    metal: "#ca8a04",
    bone: "#e5d5ad",
  },
  6: {
    name: "Frostbite Gallery",
    bgTop: "#040912",
    bgBot: "#0e1f38",
    arch: "#132947",
    bodyDark: "#0b1626",
    bodyMid: "#19304d",
    bodyLight: "#335c88",
    rim: "#38bdf8",
    core: "#60a5fa",
    coreHot: "#f0f9ff",
    eye: "#7dd3fc",
    metal: "#94a3b8",
    bone: "#dde8f5",
  },
  7: {
    name: "Obsidian Spire",
    bgTop: "#07040c",
    bgBot: "#190c26",
    arch: "#221133",
    bodyDark: "#0e0a14",
    bodyMid: "#1f162b",
    bodyLight: "#3e2b54",
    rim: "#c084fc",
    core: "#e11d48",
    coreHot: "#fbcfe8",
    eye: "#f43f5e",
    metal: "#6b5e7a",
    bone: "#d5cde0",
  },
  8: {
    name: "Clockwork Crypt",
    bgTop: "#090806",
    bgBot: "#1b1610",
    arch: "#241d15",
    bodyDark: "#171411",
    bodyMid: "#302820",
    bodyLight: "#5b4a36",
    rim: "#2dd4bf",
    core: "#14b8a6",
    coreHot: "#ccfbf1",
    eye: "#5eead4",
    metal: "#b4863c",
    bone: "#dfd0b4",
  },
  9: {
    name: "Astral Rift",
    bgTop: "#06040f",
    bgBot: "#170b30",
    arch: "#1f0f40",
    bodyDark: "#0d091d",
    bodyMid: "#1e163f",
    bodyLight: "#3c2b75",
    rim: "#e879f9",
    core: "#38bdf8",
    coreHot: "#ffffff",
    eye: "#f0abfc",
    metal: "#7e76a6",
    bone: "#dfd8f7",
  },
  10: {
    name: "Ironhearth Sanctum",
    bgTop: "#040808",
    bgBot: "#0d221b",
    arch: "#112b22",
    bodyDark: "#0a1411",
    bodyMid: "#152b23",
    bodyLight: "#254d3e",
    rim: "#10b981",
    core: "#34d399",
    coreHot: "#fef08a",
    eye: "#fde68a",
    metal: "#d97706",
    bone: "#e8e3cf",
  },
};

export function resolveBossPalette(spec) {
  const base = ACT_PALETTES[spec.act] || ACT_PALETTES[1];
  const h = spec.hueShift || 0;
  const bodyTint = spec.bodyTint || null;
  const bodyDark = bodyTint ? darken(bodyTint, 0.45) : shiftHue(base.bodyDark, h * 0.65);
  const bodyMid = bodyTint ? bodyTint : shiftHue(base.bodyMid, h * 0.7);
  const bodyLight = bodyTint ? lighten(bodyTint, 0.24) : shiftHue(base.bodyLight, h * 0.75);
  const rim = spec.rim || shiftHue(base.rim, h);
  const core = spec.coreColor || shiftHue(base.core, h * 1.15);
  const coreHot = spec.coreHot || mixHex(core, "#ffffff", 0.72);
  const eye = spec.eye || shiftHue(base.eye, h * 0.9);
  const metal = spec.metal || shiftHue(base.metal, h * 0.35);
  const bone = spec.bone || base.bone;
  const bgTop = shiftHue(base.bgTop, h * 0.4);
  const bgBot = shiftHue(base.bgBot, h * 0.55);
  const arch = shiftHue(base.arch, h * 0.5);

  return {
    bgTop,
    bgBot,
    arch,
    bodyDark,
    bodyMid,
    bodyLight,
    rim,
    core,
    coreHot,
    eye,
    metal,
    bone,
    ink: "#030508",
  };
}

export function renderBackdrop(spec, pal, pfx, rng) {
  const act = spec.act;
  const isMilestone = spec.wave % 10 === 0;
  let env = "";

  // Distant atmospheric silhouette per Act
  switch (act) {
    case 1: {
      // Tavern Cellar arches, iron grates, oak cask silhouettes
      env += `<path d="M52,250 V60 Q95,20 138,60 V250 Z M342,250 V60 Q385,20 428,60 V250 Z" fill="${pal.arch}" opacity="0.45"/>`;
      env += `<ellipse cx="82" cy="198" rx="28" ry="38" fill="${darken(pal.arch, 0.25)}" opacity="0.7"/>`;
      env += `<ellipse cx="398" cy="198" rx="28" ry="38" fill="${darken(pal.arch, 0.25)}" opacity="0.7"/>`;
      env += `<path d="M58,182 H106 M58,212 H106 M374,182 H422 M374,212 H422" stroke="${pal.metal}" stroke-width="2" opacity="0.45"/>`;
      break;
    }
    case 2: {
      // Smoldering Foundry smokestacks, chains, molten sluice falls
      env += `<path d="M46,250 L62,25 H96 L112,250 Z M368,250 L384,25 H418 L434,250 Z" fill="${pal.arch}" opacity="0.6"/>`;
      env += `<path d="M126,0 V175 M133,0 V195 M347,0 V195 M354,0 V175" stroke="${pal.core}" stroke-width="3.5" opacity="0.28" filter="url(#${pfx}_glowSoft)"/>`;
      env += `<path d="M0,226 Q140,214 240,222 Q340,230 480,220 V260 H0 Z" fill="${darken(pal.core, 0.65)}" opacity="0.6"/>`;
      break;
    }
    case 3: {
      // Emerald Underroot gnarled overhanging roots and towering fungal caps
      env += `<path d="M25,0 Q75,62 60,145 Q48,196 90,250 H20 Z" fill="${pal.arch}" opacity="0.72"/>`;
      env += `<path d="M455,0 Q405,62 420,145 Q432,196 390,250 H460 Z" fill="${pal.arch}" opacity="0.72"/>`;
      env += `<path d="M62,155 Q86,125 112,155 Z M368,145 Q396,115 424,145 Z" fill="${pal.rim}" opacity="0.22"/>`;
      break;
    }
    case 4: {
      // Sunken Cistern flooded arches, swaying kelp, depth light shafts
      env += `<polygon points="105,0 165,0 198,250 75,250" fill="${pal.core}" opacity="0.06"/>`;
      env += `<polygon points="315,0 375,0 405,250 282,250" fill="${pal.core}" opacity="0.06"/>`;
      env += `<path d="M66,250 Q52,190 74,132 Q88,90 66,46 M414,250 Q428,190 406,132 Q392,90 414,46" fill="none" stroke="${pal.arch}" stroke-width="10" stroke-linecap="round" opacity="0.75"/>`;
      break;
    }
    case 5: {
      // Gilded Catacombs crypt columns and shadowed treasure mounds
      env += `<rect x="54" y="16" width="26" height="234" fill="${pal.arch}" opacity="0.65"/>`;
      env += `<rect x="400" y="16" width="26" height="234" fill="${pal.arch}" opacity="0.65"/>`;
      env += `<path d="M35,250 Q92,202 152,250 Z M328,250 Q388,202 445,250 Z" fill="${darken(pal.metal, 0.45)}" opacity="0.75"/>`;
      break;
    }
    case 6: {
      // Frostbite Gallery jagged glacier stalactites and icicle spires
      env += `<polygon points="44,0 74,0 59,104" fill="${pal.arch}" opacity="0.8"/>`;
      env += `<polygon points="88,0 112,0 100,72" fill="${pal.arch}" opacity="0.65"/>`;
      env += `<polygon points="368,0 392,0 380,76" fill="${pal.arch}" opacity="0.65"/>`;
      env += `<polygon points="406,0 436,0 421,110" fill="${pal.arch}" opacity="0.8"/>`;
      env += `<polygon points="48,250 76,178 102,250" fill="${pal.arch}" opacity="0.7"/>`;
      env += `<polygon points="378,250 404,175 432,250" fill="${pal.arch}" opacity="0.7"/>`;
      break;
    }
    case 7: {
      // Obsidian Spire razor jagged towers & eclipse moon behind
      const moonR = isMilestone ? 68 : 52;
      env += `<circle cx="240" cy="110" r="${n(moonR)}" fill="#020305" stroke="${pal.rim}" stroke-width="${isMilestone ? 2.8 : 1.5}" opacity="0.68"/>`;
      env += `<polygon points="40,250 68,42 96,250" fill="${pal.arch}" opacity="0.75"/>`;
      env += `<polygon points="384,250 412,42 440,250" fill="${pal.arch}" opacity="0.75"/>`;
      break;
    }
    case 8: {
      // Clockwork Crypt towering background gears
      env += `<g opacity="0.34">`;
      env += gearPath(96, 118, 56, 46, 14, 14, 15, pal.arch, pal.ink, pal.metal);
      env += gearPath(384, 118, 56, 46, 14, 14, 32, pal.arch, pal.ink, pal.metal);
      env += gearPath(240, 126, 76, 65, 22, 18, 8, darken(pal.arch, 0.25), pal.ink, pal.rim);
      env += `</g>`;
      break;
    }
    case 9: {
      // Astral Rift nebula streaks and constellation web
      env += `<ellipse cx="240" cy="126" rx="165" ry="72" transform="rotate(-14 240 126)" fill="${pal.core}" opacity="0.1" filter="url(#${pfx}_glowSoft)"/>`;
      for (let i = 0; i < 24; i++) {
        const sx = range(rng, 45, 435);
        const sy = range(rng, 16, 225);
        const sr = range(rng, 0.7, 1.9);
        env += `<circle cx="${n(sx)}" cy="${n(sy)}" r="${n(sr)}" fill="${i % 3 === 0 ? pal.rim : "#ffffff"}" opacity="${n(range(rng, 0.35, 0.85))}"/>`;
      }
      break;
    }
    default: {
      // Act X: Ironhearth Sanctum colossal monolith pillars + eternal ring
      env += `<polygon points="56,250 66,34 86,20 96,250" fill="${pal.arch}" opacity="0.75"/>`;
      env += `<polygon points="384,250 394,20 414,34 424,250" fill="${pal.arch}" opacity="0.75"/>`;
      env += `<circle cx="240" cy="128" r="88" fill="none" stroke="${pal.metal}" stroke-width="3.5" opacity="0.26"/>`;
      break;
    }
  }

  // Aura layer: central radial glow + occult rune circle + floor shadow & fractures
  const tier = spec.wave >= 75 ? 3 : spec.wave >= 35 ? 2 : 1;
  const runeOp = isMilestone ? 0.56 : 0.28 + (spec.wave % 4) * 0.05;
  let aura = `<circle cx="240" cy="128" r="${isMilestone ? 124 : 102}" fill="url(#${pfx}_auraGrad)"/>`;
  if (isMilestone || spec.archetype === "lich" || spec.act >= 7 || spec.wave % 3 === 0) {
    aura += runeCircle(rng, 240, 128, isMilestone ? 96 : 82, pal.rim, runeOp, tier);
  }
  aura += `<ellipse cx="240" cy="236" rx="${isMilestone ? 136 : 112}" ry="14" fill="#010203" opacity="0.88"/>`;
  aura += jaggedCrack(rng, 154, 236, 210, 244, 4, 4, 1.4, pal.core, pal.rim);
  aura += jaggedCrack(rng, 326, 236, 270, 244, 4, 4, 1.4, pal.core, pal.rim);

  return { env, aura };
}

export function renderForegroundParticles(spec, pal, pfx, rng) {
  const kind = spec.particles || "embers";
  let out = "";
  const count = spec.wave % 10 === 0 ? 22 : 14;

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? range(rng, 42, 148) : range(rng, 332, 438);
    const px = i % 5 === 0 ? range(rng, 150, 330) : side;
    const py = range(rng, 22, 238);
    const sz = range(rng, 1.4, 3.8);
    const col = i % 3 === 0 ? pal.coreHot : i % 2 === 0 ? pal.rim : pal.core;

    if (kind === "frost_shards") {
      out += `<polygon points="${n(px)},${n(py - sz * 1.5)} ${n(px + sz)},${n(py)} ${n(px)},${n(py + sz * 1.5)} ${n(px - sz)},${n(py)}" fill="${col}" opacity="${n(range(rng, 0.4, 0.88))}"/>`;
    } else if (kind === "bubbles") {
      out += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(sz)}" fill="none" stroke="${col}" stroke-width="1.1" opacity="${n(range(rng, 0.35, 0.85))}"/>`;
    } else if (kind === "lightning" || kind === "emerald_plasma") {
      const ex = px + range(rng, -16, 16);
      const ey = py + range(rng, -16, 16);
      out += `<path d="M${n(px)},${n(py)} L${n((px + ex) / 2 + range(rng, -5, 5))},${n((py + ey) / 2 + range(rng, -5, 5))} L${n(ex)},${n(ey)}" fill="none" stroke="${col}" stroke-width="1.3" opacity="0.72"/>`;
    } else if (kind === "micro_gears" && i % 4 === 0) {
      out += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(sz * 1.2)}" fill="none" stroke="${pal.metal}" stroke-width="1.4" stroke-dasharray="2 1.5" opacity="0.65"/>`;
    } else if (kind === "stars") {
      out += `<path d="M${n(px)},${n(py - sz * 1.6)} L${n(px + sz * 0.4)},${n(py - sz * 0.4)} L${n(px + sz * 1.6)},${n(py)} L${n(px + sz * 0.4)},${n(py + sz * 0.4)} L${n(px)},${n(py + sz * 1.6)} L${n(px - sz * 0.4)},${n(py + sz * 0.4)} L${n(px - sz * 1.6)},${n(py)} L${n(px - sz * 0.4)},${n(py - sz * 0.4)} Z" fill="${col}" opacity="${n(range(rng, 0.45, 0.9))}"/>`;
    } else if (kind === "gold_dust") {
      out += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(sz * 0.95)}" ry="${n(sz * 0.65)}" fill="${col}" stroke="#030508" stroke-width="0.6" opacity="0.82"/>`;
    } else {
      out += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(sz * 0.72)}" fill="${col}" opacity="${n(range(rng, 0.38, 0.9))}"/>`;
    }
  }

  // Seamless left/right dark edge vignette so SVG blends cleanly into #04070b stage
  out += `<rect x="0" y="0" width="480" height="260" fill="url(#${pfx}_edgeVignette)" pointer-events="none"/>`;
  return out;
}
