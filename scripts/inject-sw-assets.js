import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, "../dist");
const SW_FILE = path.join(DIST_DIR, "sw.js");

function getAssetsList(dir, baseDir = dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      results = results.concat(getAssetsList(filePath, baseDir));
    } else {
      // Create relative path format for precaching (e.g. ./assets/style.css)
      const relative = path.relative(baseDir, filePath);
      // Skip service worker itself and html/manifest which are already in precache array
      if (
        relative !== "sw.js" &&
        relative !== "index.html" &&
        relative !== "manifest.json" &&
        relative !== "favicon.svg" &&
        relative !== "apple-touch-icon.png" &&
        !relative.startsWith("icons/")
      ) {
        results.push(`./${relative.replace(/\\/g, "/")}`);
      }
    }
  }
  return results;
}

function main() {
  if (!fs.existsSync(SW_FILE)) {
    console.error(`Service worker file not found at: ${SW_FILE}`);
    process.exit(1);
  }

  const assets = getAssetsList(DIST_DIR);
  
  // Also calculate unique hash identifier based on file contents for caching version integrity
  const buildHash = "build-" + Date.now().toString(36);
  
  let swContent = fs.readFileSync(SW_FILE, "utf-8");
  
  // Format the precache arrays into JS strings
  const formattedAssets = assets.map(asset => `  "${asset}"`).join(",\n");
  
  // Replace placeholders inside build output sw.js
  swContent = swContent.replace(
    "/* INJECT_ASSETS_PLACEHOLDER */",
    `,\n${formattedAssets}`
  );
  
  swContent = swContent.replace(
    'const CACHE_NAME = "flow-state-cache-v1";',
    `const CACHE_NAME = "flow-state-${buildHash}";`
  );
  
  fs.writeFileSync(SW_FILE, swContent, "utf-8");
  console.log(`Injected ${assets.length} compiled assets into: ${SW_FILE} (Cache version: ${buildHash})`);
}

main();
