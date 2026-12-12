// Boost X entry program (Node 22, standard library only, no network).
//
// The four quote posts named in POSTS.json are the entry. This program
// validates that list — 1 to 4 distinct x.com status addresses — and
// mirrors it byte-for-byte into /output/POSTS.json, so two runs always
// produce identical output.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = [join(here, "POSTS.json"), join(process.cwd(), "POSTS.json")].find(
  (path) => existsSync(path),
);
if (!source) {
  console.error("POSTS.json not found next to main.ts or in the working directory");
  process.exit(1);
}

const raw = readFileSync(source, "utf8");
const parsed: unknown = JSON.parse(raw);
const posts =
  parsed && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : null;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must name 1 to 4 posts");
  process.exit(1);
}
const pattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post) || seen.has(post)) {
    console.error(`invalid or repeated post address: ${String(post)}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/POSTS.json", raw);
console.log(`POSTS.json (${posts.length} posts) copied to /output/POSTS.json`);
