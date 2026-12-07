import {
  chainPath,
  darken,
  drippingStrands,
  fangRow,
  jaggedCrack,
  n,
  rivetLine,
  runeCircle,
  scaleGrid,
  tatteredWing,
  tentaclePath,
} from "./primitives.mjs";

export function renderSignatureProp(prop, anchors, pal, pfx, rng) {
  const lx = anchors.leftHand.x;
  const ly = anchors.leftHand.y;
  const rx = anchors.rightHand.x;
  const ry = anchors.rightHand.y;
  const hx = anchors.headX;
  const hy = anchors.headY;

  switch (prop) {
    case "cinder_breath":
      return {
        back: "",
        front: `<path d="M${n(hx - 14)},${n(hy + 26)} Q${n(hx - 36)},${n(hy + 58)} ${n(hx - 54)},${n(hy + 44)} M${n(hx + 14)},${n(hy + 26)} Q${n(hx + 36)},${n(hy + 58)} ${n(hx + 54)},${n(hy + 44)}" fill="none" stroke="${pal.core}" stroke-width="3.2" opacity="0.72" filter="url(#${pfx}_glowSoft)"/>`,
      };
    case "anvil_hammer":
      return {
        back: "",
        front: `<g><rect x="${n(lx - 5)}" y="${n(ly - 58)}" width="10" height="72" fill="${pal.bodyLight}" stroke="${pal.ink}" stroke-width="1.8"/><rect x="${n(lx - 22)}" y="${n(ly - 72)}" width="44" height="22" rx="3" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/><line x1="${n(lx - 18)}" y1="${n(ly - 61)}" x2="${n(lx + 18)}" y2="${n(ly - 61)}" stroke="${pal.coreHot}" stroke-width="1.4"/></g>`,
      };
    case "ash_scepter":
      return {
        back: "",
        front: `<g><line x1="${n(rx)}" y1="${n(ry + 38)}" x2="${n(rx + 6)}" y2="${n(ry - 82)}" stroke="url(#${pfx}_metalGrad)" stroke-width="4.2"/><circle cx="${n(rx + 6)}" cy="${n(ry - 86)}" r="11" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="2" filter="url(#${pfx}_glowHot)"/><circle cx="${n(rx + 6)}" cy="${n(ry - 86)}" r="4.5" fill="${pal.coreHot}"/></g>`,
      };
    case "cellar_chains":
      return {
        back: chainPath(84, 34, lx, ly, 20, 6.5, pal.metal, pal.bone) + chainPath(396, 34, rx, ry, 20, 6.5, pal.metal, pal.bone),
        front: "",
      };
    case "chimney_soot":
      return {
        back: `<g opacity="0.65"><circle cx="${n(lx)}" cy="${n(ly - 42)}" r="16" fill="${pal.bodyDark}"/><circle cx="${n(rx)}" cy="${n(ry - 42)}" r="16" fill="${pal.bodyDark}"/><circle cx="${n(lx)}" cy="${n(ly - 42)}" r="7" fill="${pal.core}"/></g>`,
        front: "",
      };
    case "cask_hoops":
      return {
        back: "",
        front: `<g><path d="M168,128 Q240,144 312,128 M166,162 Q240,178 314,162" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="5.5"/><path d="M168,128 Q240,144 312,128 M166,162 Q240,178 314,162" fill="none" stroke="${pal.rim}" stroke-width="1.4" opacity="0.8"/>${rivetLine(176, 130, 304, 130, 7, 1.8, pal.bodyDark, pal.coreHot)}</g>`,
      };
    case "wine_chalice":
      return {
        back: "",
        front: `<g><path d="M${n(rx - 14)},${n(ry - 34)} H${n(rx + 14)} L${n(rx + 6)},${n(ry - 12)} L${n(rx)},${n(ry + 12)} M${n(rx - 10)},${n(ry + 12)} H${n(rx + 10)}" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="1.8"/><ellipse cx="${n(rx)}" cy="${n(ry - 34)}" rx="13" ry="4" fill="${pal.core}" filter="url(#${pfx}_glowHot)"/></g>`,
      };
    case "drain_grate":
      return {
        back: `<g opacity="0.85"><rect x="128" y="218" width="224" height="16" rx="3" fill="${pal.bodyDark}" stroke="${pal.metal}" stroke-width="2"/>${[-88, -56, -24, 8, 40, 72].map((ox) => `<rect x="${n(240 + ox)}" y="220" width="12" height="12" fill="#020305"/>`).join("")}</g>`,
        front: "",
      };
    case "brazier_claws":
      return {
        back: "",
        front: `<g>${[-1, 1].map((s) => `<path d="M${n(240 + s * 98)},124 L${n(240 + s * 116)},152 L${n(240 + s * 80)},152 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/><circle cx="${n(240 + s * 98)}" cy="134" r="9" fill="url(#${pfx}_coreGrad)" filter="url(#${pfx}_glowHot)"/>`).join("")}</g>`,
      };
    case "slag_fissure":
      return {
        back: jaggedCrack(rng, 102, 224, 196, 240, 5, 5, 2.2, pal.coreHot, pal.core) + jaggedCrack(rng, 378, 224, 284, 240, 5, 5, 2.2, pal.coreHot, pal.core),
        front: "",
      };
    case "bellows_pipes":
      return {
        back: `<g>${[-1, 1].map((s) => `<path d="M${n(240 + s * 54)},126 L${n(240 + s * 120)},94 V134 L${n(240 + s * 54)},156 Z" fill="${pal.bodyLight}" stroke="${pal.ink}" stroke-width="2"/>`).join("")}</g>`,
        front: "",
      };
    case "flaming_tome":
      return {
        back: "",
        front: `<g><path d="M${n(lx - 24)},${n(ly - 26)} L${n(lx)},${n(ly - 18)} L${n(lx + 24)},${n(ly - 26)} V${n(ly + 8)} L${n(lx)},${n(ly + 16)} L${n(lx - 24)},${n(ly + 8)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="2"/><path d="M${n(lx)},${n(ly - 18)} V${n(ly + 16)}" stroke="${pal.ink}" stroke-width="2"/><path d="M${n(lx)},${n(ly - 22)} Q${n(lx - 8)},${n(ly - 48)} ${n(lx)},${n(ly - 58)} Q${n(lx + 10)},${n(ly - 44)} ${n(lx)},${n(ly - 22)} Z" fill="${pal.core}" filter="url(#${pfx}_glowHot)"/></g>`,
      };
    case "molten_ladle":
      return {
        back: "",
        front: `<g><path d="M${n(rx - 18)},${n(ry - 12)} A18,16 0 0 0 ${n(rx + 18)},${n(ry - 12)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/><ellipse cx="${n(rx)}" cy="${n(ry - 12)}" rx="15" ry="4.5" fill="${pal.coreHot}" filter="url(#${pfx}_glowHot)"/><line x1="${n(rx + 16)}" y1="${n(ry - 12)}" x2="${n(rx + 42)}" y2="${n(ry - 56)}" stroke="${pal.metal}" stroke-width="4"/></g>`,
      };
    case "ember_eggs":
      return {
        back: `<g>${[-92, -68, 68, 92].map((ox, i) => `<ellipse cx="${n(240 + ox)}" cy="${n(222 + (i % 2) * 6)}" rx="10" ry="13" fill="${pal.bodyDark}" stroke="${pal.core}" stroke-width="1.5"/>`).join("")}</g>`,
        front: "",
      };
    case "sulfur_vents":
      return {
        back: `<g>${[-104, 104].map((ox) => `<polygon points="${n(240 + ox - 16)},236 ${n(240 + ox)},186 ${n(240 + ox + 16)},236" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2"/><circle cx="${n(240 + ox)}" cy="182" r="8" fill="${pal.core}" opacity="0.82" filter="url(#${pfx}_glowSoft)"/>`).join("")}</g>`,
        front: "",
      };
    case "smith_ghost_tongs":
      return {
        back: "",
        front: `<g><path d="M${n(lx - 14)},${n(ly - 48)} L${n(lx + 10)},${n(ly + 14)} M${n(lx + 14)},${n(ly - 48)} L${n(lx - 10)},${n(ly + 14)}" stroke="url(#${pfx}_metalGrad)" stroke-width="3.6" stroke-linecap="round"/></g>`,
      };
    case "briar_thorns":
      return {
        back: `<g><path d="M84,218 Q138,166 194,186 M396,218 Q342,166 286,186" fill="none" stroke="${pal.rim}" stroke-width="3.2" stroke-linecap="round"/>${[-1, 1].map((s) => `<polygon points="${n(240 + s * 102)},184 ${n(240 + s * 116)},168 ${n(240 + s * 110)},190" fill="${pal.bone}" stroke="${pal.ink}" stroke-width="1"/>`).join("")}</g>`,
        front: "",
      };
    case "moss_pillars":
      return {
        back: `<g><rect x="86" y="148" width="22" height="88" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2"/><rect x="372" y="148" width="22" height="88" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2"/><path d="M84,152 Q97,140 110,152 M370,152 Q383,140 396,152" stroke="${pal.rim}" stroke-width="4" stroke-linecap="round"/></g>`,
        front: "",
      };
    case "mushroom_caps":
      return {
        back: `<g>${[[-118, 176, 22], [118, 176, 22], [-144, 206, 15], [144, 206, 15]].map(([ox, oy, r]) => `<path d="M${n(240 + ox - r)},${n(oy)} Q${n(240 + ox)},${n(oy - r * 1.1)} ${n(240 + ox + r)},${n(oy)} Z" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="1.8"/><rect x="${n(240 + ox - 4)}" y="${n(oy)}" width="8" height="28" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`).join("")}</g>`,
        front: "",
      };
    case "stone_arches":
      return {
        back: `<path d="M88,236 V112 Q96,72 132,72 M392,236 V112 Q384,72 348,72" fill="none" stroke="${pal.bodyLight}" stroke-width="12" stroke-linecap="round" opacity="0.65"/>`,
        front: "",
      };
    case "venom_fangs":
      return {
        back: "",
        front: `<g>${[-1, 1].map((s) => `<circle cx="${n(240 + s * 106)}" cy="176" r="9.5" fill="url(#${pfx}_coreGrad)" opacity="0.88" filter="url(#${pfx}_glowHot)"/>`).join("")}</g>`,
      };
    case "dolmen_runes":
      return {
        back: `<g>${[-126, 126].map((ox) => `<polygon points="${n(240 + ox - 14)},236 ${n(240 + ox - 10)},112 ${n(240 + ox + 10)},112 ${n(240 + ox + 14)},236" fill="${pal.bodyDark}" stroke="${pal.rim}" stroke-width="1.8"/><circle cx="${n(240 + ox)}" cy="144" r="5" fill="${pal.coreHot}"/>`).join("")}</g>`,
        front: "",
      };
    case "wither_scrolls":
      return {
        back: "",
        front: `<g>${[-1, 1].map((s) => `<path d="M${n(240 + s * 104)},138 Q${n(240 + s * 140)},156 ${n(240 + s * 128)},200" fill="none" stroke="url(#${pfx}_boneGrad)" stroke-width="5.5" stroke-linecap="round"/>`).join("")}</g>`,
      };
    case "hydra_heads_7": {
      let back = `<g>`;
      for (const [ox, oy] of [[-144, 114], [144, 114], [-96, 46], [96, 46]]) {
        const s = Math.sign(ox);
        back += `<path d="M${n(240 + s * 42)},148 Q${n(240 + ox * 0.72)},${n(oy + 38)} ${n(240 + ox)},${n(oy + 8)}" fill="none" stroke="${pal.ink}" stroke-width="14" stroke-linecap="round"/>`;
        back += `<path d="M${n(240 + s * 42)},148 Q${n(240 + ox * 0.72)},${n(oy + 38)} ${n(240 + ox)},${n(oy + 8)}" fill="none" stroke="${pal.bodyMid}" stroke-width="9.5" stroke-linecap="round"/>`;
        const sx = 240 + ox;
        back += `<path d="M${n(sx - 16)},${n(oy)} L${n(sx)},${n(oy - 16)} L${n(sx + 16)},${n(oy)} L${n(sx + 10)},${n(oy + 14)} L${n(sx - 10)},${n(oy + 14)} Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="1.8"/>`;
        back += `<circle cx="${n(sx - 5)}" cy="${n(oy - 2)}" r="2.4" fill="${pal.eye}"/><circle cx="${n(sx + 5)}" cy="${n(oy - 2)}" r="2.4" fill="${pal.eye}"/>`;
      }
      back += `</g>`;
      return { back, front: "" };
    }
    case "razor_leaves":
      return {
        back: `<g>${[-1, 1].map((s) => `<path d="M${n(240 + s * 100)},96 Q${n(240 + s * 158)},74 ${n(240 + s * 148)},132 Q${n(240 + s * 112)},124 ${n(240 + s * 100)},96 Z" fill="${pal.rim}" stroke="${pal.ink}" stroke-width="1.6"/>`).join("")}</g>`,
        front: "",
      };
    case "salt_crystals":
      return {
        back: `<g>${[-120, -88, 88, 120].map((ox) => `<polygon points="${n(240 + ox - 8)},236 ${n(240 + ox)},182 ${n(240 + ox + 8)},236" fill="url(#${pfx}_coreGrad)" stroke="${pal.ink}" stroke-width="1.4" opacity="0.85"/>`).join("")}</g>`,
        front: "",
      };
    case "barnacle_crust":
      return {
        back: "",
        front: `<g>${[-46, -20, 22, 48].map((ox, i) => `<polygon points="${n(240 + ox - 7)},${n(180 + i * 2)} ${n(240 + ox)},${n(168 + i * 2)} ${n(240 + ox + 7)},${n(180 + i * 2)}" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`).join("")}</g>`,
      };
    case "sunken_bells":
      return {
        back: `<g>${[-124, 124].map((ox) => `<path d="M${n(240 + ox - 16)},172 Q${n(240 + ox - 14)},134 ${n(240 + ox)},130 Q${n(240 + ox + 14)},134 ${n(240 + ox + 16)},172 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/><circle cx="${n(240 + ox)}" cy="174" r="4" fill="${pal.coreHot}"/>`).join("")}</g>`,
        front: "",
      };
    case "angler_lure":
      return {
        back: "",
        front: `<g><path d="M${n(hx)},${n(hy - 26)} C${n(hx + 28)},${n(hy - 62)} ${n(hx + 76)},${n(hy - 32)} ${n(hx + 66)},${n(hy + 12)}" fill="none" stroke="${pal.bodyLight}" stroke-width="3" stroke-linecap="round"/><circle cx="${n(hx + 66)}" cy="${n(hy + 16)}" r="9" fill="${pal.coreHot}" stroke="${pal.rim}" stroke-width="2" filter="url(#${pfx}_glowHot)"/></g>`,
      };
    case "tempest_arcs":
      return {
        back: "",
        front: `<path d="M98,64 L132,96 L114,108 L156,142 M382,64 L348,96 L366,108 L324,142" fill="none" stroke="${pal.coreHot}" stroke-width="2.4" filter="url(#${pfx}_glowHot)"/>`,
      };
    case "sluice_gate":
      return {
        back: `<g><rect x="74" y="88" width="16" height="148" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/><rect x="390" y="88" width="16" height="148" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/></g>`,
        front: "",
      };
    case "whirlpool_spiral":
      return {
        back: `<g opacity="0.68"><ellipse cx="240" cy="232" rx="124" ry="16" fill="none" stroke="${pal.rim}" stroke-width="2" stroke-dasharray="18 8"/><ellipse cx="240" cy="232" rx="78" ry="10" fill="none" stroke="${pal.coreHot}" stroke-width="1.6"/></g>`,
        front: "",
      };
    case "tax_scales":
      return {
        back: "",
        front: `<g><line x1="${n(lx - 24)}" y1="${n(ly - 22)}" x2="${n(lx + 24)}" y2="${n(ly - 22)}" stroke="url(#${pfx}_metalGrad)" stroke-width="3"/><path d="M${n(lx - 24)},${n(ly - 22)} L${n(lx - 34)},${n(ly + 4)} H${n(lx - 14)} Z M${n(lx + 24)},${n(ly - 22)} L${n(lx + 14)},${n(ly + 4)} H${n(lx + 34)} Z" fill="none" stroke="${pal.metal}" stroke-width="1.6"/><path d="M${n(lx - 36)},${n(ly + 4)} Q${n(lx - 24)},${n(ly + 14)} ${n(lx - 12)},${n(ly + 4)} M${n(lx + 12)},${n(ly + 4)} Q${n(lx + 24)},${n(ly + 14)} ${n(lx + 36)},${n(ly + 4)}" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="1.4"/></g>`,
      };
    case "coin_hoard":
      return {
        back: `<g>${[-98, -74, -52, 52, 74, 98].map((ox, i) => `<ellipse cx="${n(240 + ox)}" cy="${n(228 + (i % 2) * 5)}" rx="12" ry="6" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="1.2"/>`).join("")}</g>`,
        front: "",
      };
    case "midas_hands":
      return {
        back: "",
        front: `<g>${[-1, 1].map((s) => `<path d="M${n(240 + s * 102)},148 L${n(240 + s * 120)},124 L${n(240 + s * 128)},144 L${n(240 + s * 112)},166 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="1.8"/>`).join("")}</g>`,
      };
    case "signet_rings":
      return {
        back: "",
        front: `<g>${[-118, 118].map((ox) => `<circle cx="${n(240 + ox)}" cy="144" r="14" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="4"/><polygon points="${n(240 + ox)},126 ${n(240 + ox + 5)},132 ${n(240 + ox)},138 ${n(240 + ox - 5)},132" fill="${pal.core}" stroke="${pal.ink}" stroke-width="1"/>`).join("")}</g>`,
      };
    case "chandelier_arms":
      return {
        back: `<g>${[-132, 132].map((ox) => `<path d="M240,148 Q${n(240 + ox * 0.7)},142 ${n(240 + ox)},104" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="3.2"/><circle cx="${n(240 + ox)}" cy="98" r="7" fill="${pal.coreHot}" filter="url(#${pfx}_glowHot)"/>`).join("")}</g>`,
        front: "",
      };
    case "vault_seal":
      return { back: runeCircle(rng, 240, 146, 68, pal.metal, 0.72, 2), front: "" };
    case "kraken_arms":
      return {
        back:
          tentaclePath(164, 176, 108, 136, 90, 90, 58, 46, 14, 3, pal.bodyMid, pal.ink, pal.coreHot, false) +
          tentaclePath(316, 176, 372, 136, 390, 90, 422, 46, 14, 3, pal.bodyMid, pal.ink, pal.coreHot, false),
        front: "",
      };
    case "aurora_ribbons":
      return {
        back: `<path d="M46,66 Q162,18 240,56 Q318,94 434,44" fill="none" stroke="${pal.rim}" stroke-width="7" opacity="0.38" filter="url(#${pfx}_glowSoft)"/><path d="M58,86 Q172,42 240,76 Q308,110 422,64" fill="none" stroke="${pal.coreHot}" stroke-width="2.6" opacity="0.52"/>`,
        front: "",
      };
    case "icicle_throne":
      return {
        back: `<g>${[-140, -112, 112, 140].map((ox, i) => `<polygon points="${n(240 + ox - 10)},236 ${n(240 + ox)},${n(82 + (i % 2) * 32)} ${n(240 + ox + 10)},236" fill="${pal.bodyLight}" stroke="${pal.ink}" stroke-width="1.8" opacity="0.88"/>`).join("")}</g>`,
        front: "",
      };
    case "mirror_shards":
      return {
        back: `<g>${[[-124, 92], [124, 92], [-108, 174], [108, 174]].map(([ox, oy]) => `<polygon points="${n(240 + ox)},${n(oy - 18)} ${n(240 + ox + 12)},${n(oy)} ${n(240 + ox)},${n(oy + 18)} ${n(240 + ox - 12)},${n(oy)}" fill="url(#${pfx}_boneGrad)" stroke="${pal.rim}" stroke-width="1.5" opacity="0.82"/>`).join("")}</g>`,
        front: "",
      };
    case "bone_scrolls":
      return {
        back: "",
        front: `<g><rect x="${n(lx - 12)}" y="${n(ly - 28)}" width="24" height="44" rx="4" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.8"/><line x1="${n(lx - 7)}" y1="${n(ly - 16)}" x2="${n(lx + 7)}" y2="${n(ly - 16)}" stroke="${pal.core}" stroke-width="1.5"/><line x1="${n(lx - 7)}" y1="${n(ly - 6)}" x2="${n(lx + 7)}" y2="${n(ly - 6)}" stroke="${pal.ink}" stroke-width="1.5"/></g>`,
      };
    case "tombstone_slab":
      return {
        back: `<g><path d="M96,236 V132 Q114,104 132,132 V236 Z M348,236 V132 Q366,104 384,132 V236 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2"/><path d="M114,142 V176 M104,154 H124 M366,142 V176 M356,154 H376" stroke="${pal.rim}" stroke-width="1.8" opacity="0.7"/></g>`,
        front: "",
      };
    case "sinking_moons":
      return {
        back: `<g>${[-128, 128].map((ox) => `<circle cx="${n(240 + ox)}" cy="82" r="14" fill="#020305" stroke="${pal.rim}" stroke-width="1.8"/><circle cx="${n(240 + ox + 5)}" cy="80" r="11" fill="${pal.bgTop}"/>`).join("")}</g>`,
        front: "",
      };
    case "axe_pendulum":
      return {
        back: `<g><line x1="240" y1="22" x2="344" y2="176" stroke="url(#${pfx}_metalGrad)" stroke-width="3"/><path d="M320,162 Q346,196 368,174 L344,152 Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="2"/></g>`,
        front: "",
      };
    case "wound_key":
      return {
        back: `<g><circle cx="240" cy="34" r="14" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="4"/><line x1="240" y1="48" x2="240" y2="74" stroke="${pal.metal}" stroke-width="4"/></g>`,
        front: "",
      };
    case "mainspring_coil":
      return {
        back: `<g opacity="0.82">${[46, 62, 78].map((r) => `<circle cx="240" cy="146" r="${r}" fill="none" stroke="${pal.metal}" stroke-width="2.2" stroke-dasharray="16 6"/>`).join("")}</g>`,
        front: "",
      };
    case "clock_dials":
      return {
        back: `<g>${[-126, 126].map((ox) => `<circle cx="${n(240 + ox)}" cy="116" r="22" fill="${pal.bodyDark}" stroke="url(#${pfx}_metalGrad)" stroke-width="2.4"/><line x1="${n(240 + ox)}" y1="116" x2="${n(240 + ox)}" y2="100" stroke="${pal.coreHot}" stroke-width="2"/><line x1="${n(240 + ox)}" y1="116" x2="${n(240 + ox + 12)}" y2="122" stroke="${pal.rim}" stroke-width="1.6"/>`).join("")}</g>`,
        front: "",
      };
    case "reverse_hourglass":
      return {
        back: "",
        front: `<g><path d="M${n(rx - 14)},${n(ry - 26)} H${n(rx + 14)} L${n(rx + 3)},${n(ry)} L${n(rx + 14)},${n(ry + 26)} H${n(rx - 14)} L${n(rx - 3)},${n(ry)} Z" fill="#020305" stroke="url(#${pfx}_metalGrad)" stroke-width="2.2"/><polygon points="${n(rx - 9)},${n(ry - 22)} ${n(rx + 9)},${n(ry - 22)} ${n(rx)},${n(ry - 4)}" fill="${pal.coreHot}" filter="url(#${pfx}_glowHot)"/></g>`,
      };
    case "astrolabe_rings":
      return {
        back: `<g opacity="0.85"><ellipse cx="240" cy="134" rx="126" ry="38" transform="rotate(-14 240 134)" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="2.4"/><ellipse cx="240" cy="134" rx="126" ry="38" transform="rotate(14 240 134)" fill="none" stroke="${pal.rim}" stroke-width="1.6"/></g>`,
        front: "",
      };
    case "comet_tail":
      return {
        back: `<path d="M90,76 Q164,126 240,142 Q316,126 390,76" fill="none" stroke="${pal.core}" stroke-width="6" opacity="0.52" filter="url(#${pfx}_glowSoft)"/>`,
        front: "",
      };
    case "meteor_craters":
      return {
        back: `<g>${[[-112, 184, 16], [112, 184, 16]].map(([ox, oy, r]) => `<circle cx="${n(240 + ox)}" cy="${n(oy)}" r="${n(r)}" fill="${pal.bodyDark}" stroke="${pal.core}" stroke-width="1.8"/>`).join("")}</g>`,
        front: "",
      };
    case "quasar_jets":
      return {
        back: `<g opacity="0.72" filter="url(#${pfx}_glowSoft)"><polygon points="240,142 94,16 126,16" fill="${pal.core}"/><polygon points="240,142 386,16 354,16" fill="${pal.core}"/><polygon points="240,142 132,250 158,250" fill="${pal.rim}"/><polygon points="240,142 348,250 322,250" fill="${pal.rim}"/></g>`,
        front: "",
      };
    case "gravity_rings":
      return {
        back: `<g opacity="0.72"><circle cx="240" cy="144" r="82" fill="none" stroke="${pal.rim}" stroke-width="2" stroke-dasharray="10 6"/><circle cx="240" cy="144" r="102" fill="none" stroke="${pal.core}" stroke-width="1.4" stroke-dasharray="4 8"/></g>`,
        front: "",
      };
    case "constellation_web":
      return {
        back: `<g stroke="${pal.rim}" stroke-width="1" opacity="0.75"><line x1="88" y1="68" x2="146" y2="112"/><line x1="146" y1="112" x2="108" y2="184"/><line x1="392" y1="68" x2="334" y2="112"/><line x1="334" y1="112" x2="372" y2="184"/>${[[88, 68], [146, 112], [108, 184], [392, 68], [334, 112], [372, 184]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${pal.coreHot}"/>`).join("")}</g>`,
        front: "",
      };
    case "black_hole_lens":
      return {
        back: `<ellipse cx="240" cy="146" rx="54" ry="13" transform="rotate(-16 240 146)" fill="none" stroke="${pal.rim}" stroke-width="2.4"/>`,
        front: `<circle cx="240" cy="146" r="21" fill="#010203" stroke="${pal.coreHot}" stroke-width="2.4" filter="url(#${pfx}_glowHot)"/>`,
      };
    case "supernova_burst":
      return {
        back: `<g filter="url(#${pfx}_glowSoft)">${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return `<line x1="${n(240 + Math.cos(a) * 44)}" y1="${n(136 + Math.sin(a) * 44)}" x2="${n(240 + Math.cos(a) * 112)}" y2="${n(136 + Math.sin(a) * 98)}" stroke="${i % 2 === 0 ? pal.coreHot : pal.rim}" stroke-width="2.2"/>`;
        }).join("")}</g>`,
        front: "",
      };
    case "inquisitor_halberds":
      return {
        back: `<g>${[-1, 1].map((s) => `<line x1="${n(240 + s * 112)}" y1="228" x2="${n(240 + s * 112)}" y2="30" stroke="url(#${pfx}_metalGrad)" stroke-width="3.6"/><path d="M${n(240 + s * 112)},40 L${n(240 + s * 140)},60 L${n(240 + s * 112)},86 Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.8"/>`).join("")}</g>`,
        front: "",
      };
    case "world_anvil":
      return {
        back: "",
        front: `<g><path d="M196,214 H284 L268,230 L274,242 H206 L212,230 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/><path d="M220,214 L240,240 L260,214" fill="none" stroke="${pal.coreHot}" stroke-width="2"/></g>`,
      };
    case "iron_ledger":
      return {
        back: "",
        front: `<g><rect x="${n(lx - 22)}" y="${n(ly - 26)}" width="44" height="52" rx="4" fill="${pal.bodyDark}" stroke="url(#${pfx}_metalGrad)" stroke-width="2.2"/><path d="M${n(lx - 12)},${n(ly - 12)} H${n(lx + 12)} M${n(lx - 12)},${n(ly)} H${n(lx + 12)} M${n(lx - 12)},${n(ly + 12)} H${n(lx + 12)}" stroke="${pal.coreHot}" stroke-width="1.8"/></g>`,
      };
    case "jormung_ring":
      return {
        back: `<circle cx="240" cy="136" r="102" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="4" stroke-dasharray="22 8" opacity="0.72"/>`,
        front: "",
      };
    default:
      return { back: "", front: "" };
  }
}

