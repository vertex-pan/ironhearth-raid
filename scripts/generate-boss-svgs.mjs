import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { BOSS_SPECS } from "./boss-svg/roster-specs.mjs";
import { darken, lighten, mulberry32, n, xmlEscape } from "./boss-svg/primitives.mjs";
import { renderBackdrop, renderForegroundParticles, resolveBossPalette } from "./boss-svg/backdrops.mjs";
import { renderBackProp, renderChassis } from "./boss-svg/parts-chassis.mjs";
import { renderHead } from "./boss-svg/parts-heads.mjs";
import { renderMilestoneOverlay, renderSignatureProp, renderWave100Prime } from "./boss-svg/signature-props.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const ROSTER_TS_PATH = path.join(REPO_ROOT, "web", "src", "lib", "bossRoster.ts");
const OUT_DIR = path.join(REPO_ROOT, "web", "public", "bosses");

function parseRawRoster(tsSource) {
  const match = tsSource.match(/const RAW_ROSTER[\s\S]*?=\s*\[([\s\S]*?)\];/);
  if (!match) {
    throw new Error("Could not locate RAW_ROSTER in bossRoster.ts");
  }
  const entryRe = /\["([^"]+)",\s*"([^"]+)",\s*"(drake|golem|lich|wyrm)"\]/g;
  const rows = [];
  let m;
  while ((m = entryRe.exec(match[1])) !== null) {
    rows.push({
      wave: rows.length + 1,
      act: Math.floor(rows.length / 10) + 1,
      name: m[1],
      subtitle: m[2],
      archetype: m[3],
    });
  }
  return rows;
}

function assertSpecsMatchRoster(tsRows, specs) {
  if (tsRows.length !== 100) {
    throw new Error(`Expected 100 rows in bossRoster.ts, got ${tsRows.length}`);
  }
  if (specs.length !== 100) {
    throw new Error(`Expected 100 entries in BOSS_SPECS, got ${specs.length}`);
  }
  const sigs = new Set();
  for (let i = 0; i < 100; i++) {
    const t = tsRows[i];
    const s = specs[i];
    if (
      s.wave !== t.wave ||
      s.act !== t.act ||
      s.name !== t.name ||
      s.subtitle !== t.subtitle ||
      s.archetype !== t.archetype
    ) {
      throw new Error(
        `Roster mismatch at wave ${t.wave}: expected (${t.name}, ${t.subtitle}, ${t.archetype}, act ${t.act}), got (${s.name}, ${s.subtitle}, ${s.archetype}, act ${s.act})`
      );
    }
    const sig = [
      s.chassis,
      s.head,
      s.eyes,
      s.maw,
      s.crown,
      s.core,
      s.backProp,
      s.signatureProp,
    ].join("|");
    if (sigs.has(sig)) {
      throw new Error(`Duplicate trait signature at wave ${s.wave} (${s.name}): ${sig}`);
    }
    sigs.add(sig);
  }
}

function validateSvgPaints(svg, wave) {
  const paintRe = /\b(fill|stroke|stop-color)="([^"]*)"/g;
  const urlRe = /^url\(#w\d{3}_[a-zA-Z0-9_-]+\)$/;
  const hexRe = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
  let m;
  while ((m = paintRe.exec(svg)) !== null) {
    const attr = m[1];
    const val = m[2];
    if (val === "none" || urlRe.test(val) || hexRe.test(val)) continue;
    throw new Error(`Invalid paint attribute ${attr}="${val}" in wave ${wave}`);
  }
}

