// Entry for make.fun's "The Solana One-Liner Open" bounty
// (u-hamsyh-the-solana-one-liner-open-d06f1b73).
// Writes exactly one line — a pitch for the Solana network —
// to /output/entry.txt, with no trailing newline, so the file's length
// is exactly the line's length (104 characters, within the 1-200 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const PITCH =
  "Imagine email, but for money: Solana moves it anywhere in the world in seconds, for fractions of a cent.";

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 200 characters, not only whitespace.
if (PITCH.length < 1 || PITCH.length > 200 || PITCH.trim() === "") {
  throw new Error(
    `Pitch must be 1-200 non-whitespace characters, got ${PITCH.length}`,
  );
}
if (PITCH.includes("\n") || PITCH.includes("\r")) {
  throw new Error("Pitch must be a single line");
}
// The entry is plain English: reject any non-ASCII character so the
// character count and the byte count can never disagree, and so the
// gate's length check reads the same value in characters and bytes.
if (/[^\x00-\x7F]/.test(PITCH)) {
  throw new Error("Pitch must be ASCII-only");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, PITCH, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

// Verify what landed on disk by comparing raw bytes, not decoded
// text: the file must be exactly the entry's UTF-8 bytes, no trailing
// newline, no BOM, no encoding surprise.
const written = readFileSync(OUTPUT_PATH);
const expected = Buffer.from(PITCH, "utf8");
if (written.length !== expected.length || !written.equals(expected)) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}

console.log(`Wrote ${written.length}-byte entry to ${OUTPUT_PATH}`);
