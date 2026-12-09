import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const engineRoot = path.resolve(__dirname, "../..");

const testFiles = fs
  .readdirSync(__dirname)
  .filter((name) => name.endsWith(".test.ts"))
  .sort()
  .map((name) => path.join(__dirname, name));

if (testFiles.length === 0) {
  console.error("No *.test.ts files found under src/test");
  process.exit(1);
}

const tmpDir = fs.mkdtempSync(path.join(engineRoot, ".tmp-tests-"));

try {
  const outFiles = [];
  for (const entry of testFiles) {
    const outFile = path.join(tmpDir, `${path.basename(entry, ".ts")}.mjs`);
    await build({
      entryPoints: [entry],
      outfile: outFile,
      bundle: true,
      platform: "node",
      format: "esm",
      target: "node20",
      packages: "external",
      absWorkingDir: engineRoot,
      logLevel: "silent",
    });
    outFiles.push(outFile);
  }

  const res = spawnSync(process.execPath, ["--test", ...outFiles], {
    cwd: engineRoot,
    stdio: "inherit",
  });
  process.exitCode = res.status ?? 1;
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
