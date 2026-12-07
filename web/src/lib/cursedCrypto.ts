import type { CursedAction, SavedCursedSecret } from "../types/arena";

export const COMMIT_DOMAIN_PREFIX = "ironhearth:cr:v1";
export const MIN_SALT_LENGTH = 4;

const textEncoder = new TextEncoder();

export function utf8Bytes(input: string): Uint8Array {
  return textEncoder.encode(input);
}

export function computeCursedDomain(roomId: number, round: number): string {
  return `cursed:${roomId}:r${round}`;
}

/**
 * Canonical length-prefixed preimage matching packages/commitreveal/commitreveal.gno:
 *   ironhearth:cr:v1|<len(domain)>:<domain>|<len(actor)>:<actor>|<len(payload)>:<payload>|<len(salt)>:<salt>
 * Byte lengths use UTF-8 encoding to match Go `len(string)`.
 */
export function canonicalPreimage(
  domain: string,
  actor: string,
  payload: string,
  salt: string
): string {
  return (
    `${COMMIT_DOMAIN_PREFIX}|` +
    `${utf8Bytes(domain).length}:${domain}|` +
    `${utf8Bytes(actor).length}:${actor}|` +
    `${utf8Bytes(payload).length}:${payload}|` +
    `${utf8Bytes(salt).length}:${salt}`
  );
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

/**
 * Pure-TS FIPS 180-4 SHA-256 fallback for insecure HTTP contexts where crypto.subtle is unavailable
 * and for synchronous lineage hash derivation inside the Practice simulation.
 */
export function sha256HexFallback(bytes: Uint8Array): string {
  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = [h0, h1, h2, h3, h4, h5, h6, h7];
  return out.map((n) => n.toString(16).padStart(8, "0")).join("");
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = utf8Bytes(input);
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.subtle !== "undefined"
  ) {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", copy.buffer);
    const arr = new Uint8Array(digest);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256HexFallback(bytes);
}

export async function computeCommitDigest(
  domain: string,
  actor: string,
  payload: string,
  salt: string
): Promise<string> {
  if (!domain.trim() || !actor.trim() || !payload.trim()) {
    throw new Error("domain, actor, and payload must not be empty");
  }
  if (salt.length < MIN_SALT_LENGTH) {
    throw new Error(`salt must be at least ${MIN_SALT_LENGTH} characters`);
  }
  return sha256Hex(canonicalPreimage(domain, actor, payload, salt));
}

export function isValidHexDigest(hex: string): boolean {
  return /^[0-9a-f]{64}$/.test(hex.trim().toLowerCase());
}

export function constantTimeEqualHex(a: string, b: string): boolean {
  const na = a.trim().toLowerCase();
  const nb = b.trim().toLowerCase();
  if (na.length !== nb.length || na.length !== 64) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < 64; i++) {
    diff |= na.charCodeAt(i) ^ nb.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyCommitDigest(
  digestHex: string,
  domain: string,
  actor: string,
  payload: string,
  salt: string
): Promise<boolean> {
  const normalized = digestHex.trim().toLowerCase();
  if (!isValidHexDigest(normalized)) {
    return false;
  }
  const expected = await computeCommitDigest(domain, actor, payload, salt);
  return constantTimeEqualHex(normalized, expected);
}

export function generateRandomSalt(byteLen = 8): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const buf = new Uint8Array(byteLen);
    globalThis.crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  const rand = Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, "0");
  return `pact-${Date.now().toString(16)}-${rand}`;
}

function secretStorageKey(
  scope: string,
  roomId: number,
  round: number,
  actor: string
): string {
  return `ironhearth_cr_v1:${scope}:${roomId}:${round}:${actor}`;
}

export function saveCursedSecret(
  scope: string,
  roomId: number,
  round: number,
  actor: string,
  secret: SavedCursedSecret
): void {
  try {
    localStorage.setItem(
      secretStorageKey(scope, roomId, round, actor),
      JSON.stringify(secret)
    );
  } catch {
    // Ignore storage unavailability (SSR / Node tests / private mode).
  }
}

export function loadSavedSecret(
  scope: string,
  roomId: number,
  round: number,
  actor: string
): SavedCursedSecret | null {
  try {
    const raw = localStorage.getItem(
      secretStorageKey(scope, roomId, round, actor)
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedCursedSecret;
    if (!parsed || !parsed.salt || !parsed.action) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSavedSecret(
  scope: string,
  roomId: number,
  round: number,
  actor: string
): void {
  try {
    localStorage.removeItem(secretStorageKey(scope, roomId, round, actor));
  } catch {
    // Ignore storage unavailability.
  }
}

export const CURSED_ACTION_META: Record<
  CursedAction,
  { label: string; short: string; effect: string }
> = {
  strike: {
    label: "Strike (140 DMG)",
    short: "Strike",
    effect: "Pure loyal damage. Vulnerable to 15% Betray siphon if nobody Wards.",
  },
  ward: {
    label: "Ward (80 DMG + Trap)",
    short: "Ward",
    effect: "Deals 80 DMG, blocks Betray heal, and slashes Betrayers for 50% stake.",
  },
  betray: {
    label: "Betray (Dark Pact)",
    short: "Betray",
    effect: "Heals Boss +100 & drains 15% from Strikers — slashed 50% if anyone Wards.",
  },
};
