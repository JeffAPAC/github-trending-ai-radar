// Fails when src/tailwind.css is out of date with index.html, 404.html or src/app.js.
// Fix: npm run build:css, then commit src/tailwind.css.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "radar-css-"));
const fresh = join(dir, "tailwind.css");
try {
  execFileSync(
    "npx",
    ["--no-install", "tailwindcss", "-c", "tailwind.config.js", "-i", "src/tailwind.input.css", "-o", fresh, "--minify"],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  const committed = readFileSync("src/tailwind.css", "utf8");
  if (readFileSync(fresh, "utf8") !== committed) {
    console.error("src/tailwind.css is out of date. Run `npm run build:css` and commit the result.");
    process.exit(1);
  }
  console.log(`OK: src/tailwind.css is up to date (${committed.length} bytes).`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
