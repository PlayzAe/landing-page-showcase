// Builds the front page and every demo, and puts them together in site/, exactly as GitHub Pages serves them.
//   npm run site            everything, installing each demo's packages first
//   npm run site -- front   only the front page, when no demo has changed
import { execSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";

const run = (command, cwd = ".") => execSync(command, { cwd, stdio: "inherit" });

run("npm run build");
if (!process.argv.includes("front")) {
  rmSync("site", { recursive: true, force: true });
  for (const demo of readdirSync("demos")) {
    const from = `demos/${demo}`;
    const built = existsSync(`${from}/package.json`);
    if (built) {
      run("npm ci", from);
      run("npm run build", from);
    }
    cpSync(built ? `${from}/dist` : from, `site/${demo}`, { recursive: true });
  }
}
cpSync("dist", "site", { recursive: true });
