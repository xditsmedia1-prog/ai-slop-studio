#!/usr/bin/env node
/**
 * Bundle studio-ui/src/main.tsx cleanly into offline static assets:
 *   - studio-ui/dist/studio-ui.js
 *   - studio-ui/dist/studio-ui.css
 * Uses esbuild + React 19 already installed in remotion-engine/node_modules.
 */
import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const remotionDir = path.resolve(scriptDir, "..");
const repoRoot = path.resolve(remotionDir, "..");
const entryPoint = path.join(repoRoot, "studio-ui", "src", "main.tsx");
const outDir = path.join(repoRoot, "studio-ui", "dist");

if (!fs.existsSync(entryPoint)) {
  console.error(`[build_studio_ui] Missing entrypoint: ${entryPoint}`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

await esbuild.build({
  entryPoints: [entryPoint],
  outfile: path.join(outDir, "studio-ui.js"),
  bundle: true,
  minify: true,
  sourcemap: false,
  platform: "browser",
  format: "iife",
  target: ["es2022"],
  jsx: "automatic",
  nodePaths: [path.join(remotionDir, "node_modules")],
  external: ["/remotion-engine/*"],
  loader: {
    ".ts": "ts",
    ".tsx": "tsx",
    ".css": "css",
  },
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  logLevel: "info",
});

const jsBytes = fs.statSync(path.join(outDir, "studio-ui.js")).size;
const cssBytes = fs.statSync(path.join(outDir, "studio-ui.css")).size;
console.log(
  `[build_studio_ui] Built studio-ui.js (${(jsBytes / 1024).toFixed(1)} KB) & studio-ui.css (${(cssBytes / 1024).toFixed(1)} KB)`
);
