// Reverse the lines of a file, byte for byte.
// Only LF ends a line; every other byte stays with its line.
// Line offsets are collected in one scan, then copied in reverse order.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const names = readdirSync(inputDir).filter((n) => n.endsWith(".in")).sort();
const name = names[0];
const id = name.slice(0, -3);
const data = readFileSync(join(inputDir, name));

if (data.length === 0) {
  writeFileSync(join(outputDir, id + ".out"), Buffer.alloc(0));
} else {
  const hasFinalLf = data[data.length - 1] === 10;
  // Count lines: each LF ends a line; a final segment without LF is also a line.
  let lineCount = 0;
  for (let i = 0; i < data.length; i++) if (data[i] === 10) lineCount++;
  if (!hasFinalLf) lineCount++;

  const starts = new Int32Array(lineCount);
  const ends = new Int32Array(lineCount);
  let line = 0;
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      starts[line] = start;
      ends[line] = i;
      line++;
      start = i + 1;
    }
  }
  if (!hasFinalLf) {
    starts[line] = start;
    ends[line] = data.length;
  }

  const out = Buffer.alloc(hasFinalLf ? data.length : data.length + 1);
  let pos = 0;
  for (let i = lineCount - 1; i >= 0; i--) {
    const s = starts[i];
    const e = ends[i];
    if (e > s) {
      data.copy(out, pos, s, e);
      pos += e - s;
    }
    out[pos++] = 10;
  }
  writeFileSync(join(outputDir, id + ".out"), out);
}