function buildBossSvg(spec) {
  const pad = String(spec.wave).padStart(3, "0");
  const pfx = `w${pad}`;
  const rng = mulberry32(spec.wave * 7919 + spec.act * 104729 + spec.name.length * 31);
  const pal = resolveBossPalette(spec);

  const { env, aura } = renderBackdrop(spec, pal, pfx, rng);
  let backXml = "";
  let limbs = "";
  let body = "";
  let coreXml = "";
  let headXml = "";
  let frontXml = "";

  if (spec.wave === 100) {
    const prime = renderWave100Prime(pal, pfx, rng);
    backXml = prime.back;
    limbs = prime.limbs;
    body = prime.body;
    coreXml = prime.coreXml;
    headXml = prime.headXml;
    frontXml = prime.front;
  } else {
    const baseBack = renderBackProp(spec.backProp, pal, pfx, rng);
    const chassisOut = renderChassis(spec, pal, pfx, rng);
    limbs = chassisOut.limbs;
    body = chassisOut.body;
    coreXml = chassisOut.coreXml;
    headXml = renderHead(
      spec,
      pal,
      pfx,
      rng,
      chassisOut.anchors.headX,
      chassisOut.anchors.headY,
      Boolean(chassisOut.anchors.hideMaw)
    );
    const propOut = renderSignatureProp(spec.signatureProp, chassisOut.anchors, pal, pfx, rng);
    const msOut = renderMilestoneOverlay(spec.wave, pal, pfx, rng);
    backXml = `${msOut.back}${baseBack}${propOut.back}`;
    frontXml = `${propOut.front}${msOut.front}`;
  }

  const fxXml = renderForegroundParticles(spec, pal, pfx, rng);

  const sc = spec.scale || 1.0;
  const tilt = spec.tilt || 0;
  const tx = 240 * (1 - sc);
  const ty = 136 * (1 - sc);
  const transformAttr =
    sc !== 1 || tilt !== 0
      ? ` transform="translate(${n(tx)} ${n(ty)}) scale(${n(sc)}) rotate(${n(tilt)} 240 136)"`
      : "";

  const title = xmlEscape(`Wave ${spec.wave}: ${spec.name} — ${spec.subtitle}`);

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 260" width="480" height="260">`,
    `<title>${title}</title>`,
    `<defs>`,
    `<clipPath id="${pfx}_frame"><rect width="480" height="260"/></clipPath>`,
    `<linearGradient id="${pfx}_bgGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.bgTop}"/><stop offset="100%" stop-color="${pal.bgBot}"/></linearGradient>`,
    `<radialGradient id="${pfx}_auraGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${pal.core}" stop-opacity="0.38"/><stop offset="55%" stop-color="${pal.rim}" stop-opacity="0.14"/><stop offset="100%" stop-color="#04070b" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="${pfx}_underGlow" cx="50%" cy="72%" r="52%"><stop offset="0%" stop-color="${pal.core}" stop-opacity="0.32"/><stop offset="100%" stop-color="#04070b" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="${pfx}_bodyGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${pal.bodyLight}"/><stop offset="42%" stop-color="${pal.bodyMid}"/><stop offset="82%" stop-color="${pal.bodyDark}"/><stop offset="100%" stop-color="#040608"/></linearGradient>`,
    `<linearGradient id="${pfx}_boneGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${pal.bone}"/><stop offset="100%" stop-color="${darken(pal.bone, 0.45)}"/></linearGradient>`,
    `<linearGradient id="${pfx}_metalGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${lighten(pal.metal, 0.25)}"/><stop offset="50%" stop-color="${pal.metal}"/><stop offset="100%" stop-color="${darken(pal.metal, 0.55)}"/></linearGradient>`,
    `<radialGradient id="${pfx}_coreGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${pal.coreHot}"/><stop offset="55%" stop-color="${pal.core}"/><stop offset="100%" stop-color="${darken(pal.core, 0.6)}"/></radialGradient>`,
    `<linearGradient id="${pfx}_edgeVignette" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#04070b" stop-opacity="0.96"/><stop offset="10%" stop-color="#04070b" stop-opacity="0.35"/><stop offset="22%" stop-color="#04070b" stop-opacity="0"/><stop offset="78%" stop-color="#04070b" stop-opacity="0"/><stop offset="90%" stop-color="#04070b" stop-opacity="0.35"/><stop offset="100%" stop-color="#04070b" stop-opacity="0.96"/></linearGradient>`,
    `<filter id="${pfx}_glowSoft" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    `<filter id="${pfx}_glowHot" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
    `</defs>`,
    `<g clip-path="url(#${pfx}_frame)">`,
    `<g id="${pfx}_bg"><rect width="480" height="260" fill="url(#${pfx}_bgGrad)"/>${env}<rect width="480" height="260" fill="url(#${pfx}_underGlow)"/></g>`,
    `<g id="${pfx}_aura">${aura}</g>`,
    `<g id="${pfx}_entity"${transformAttr}>`,
    `<g id="${pfx}_back">${backXml}</g>`,
    `<g id="${pfx}_limbs">${limbs}</g>`,
    `<g id="${pfx}_body">${body}</g>`,
    `<g id="${pfx}_core">${coreXml}</g>`,
    `<g id="${pfx}_head">${headXml}</g>`,
    `<g id="${pfx}_props">${frontXml}</g>`,
    `</g>`,
    `<g id="${pfx}_fx">${fxXml}</g>`,
    `</g>`,
    `</svg>`,
  ].join("");

  if (/(NaN|Infinity|undefined|"null"|'null')/.test(svg)) {
    throw new Error(`Invalid literal found in generated SVG for wave ${spec.wave}`);
  }
  validateSvgPaints(svg, spec.wave);
  const idMatches = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const idSet = new Set(idMatches);
  if (idSet.size !== idMatches.length) {
    throw new Error(`Duplicate id attribute found in wave ${spec.wave}`);
  }
  return svg;
}

function main() {
  const rosterTs = fs.readFileSync(ROSTER_TS_PATH, "utf8");
  const tsRows = parseRawRoster(rosterTs);
  assertSpecsMatchRoster(tsRows, BOSS_SPECS);

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const hashes = new Set();
  const sizes = [];
  const elementCounts = [];

  for (const spec of BOSS_SPECS) {
    const svg = buildBossSvg(spec);
    const pad = String(spec.wave).padStart(3, "0");
    const outPath = path.join(OUT_DIR, `wave-${pad}.svg`);
    fs.writeFileSync(outPath, svg, "utf8");

    const hash = crypto.createHash("sha256").update(svg).digest("hex");
    if (hashes.has(hash)) {
      throw new Error(`Duplicate SVG content hash detected at wave ${spec.wave}`);
    }
    hashes.add(hash);
    sizes.push(Buffer.byteLength(svg, "utf8"));
    elementCounts.push((svg.match(/<(path|circle|ellipse|rect|polygon|line)\b/g) || []).length);
  }

  const totalBytes = sizes.reduce((a, b) => a + b, 0);
  const minSize = Math.min(...sizes);
  const maxSize = Math.max(...sizes);
  const avgSize = Math.round(totalBytes / sizes.length);
  const minEl = Math.min(...elementCounts);
  const maxEl = Math.max(...elementCounts);
  const avgEl = Math.round(elementCounts.reduce((a, b) => a + b, 0) / elementCounts.length);

  console.log(`Generated ${BOSS_SPECS.length} unique boss SVGs in ${OUT_DIR}`);
  console.log(`Unique SHA-256 hashes: ${hashes.size}/100`);
  console.log(
    `Bytes per file: min=${minSize}, avg=${avgSize}, max=${maxSize}, total=${(totalBytes / (1024 * 1024)).toFixed(2)} MB`
  );
  console.log(`Elements per file: min=${minEl}, avg=${avgEl}, max=${maxEl}`);
}

main();
