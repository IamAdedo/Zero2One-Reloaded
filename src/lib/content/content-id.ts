/**
 * Zero2One content id mapping — deterministic UUID v5 (name-based, SHA-1)
 * from seed slugs.
 *
 * Seed curriculum in `src/data/seed.ts` uses human-readable slugs
 * (`module-py-basics`, `track-py-backend`, …) as ids. Those slugs are fine
 * for URLs and display, but Supabase `user_progress.module_id` (and related
 * UUID columns) reject non-UUID values, so `syncPassToRemote` had to skip
 * every seed module id with reason `seed-module-id`.
 *
 * This module derives a stable UUID v5 from each slug. The same slug always
 * yields the same UUID, so remote progress records written against a
 * configured Supabase project are deterministic and portable — and the seed
 * slugs remain the canonical ids used in routes, the store, and the UI.
 *
 * Pure-JS SHA-1 + UUID v5: no external dependency, runs identically in Node
 * (smoke tests) and the browser (Supabase client).
 */

const NAMESPACE_HEX = "00000000-0000-0000-0000-000000000001"; // Zero2One content ns

/** UTF-8 string → byte array. */
function utf8Bytes(text: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c < 0x80) {
      out.push(c);
    } else if (c < 0x800) {
      out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else if (c < 0xd800 || c >= 0xe000) {
      out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    } else {
      i++; // surrogate pair
      const c2 = text.charCodeAt(i);
      const cp = 0x10000 + ((c & 0x3f) << 10) + (c2 & 0x3f);
      out.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f),
      );
    }
  }
  return out;
}

/** Hex string → byte array. */
function hexBytes(hex: string): number[] {
  const out: number[] = [];
  for (let i = 0; i < hex.length; i += 2) {
    out.push(parseInt(hex.slice(i, i + 2), 16));
  }
  return out;
}

/** SHA-1 (FIPS 180-4) → 40-char lowercase hex digest. */
function sha1Hex(message: string): string {
  const bytes = utf8Bytes(message);
  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  const bitLen = bytes.length * 8;
  const padded = [...bytes, 0x80];
  while (padded.length % 64 !== 56) padded.push(0);
  for (let i = 7; i >= 0; i--) padded.push((bitLen >> (i * 8)) & 0xff);

  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < padded.length; offset += 64) {
    const w = new Array<number>(80);
    for (let i = 0; i < 16; i++) {
      w[i] =
        (padded[offset + i * 4] << 24) |
        (padded[offset + i * 4 + 1] << 16) |
        (padded[offset + i * 4 + 2] << 8) |
        padded[offset + i * 4 + 3];
    }
    for (let i = 16; i < 80; i++) {
      let x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16];
      w[i] = rotr(x, 1) | (x << 31); // x << 1 | x >>> 31
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let i = 0; i < 80; i++) {
      let f: number;
      let k: number;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const temp = ((rotr(a, 27) << 5) | (a >>> 27)) + f + e + k + w[i];
      e = d;
      d = c;
      c = rotr(b, 2) | (b << 30);
      b = a;
      a = temp;
    }
    h0 = (h0 + a) | 0;
    h1 = (h1 + b) | 0;
    h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0;
  }

  const hex = (v: number) => (v >>> 0).toString(16).padStart(8, "0");
  return hex(h0) + hex(h1) + hex(h2) + hex(h3) + hex(h4);
}

/**
 * UUID v5 from a name string within the Zero2One content namespace.
 * Deterministic: same input → same UUID, every time, everywhere.
 */
function nameToUuid(name: string): string {
  const nsBytes = hexBytes(NAMESPACE_HEX.replace(/-/g, ""));
  const nameBytes = utf8Bytes(name);
  const digest = sha1Hex(
    // Hash namespace bytes + name bytes as a single UTF-8-ish byte stream.
    // We operate on the raw bytes via a string of char codes 0..255 to avoid
    // re-encoding multi-byte namespace content.
    [...nsBytes, ...nameBytes].map((b) => String.fromCharCode(b)).join(""),
  );
  const b = hexBytes(digest);

  // Apply version 5 (0101) to byte index 6, variant 10 (byte index 8).
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;

  const hex = (v: number) => (v >>> 0).toString(16).padStart(2, "0");
  const groups = [b.slice(0, 4), b.slice(4, 6), b.slice(6, 8), b.slice(8, 10), b.slice(10, 16)];
  return groups.map((g) => g.map(hex).join("")).join("-");
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True when `value` is a valid UUID (any version). */
export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/**
 * Deterministic UUID v5 for a seed module id (slug). Use this wherever a
 * Supabase UUID column references a module (e.g. `user_progress.module_id`).
 * Seed slugs remain the canonical ids in routes, store, and UI.
 */
export function moduleUuid(moduleId: string): string {
  return nameToUuid(`module:${moduleId}`);
}

/**
 * Deterministic UUID v5 for a seed track id (slug).
 */
export function trackUuid(trackId: string): string {
  return nameToUuid(`track:${trackId}`);
}

/**
 * Deterministic UUID v5 for a seed course id (slug).
 */
export function courseUuid(courseId: string): string {
  return nameToUuid(`course:${courseId}`);
}

/**
 * Deterministic UUID v5 for a seed drill id (slug).
 */
export function drillUuid(drillId: string): string {
  return nameToUuid(`drill:${drillId}`);
}

/**
 * The UUID module id that `syncPassToRemote` writes for a drill. The same
 * drill always maps to the same UUID, so remote completion records are
 * portable across devices once Supabase is configured.
 */
export function drillModuleUuid(drill: { moduleId: string }): string {
  return moduleUuid(drill.moduleId);
}
