// Bricht ab, wenn sich die App seit der letzten Versionsnummer geändert hat.
// Jeder Push auf main geht sofort online, deshalb braucht jede Änderung an der
// App eine neue Nummer in package.json. Doku und Tests zählen nicht.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const APP = [
  "src",
  "public",
  "vite",
  "index.html",
  "vite.config.ts",
  "package.json",
  "package-lock.json",
  ":(exclude,glob)**/*.test.ts",
  ":(exclude,glob)**/*.test.tsx",
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const versionIn = (json) => JSON.parse(json).version;

const now = versionIn(readFileSync("package.json", "utf8"));
const committed = versionIn(git("show", "HEAD:package.json"));

// Eine noch nicht eingecheckte neue Nummer deckt alle offenen Änderungen ab.
if (now === committed) {
  const last = git("log", "-1", "--format=%H", '-G"version":', "package.json");
  const changed = git("diff", "--name-only", last, "--", ...APP);
  if (changed) {
    console.error(
      `Die App hat sich seit Version ${now} geändert:\n${changed}\n\n` +
        "Bitte die Version erhöhen: npm version X.Y.Z --no-git-tag-version",
    );
    process.exit(1);
  }
}
console.log(`Version ${now} ist aktuell.`);