export function renderMilestoneOverlay(wave, pal, pfx, rng) {
  if (wave === 100) {
    return { back: "", front: "" };
  }
  if (wave % 10 === 0) {
    const act = wave / 10;
    let back = `<g>`;
    if (act === 1 || act === 2) {
      back += `<circle cx="240" cy="126" r="108" fill="none" stroke="${pal.metal}" stroke-width="2.4" stroke-dasharray="18 6" opacity="0.58"/>`;
      back += jaggedCrack(rng, 98, 44, 152, 92, 4, 5, 1.8, pal.coreHot, pal.core);
      back += jaggedCrack(rng, 382, 44, 328, 92, 4, 5, 1.8, pal.coreHot, pal.core);
    } else if (act === 3 || act === 4) {
      back += `<ellipse cx="240" cy="128" rx="126" ry="88" fill="none" stroke="${pal.rim}" stroke-width="1.8" stroke-dasharray="10 8" opacity="0.52"/>`;
      back += `<polygon points="240,14 246,24 240,34 234,24" fill="${pal.coreHot}" stroke="${pal.ink}" stroke-width="1.2"/>`;
    } else if (act === 5 || act === 6) {
      back += `<polygon points="240,12 350,128 240,244 130,128" fill="none" stroke="${pal.metal}" stroke-width="1.8" opacity="0.48"/>`;
    } else {
      back += runeCircle(rng, 240, 126, 112, pal.rim, 0.62, 3);
    }
    back += `</g>`;
    return { back, front: "" };
  }
  return { back: "", front: "" };
}

