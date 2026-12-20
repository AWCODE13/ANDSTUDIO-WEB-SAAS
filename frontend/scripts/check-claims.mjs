#!/usr/bin/env node
// Gagal (exit 1) jika copy menyebut fitur yang belum dibangun.
// Daftar & alasannya: docs/superpowers/specs/2026-12-13-public-ui-redesign-design.md §10a
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = fileURLToPath(new URL("..", import.meta.url));
const repoRoot = join(frontendDir, "..");
const self = fileURLToPath(import.meta.url);

const PATTERNS = [
  /custom domain/i,
  /\bblast\b/i,
  /add-on/i,
  /\baddons?\b/i,
  /30%,\s*50%/i,
  /dp\s*50%/i,
  /\bH-1\b/, // case-sensitive: jangan tangkap kelas Tailwind h-1
  /kompresi/i,
  /\bbackup\b/i,
  /kwitansi/i,
  /cicilan/i,
  /\bPCI\b/i,
  /multi-region/i,
  /99\.9/i,
  /199\s*(k|rb|\.000)/i,
  /akurasi 100/i,
  /3-5x/i,
  /50 studio partner/i,
  /5000\+?\s*pesanan/i,
  /hak akses/i,
  /multi-staff/i,
  /performa fotografer/i,
  /mutasi kasir/i,
  /video tutorial/i,
  /onboarding call/i,
  /konversi tinggi/i,
  /warna\/logo/i,
  /prioritas support/i,
];

const EXTS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const SKIP = new Set(["node_modules", ".next"]);

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXTS.has(extname(p)) && p !== self) out.push(p);
  }
  return out;
}

const files = [...walk(join(frontendDir, "src"), []), join(repoRoot, "README.md")];
const hits = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const re of PATTERNS) {
        const m = line.match(re);
        if (m) hits.push(`${relative(frontendDir, file)}:${i + 1}: ${m[0]}`);
      }
    });
}

if (hits.length) {
  console.error(`Klaim fitur yang belum dibangun ditemukan (${hits.length}):`);
  for (const h of hits) console.error("  " + h);
  process.exit(1);
}
console.log("check:claims OK");
