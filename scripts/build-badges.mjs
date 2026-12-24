// Builds the small "Let's connect" pill buttons used in README.md.
// Run with: node scripts/build-badges.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ICON_PATHS } from "./lib/icons.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "assets", "connect");

const font = (await readFile(path.join(root, "scripts", "lib", "fonts", "archivo-latin.woff2"))).toString("base64");

const INK = "#19140F";
const ACCENT = "#B53719";
const CREAM = "#F2E8D5";

const BADGES = [
  { id: "x", label: "X", icon: "x", width: 78 },
  { id: "leetcode", label: "LeetCode", icon: "leetcode", width: 142 },
  { id: "chess", label: "Chess.com", icon: "chess", width: 152 },
  { id: "spotify", label: "Spotify", icon: "spotify", width: 128 },
  { id: "discord", label: "Discord", icon: "discord", width: 132 },
  { id: "guns", label: "guns.lol", icon: "link", width: 136 },
];

function badgeSvg({ id, label, icon, width }) {
  const height = 40;
  const iconPath = ICON_PATHS[icon];
  if (!iconPath) throw new Error(`Missing icon: ${icon}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
  <title>${label}</title>
  <defs>
    <style>
      @font-face { font-family: 'Badge Display'; font-style: normal; font-weight: 100 900; src: url(data:font/woff2;base64,${font}) format('woff2'); }
      text { font-family: 'Badge Display', Archivo, 'Helvetica Neue', Arial, sans-serif; }
    </style>
    <clipPath id="clip-${id}"><rect width="${width}" height="${height}" rx="7"/></clipPath>
  </defs>
  <g clip-path="url(#clip-${id})">
    <rect width="${width}" height="${height}" fill="${INK}"/>
    <rect width="38" height="${height}" fill="${ACCENT}"/>
    <g transform="translate(10 11) scale(0.75)" fill="${CREAM}"><path d="${iconPath}"/></g>
    <text x="${38 + (width - 38) / 2 + 0.5}" y="25.3" text-anchor="middle" font-size="14.2" font-weight="800" letter-spacing="0.8" fill="${CREAM}">${label.toUpperCase()}</text>
  </g>
  <rect x="0.6" y="0.6" width="${width - 1.2}" height="${height - 1.2}" rx="6.4" fill="none" stroke="${ACCENT}" stroke-width="1.2"/>
</svg>
`;
}

await mkdir(outDir, { recursive: true });
for (const badge of BADGES) {
  const file = path.join(outDir, `connect-${badge.id}.svg`);
  await writeFile(file, badgeSvg(badge), "utf8");
  console.log(`wrote ${path.relative(root, file)}`);
}