function renderSculptedFlankDragonHead(sx, sy, s, pal, pfx, rng) {
  // s = -1 (left) or +1 (right)
  let out = `<g>`;
  // Swept double dragon horns
  out += `<path d="M${n(sx - s * 6)},${n(sy - 14)} C${n(sx - s * 22)},${n(sy - 40)} ${n(sx - s * 42)},${n(sy - 32)} ${n(sx - s * 48)},${n(sy - 48)} C${n(sx - s * 32)},${n(sy - 26)} ${n(sx - s * 16)},${n(sy - 26)} ${n(sx)},${n(sy - 16)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.6"/>`;
  out += `<path d="M${n(sx + s * 6)},${n(sy - 12)} L${n(sx + s * 24)},${n(sy - 32)} L${n(sx + s * 12)},${n(sy - 10)} Z" fill="${pal.metal}" stroke="${pal.ink}" stroke-width="1.5"/>`;
  // Sculpted angular dragon skull facing inward toward center/viewer
  out += `<path d="M${n(sx - 24)},${n(sy - 4)} L${n(sx - 10)},${n(sy - 20)} L${n(sx + 10)},${n(sy - 20)} L${n(sx + 24)},${n(sy - 4)} L${n(sx + 16)},${n(sy + 20)} L${n(sx)},${n(sy + 28)} L${n(sx - 16)},${n(sy + 20)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.2"/>`;
  // Recessed angry brow socket + glowing slit eyes
  out += `<path d="M${n(sx - 15)},${n(sy - 7)} L${n(sx - 3)},${n(sy - 1)} L${n(sx - 14)},${n(sy + 3)} Z M${n(sx + 15)},${n(sy - 7)} L${n(sx + 3)},${n(sy - 1)} L${n(sx + 14)},${n(sy + 3)} Z" fill="#020305"/>`;
  out += `<path d="M${n(sx - 13)},${n(sy - 5)} L${n(sx - 4)},${n(sy - 1)} L${n(sx - 11)},${n(sy + 2)} Z M${n(sx + 13)},${n(sy - 5)} L${n(sx + 4)},${n(sy - 1)} L${n(sx + 11)},${n(sy + 2)} Z" fill="${pal.eye}" filter="url(#${pfx}_glowHot)"/>`;
  // Open gaping plasma throat + curved fangs
  out += `<path d="M${n(sx - 14)},${n(sy + 6)} Q${n(sx)},${n(sy + 2)} ${n(sx + 14)},${n(sy + 6)} L${n(sx)},${n(sy + 24)} Z" fill="#020305" stroke="${pal.ink}" stroke-width="1.4"/>`;
  out += `<ellipse cx="${n(sx)}" cy="${n(sy + 12)}" rx="7" ry="4" fill="url(#${pfx}_coreGrad)"/>`;
  out += fangRow(rng, sx - 12, sy + 6, sx + 12, sy + 6, 1, 5, 4, 7, 1, pal.bone, pal.ink);
  out += `</g>`;
  return out;
}

