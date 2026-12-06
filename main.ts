// One Emoji for the Market Today — ronde 2
//
// Pick: 🩹 (U+1FA79 ADHESIVE BANDAGE)
//
// Why this emoji, for Sunday 6 Dec 2026: Bitcoin flash-crashed to ~$41,500
// on 5 Dec (down ~65% from the $126,080 ATH of 6 Oct 2025, ~$3.6-3.8B of
// liquidations in 24h, Fear & Greed at 6-9 = extreme fear) and has only
// limped back to ~$44,300. That bounce is a band-aid on a gaping wound:
// a tiny fix that fools nobody. It is the sharpest read on TODAY — not
// just "the market crashed" (any day in a crash) but "the bounce is a
// band-aid" (only true the morning after this crash). It is also obscure
// enough that no other entrant is likely to have picked it, and it reads
// at a glance: small plaster, huge wound.
//
// The program is fully deterministic: it writes exactly this one emoji
// and nothing else to <outputDir>/entry.txt (default /output).

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// The single emoji this entry submits. One code point, U+1FA79.
const EMOJI = "\u{1FA79}";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  // Output dir: first CLI arg, else ENTRY_OUTPUT_DIR env, else /output.
  const outputDir = process.argv[2] ?? process.env.ENTRY_OUTPUT_DIR ?? "/output";

  // --- Self-check 1: exactly one code point. ---
  if ([...EMOJI].length !== 1) {
    fail(`emoji must be exactly one code point, got ${[...EMOJI].length}`);
  }

  // --- Self-check 2: the code point is Extended_Pictographic. ---
  // \p{Extended_Pictographic} is the Unicode property the gate's notion
  // of "emoji" rests on; a plain letter or digit would fail here.
  if (!/^\p{Extended_Pictographic}$/u.test(EMOJI)) {
    fail("emoji is not Extended_Pictographic");
  }

  // --- Self-check 3: exactly one grapheme cluster (no ZWJ sequence,
  // no variation selector, no combining mark hiding inside). ---
  const segments = new Intl.Segmenter("en", { granularity: "grapheme" });
  if ([...segments.segment(EMOJI)].length !== 1) {
    fail("emoji must be exactly one grapheme cluster");
  }

  // Write the file. Only the directory is created; never touch /output
  // itself (no chmod/rm/mkdir on the output directory, only its files).
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, EMOJI, "utf8");
  chmodSync(target, 0o644);

  // --- Self-check 4: round-trip read-back matches exactly, byte for byte. ---
  const back = readFileSync(target, "utf8");
  if (back !== EMOJI) {
    fail(`round-trip mismatch: wrote ${JSON.stringify(EMOJI)} but read ${JSON.stringify(back)}`);
  }
  // The file must hold exactly the UTF-8 bytes of that one code point —
  // U+1FA79 encodes to 4 bytes; anything else means a stray newline,
  // BOM, or extra character slipped in.
  const expectedBytes = Buffer.from(EMOJI, "utf8");
  const actualBytes = readFileSync(target);
  if (!actualBytes.equals(expectedBytes)) {
    fail(`byte mismatch: expected ${expectedBytes.length} bytes, file has ${actualBytes.length}`);
  }

  console.log(`wrote ${JSON.stringify(EMOJI)} to ${target}`);
}

main();