export function renderWave100Prime(pal, pfx, rng) {
  // Monumental Wave 100: Ironhearth Prime, Eternal Wyrm
  let back = `<g>`;
  // Triple concentric gilded astrolabe + emerald arcane rune halos behind
  back += runeCircle(rng, 240, 128, 118, pal.metal, 0.78, 3);
  back += runeCircle(rng, 240, 128, 96, pal.rim, 0.88, 3);
  back += `<ellipse cx="240" cy="128" rx="138" ry="46" transform="rotate(-15 240 128)" fill="none" stroke="url(#${pfx}_metalGrad)" stroke-width="2.5" opacity="0.8"/>`;
  back += `<ellipse cx="240" cy="128" rx="138" ry="46" transform="rotate(15 240 128)" fill="none" stroke="${pal.rim}" stroke-width="1.8" opacity="0.72"/>`;

  // 6 massive layered obsidian-emerald-gold serrated sovereign wing blades sweeping edge-to-edge
  back += tatteredWing(-1, 210, 116, 188, 96, 5, 1001, pal.bodyDark, pal.metal, pal.rim, pal.core, "mech");
  back += tatteredWing(1, 270, 116, 188, 96, 5, 1002, pal.bodyDark, pal.metal, pal.rim, pal.core, "mech");
  back += tatteredWing(-1, 214, 146, 152, 24, 4, 1003, darken(pal.bodyDark, 0.2), pal.bodyMid, pal.metal, pal.rim, "bat");
  back += tatteredWing(1, 266, 146, 152, 24, 4, 1004, darken(pal.bodyDark, 0.2), pal.bodyMid, pal.metal, pal.rim, "bat");
  back += `</g>`;

  // Coiling eternal dragon body + heavy dorsal golden spines + twin flanking roaring dragon necks/heads
  let limbs = `<g>`;
  for (const s of [-1, 1]) {
    limbs += `<path d="M${n(240 + s * 40)},152 Q${n(240 + s * 104)},126 ${n(240 + s * 126)},74" fill="none" stroke="${pal.ink}" stroke-width="22" stroke-linecap="round"/>`;
    limbs += `<path d="M${n(240 + s * 40)},152 Q${n(240 + s * 104)},126 ${n(240 + s * 126)},74" fill="none" stroke="${pal.bodyMid}" stroke-width="15" stroke-linecap="round"/>`;
    limbs += `<path d="M${n(240 + s * 40)},152 Q${n(240 + s * 104)},126 ${n(240 + s * 126)},74" fill="none" stroke="${pal.rim}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.8"/>`;
    limbs += renderSculptedFlankDragonHead(240 + s * 128, 70, s, pal, pfx, rng);
  }
  limbs += `</g>`;

  let body = `<g>`;
  // Heavy coiling eternal dragon tail & base coils
  body += `<path d="M98,208 C78,158 134,132 184,154 C244,180 326,132 372,174 C396,198 370,234 306,228 C246,222 182,238 118,226 Z" fill="${pal.bodyDark}" stroke="${pal.ink}" stroke-width="2.8"/>`;
  // Armored sovereign chest cavern
  body += `<path d="M188,108 L216,86 H264 L292,108 L276,204 Q240,224 204,204 Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.8"/>`;
  body += scaleGrid(240, 152, 5, 4, 15, 11, pal.bodyMid, pal.ink, pal.rim);
  // Glowing split chest cavity
  body += jaggedCrack(rng, 202, 116, 224, 186, 4, 4, 1.8, pal.coreHot, pal.core);
  body += jaggedCrack(rng, 278, 116, 256, 186, 4, 4, 1.8, pal.coreHot, pal.core);
  body += `</g>`;

  // Blazing Shattered Ironhearth World-Anvil Heart
  const coreXml = `<g><circle cx="240" cy="148" r="24" fill="url(#${pfx}_coreGrad)" opacity="0.45" filter="url(#${pfx}_glowSoft)"/><path d="M214,136 H266 L252,152 L258,168 H222 L228,152 Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2.2"/><path d="M240,136 L236,150 L244,158 L240,168" fill="none" stroke="${pal.coreHot}" stroke-width="2.5" filter="url(#${pfx}_glowHot)"/></g>`;

  // Central Apex Sovereign Wyrm Skull + 9-star crown + triple-mandible plasma maw + 4 slit eyes + astral third eye
  const hx = 240;
  const hy = 78;
  let headXml = `<g>`;
  // 9-star gilded sovereign crown
  for (let i = -4; i <= 4; i++) {
    const ang = -Math.PI / 2 + i * 0.34;
    const r1 = 22;
    const r2 = i === 0 ? 58 : Math.abs(i) % 2 === 0 ? 48 : 38;
    headXml += `<polygon points="${n(hx + Math.cos(ang - 0.08) * r1)},${n(hy - 10 + Math.sin(ang - 0.08) * r1)} ${n(hx + Math.cos(ang) * r2)},${n(hy - 10 + Math.sin(ang) * r2)} ${n(hx + Math.cos(ang + 0.08) * r1)},${n(hy - 10 + Math.sin(ang + 0.08) * r1)}" fill="${i % 2 === 0 ? `url(#${pfx}_metalGrad)` : pal.rim}" stroke="${pal.ink}" stroke-width="1.4"/>`;
  }
  // Swept prime dragon horns
  for (const s of [-1, 1]) {
    headXml += `<path d="M${n(hx + s * 14)},${n(hy - 12)} C${n(hx + s * 36)},${n(hy - 42)} ${n(hx + s * 68)},${n(hy - 32)} ${n(hx + s * 64)},${n(hy - 56)} C${n(hx + s * 50)},${n(hy - 36)} ${n(hx + s * 28)},${n(hy - 40)} ${n(hx + s * 10)},${n(hy - 20)} Z" fill="url(#${pfx}_metalGrad)" stroke="${pal.ink}" stroke-width="2"/>`;
  }
  // Sculpted apex dragon skull
  headXml += `<path d="M${n(hx - 42)},${n(hy - 6)} L${n(hx - 20)},${n(hy - 30)} L${n(hx)},${n(hy - 22)} L${n(hx + 20)},${n(hy - 30)} L${n(hx + 42)},${n(hy - 6)} L${n(hx + 30)},${n(hy + 22)} L${n(hx)},${n(hy + 32)} L${n(hx - 30)},${n(hy + 22)} Z" fill="url(#${pfx}_bodyGrad)" stroke="${pal.ink}" stroke-width="2.6"/>`;
  headXml += `<path d="M${n(hx - 24)},${n(hy - 18)} L${n(hx)},${n(hy - 26)} L${n(hx + 24)},${n(hy - 18)} L${n(hx + 18)},${n(hy - 4)} H${n(hx - 18)} Z" fill="url(#${pfx}_boneGrad)" stroke="${pal.ink}" stroke-width="1.7"/>`;
  // Triple-jaw apex plasma maw + drips
  headXml += `<path d="M${n(hx - 28)},${n(hy + 5)} L${n(hx)},${n(hy + 31)} L${n(hx + 28)},${n(hy + 5)} Z" fill="#020305" stroke="${pal.ink}" stroke-width="2"/>`;
  headXml += `<ellipse cx="${n(hx)}" cy="${n(hy + 15)}" rx="14" ry="8" fill="url(#${pfx}_coreGrad)" filter="url(#${pfx}_glowHot)"/>`;
  headXml += fangRow(rng, hx - 24, hy + 6, hx + 24, hy + 6, 2, 10, 5, 13, 1, pal.bone, pal.ink);
  for (const s of [-1, 1]) {
    headXml += `<path d="M${n(hx + s * 25)},${n(hy + 6)} L${n(hx + s * 36)},${n(hy + 22)} L${n(hx + s * 13)},${n(hy + 28)} Z" fill="${pal.bodyMid}" stroke="${pal.ink}" stroke-width="1.6"/>`;
  }
  headXml += drippingStrands(rng, [{ x: hx - 10, y: hy + 20 }, { x: hx, y: hy + 24 }, { x: hx + 10, y: hy + 20 }], 7, 16, pal.core, pal.coreHot);
  // 4 fierce slit eyes + astral third eye
  headXml += `<g filter="url(#${pfx}_glowHot)">`;
  for (const s of [-1, 1]) {
    headXml += `<path d="M${n(hx + s * 8)},${n(hy - 4)} L${n(hx + s * 24)},${n(hy - 11)} L${n(hx + s * 18)},${n(hy)} Z" fill="${pal.eye}"/>`;
    headXml += `<path d="M${n(hx + s * 16)},${n(hy - 14)} L${n(hx + s * 30)},${n(hy - 19)} L${n(hx + s * 24)},${n(hy - 10)} Z" fill="${pal.coreHot}"/>`;
  }
  headXml += `<path d="M${n(hx)},${n(hy - 22)} L${n(hx + 4.5)},${n(hy - 12)} L${n(hx)},${n(hy - 3)} L${n(hx - 4.5)},${n(hy - 12)} Z" fill="${pal.coreHot}"/>`;
  headXml += `<circle cx="${n(hx)}" cy="${n(hy - 12)}" r="1.6" fill="#030508"/>`;
  headXml += `</g></g>`;

  // Foreground emerald/gold lightning arcs
  const front = `<path d="M52,40 L106,80 L88,96 L146,134 M428,40 L374,80 L392,96 L334,134 M84,228 L138,202 L154,214 L196,192 M396,228 L342,202 L326,214 L284,192" fill="none" stroke="${pal.coreHot}" stroke-width="2.4" opacity="0.9" filter="url(#${pfx}_glowHot)"/>`;

  return { back, limbs, body, coreXml, headXml, front };
}
