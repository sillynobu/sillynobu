import { readFileSync } from "node:fs";
import { themes } from "./themes.mjs";
import { aboutArt, heroArt, paperTexture, projectThumb, stackGlyph } from "./poster-art.mjs";

// Display and mono fonts are embedded (SIL OFL, see ./fonts) so the poster keeps
// the same typography on GitHub regardless of the viewer's operating system.
const fontBase64 = (file) =>
  readFileSync(new URL(`./fonts/${file}`, import.meta.url)).toString("base64");

const EMBEDDED_FONTS = `
    @font-face { font-family: 'Field Display'; font-style: normal; font-weight: 100 900; src: url(data:font/woff2;base64,${fontBase64(
      "archivo-latin.woff2"
    )}) format('woff2'); }
    @font-face { font-family: 'Field Display'; font-style: italic; font-weight: 100 900; src: url(data:font/woff2;base64,${fontBase64(
      "archivo-italic-latin.woff2"
    )}) format('woff2'); }
    @font-face { font-family: 'Field Mono'; font-style: normal; font-weight: 100 800; src: url(data:font/woff2;base64,${fontBase64(
      "jetbrains-mono-latin.woff2"
    )}) format('woff2'); }`;

const FONTS = {
  display: "'Field Display', Archivo, 'Helvetica Neue', Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', 'Noto Serif', serif",
  mono: "'Field Mono', 'JetBrains Mono', 'Cascadia Mono', Consolas, Menlo, monospace",
  sans: "'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
  cjk: "'Yu Gothic', 'Hiragino Sans', 'Noto Sans CJK JP', 'MS Gothic', sans-serif",
};

const W = 1000;
const H = 1240;

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function parseDay(iso) {
  return new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
}

function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(iso, amount) {
  const date = parseDay(iso);
  date.setUTCDate(date.getUTCDate() + amount);
  return isoDay(date);
}

function anchorDay(iso) {
  if (iso && !Number.isNaN(new Date(iso).getTime())) {
    return new Date(iso).toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function startOfWeekMonday(iso) {
  const date = parseDay(iso);
  const offset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - offset);
  return isoDay(date);
}

function formatMonthYear(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function truncate(text, max = 36) {
  const clean = String(text ?? "").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function contributionLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

function styleTag() {
  return `<style>${EMBEDDED_FONTS}
    text { font-kerning: normal; }
    .display { font-family: ${FONTS.display}; }
    .serif { font-family: ${FONTS.serif}; }
    .mono { font-family: ${FONTS.mono}; }
    .sans { font-family: ${FONTS.sans}; }
    .cjk { font-family: ${FONTS.cjk}; }
    .blink { animation: pulse 2.4s ease-in-out infinite; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
    @media (prefers-reduced-motion: reduce) { .blink { animation: none; } }
  </style>`;
}

function sectionHeading(t, x, y, num, title, width, size = 22, offset = 44) {
  return `<text x="${x}" y="${y}" class="display" font-size="${size}" font-weight="800" letter-spacing="-0.2" fill="${t.accent}">${num}.</text>
  <text x="${x + offset}" y="${y}" class="display" font-size="${size}" font-weight="800" letter-spacing="-0.4" fill="${t.ink}">${esc(title)}</text>
  <line x1="${x}" y1="${y + 11}" x2="${x + width}" y2="${y + 11}" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`;
}

// ---------------------------------------------------------------------------
// Masthead + hero
// ---------------------------------------------------------------------------

function masthead(t, profile) {
  return `<rect x="28" y="20" width="8" height="8" fill="${t.accentFill}"/>
  <text x="43" y="28.5" class="display" font-size="13.5" font-weight="800" fill="${t.ink}">GitHub</text>
  <text x="96" y="28.5" class="mono" font-size="11" fill="${t.muted}">/</text>
  <text x="108" y="28.5" class="mono" font-size="12" fill="${t.soft}">${esc(profile.github)}</text>
  <line x1="186" y1="24" x2="972" y2="24" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`;
}

function heroBlock(t, profile) {
  const roleParts = String(profile.role ?? "").split("·").map((part) => part.trim());
  return `<text x="18" y="202" class="display" font-size="164" font-weight="800" letter-spacing="-6" fill="${t.ink}">${esc(
    String(profile.name ?? "nobu").toUpperCase()
  )}</text>
  <line x1="516" y1="92" x2="516" y2="208" stroke="${t.rule}" stroke-opacity="0.7" stroke-width="1.4"/>
  <text x="531" y="137" class="display" font-size="26" font-style="italic" font-weight="600" fill="${t.ink}">Build.</text>
  <text x="531" y="167" class="display" font-size="26" font-style="italic" font-weight="600" fill="${t.ink}">Explore.</text>
  <text x="531" y="197" class="display" font-size="26" font-style="italic" font-weight="600" fill="${t.ink}">Improve.</text>

  <text x="22" y="288" class="display" font-size="80" font-weight="800" font-style="italic" letter-spacing="-1.5" fill="${t.accentFill}">FIELD NOTES<tspan dx="2"> ///</tspan></text>

  <text x="28" y="330" class="display" font-size="26" font-weight="700" letter-spacing="-0.2" fill="${t.ink}">${esc(roleParts[0])}<tspan fill="${t.accent}"> · </tspan>${esc(roleParts[1] ?? "")}</text>
  <circle cx="714" cy="324" r="3.6" fill="${t.accentFill}" class="blink"/>
  <text x="972" y="328" text-anchor="end" class="mono" font-size="10.2" font-weight="700" letter-spacing="1.1" fill="${t.soft}">LEARNING PYTHON · BUILDING ECLIPSE</text>

  ${heroArt(t)}

  <line x1="28" y1="344" x2="972" y2="344" stroke="${t.rule}" stroke-width="1.6"/>`;
}

// ---------------------------------------------------------------------------
// 01 About Me
// ---------------------------------------------------------------------------

function aboutBlock(t) {
  const p1 = [
    `<tspan font-weight="700" fill="${t.ink}">Hey, I'm Nobu</tspan> — a DevOps`,
    "engineer and a software",
    "developer. I like CSS, JS,",
    "and Python, and learn best",
    "by building real things.",
  ];
  const p2 = [
    "Now: learning Python and",
    "building Eclipse — a browser",
    "on Chromium / Electron +",
    "TypeScript. First beta soon.",
  ];
  const lines = [];
  p1.forEach((line, index) => {
    lines.push(`<text x="132" y="${421 + index * 17}" class="serif" font-size="11.9" fill="${t.soft}">${line}</text>`);
  });
  p2.forEach((line, index) => {
    lines.push(`<text x="132" y="${514 + index * 17}" class="serif" font-size="11.9" fill="${t.soft}">${esc(line)}</text>`);
  });

  const terminalLines = [
    `<tspan fill="${t.accentFill}" font-weight="700">$</tspan> whoami`,
    "nobu",
    `<tspan fill="${t.accentFill}" font-weight="700">$</tspan> cat now.txt`,
    `<tspan fill="${t.creamSoft}">learning :</tspan> Python`,
    `<tspan fill="${t.creamSoft}">building :</tspan> Eclipse`,
    `<tspan fill="${t.creamSoft}">status   :</tspan> <tspan fill="${t.accentFill}">first beta soon</tspan>`,
    `<tspan fill="${t.creamSoft}">mood     :</tspan> compiling…`,
  ];
  const terminal = terminalLines
    .map(
      (line, index) =>
        `<text x="141" y="${606 + index * 16}" class="mono" font-size="9.4" fill="${t.cream}">${line}</text>`
    )
    .join("\n  ");

  return `<g>
  ${aboutArt(t)}
  ${lines.join("\n  ")}
  <rect x="132.5" y="588.5" width="177" height="127" rx="5" fill="${t.night}" stroke="${t.hair}" stroke-opacity="0.55"/>
  ${terminal}
  </g>`;
}

// ---------------------------------------------------------------------------
// 02 Tech Stack
// ---------------------------------------------------------------------------

const STACK = [
  ["html", "HTML"],
  ["css", "CSS", true],
  ["js", "JavaScript", true],
  ["ts", "TypeScript"],
  ["python", "Python", true],
  ["bootstrap", "Bootstrap"],
  ["react", "React"],
  ["electron", "Electron"],
  ["express", "Express"],
  ["node", "Node.js"],
  ["discord", "discord.js"],
  ["docker", "Docker"],
  ["git", "Git"],
  ["linux", "Linux"],
  ["figma", "Figma"],
  ["github", "GitHub"],
];

function stackBlock(t) {
  const tiles = STACK.map(([id, label, favorite], index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = 340 + col * 72;
    const y = 410 + row * 86;
    const dot = favorite ? `<circle cx="40" cy="7" r="3.2" fill="${t.accentFill}"/>` : "";
    return `<rect x="${x}" y="${y}" width="46" height="46" rx="10" fill="${t.tileBg}" stroke="${t.tileStroke}" stroke-width="1"/>
  <g transform="translate(${x} ${y})">${stackGlyph(id, t)}${dot}</g>
  <text x="${x + 23}" y="${y + 61}" text-anchor="middle" class="mono" font-size="9" letter-spacing="0.3" fill="${t.soft}">${esc(label)}</text>`;
  }).join("\n  ");

  return `<g>
  ${tiles}
  <text x="340" y="758" class="mono" font-size="9.4" fill="${t.soft}"><tspan fill="${t.accentFill}">★</tspan> FAVORITES <tspan fill="${t.muted}">—</tspan> CSS · JAVASCRIPT · PYTHON</text>
  </g>`;
}

// ---------------------------------------------------------------------------
// 03 Featured Projects
// ---------------------------------------------------------------------------

const PROJECTS = [
  {
    name: "Eclipse",
    status: "WIP · PRIVATE",
    thumb: "eclipse",
    desc: ["A browser on Chromium / Electron +", "TypeScript. First beta soon."],
    tags: ["CHROMIUM", "ELECTRON", "TS"],
  },
  {
    name: "ApiLab",
    thumb: "apilab",
    desc: ["CLI for testing HTTP APIs from the", "terminal — status, timing, workers."],
    tags: ["NODE.JS", "CLI"],
  },
  {
    name: "nobu-lang",
    thumb: "nobulang",
    desc: ["A tiny language from scratch: lexer,", "parser, AST, evaluator. Pure Python."],
    tags: ["PYTHON", "INTERPRETER"],
  },
  {
    name: "ascii-motion",
    thumb: "ascii",
    desc: ["ASCII art animations rendered with", "Pygame and NumPy."],
    tags: ["PYTHON", "PYGAME + NUMPY"],
  },
  {
    name: "pc-remote",
    thumb: "pc",
    desc: ["A password-protected web dashboard +", "agent to control a Windows PC."],
    tags: ["NODE.JS", "HTML · CSS · JS"],
  },
];

function projectsBlock(t) {
  const rows = PROJECTS.map((project, index) => {
    const top = 406 + index * 72;
    const chevron = `<path d="M650 ${top + 10} l5 5 l-5 5" fill="none" stroke="${t.accentFill}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
    let status = "";
    if (project.status) {
      status = `<rect x="742" y="${top + 4}" width="73" height="15" rx="7.5" fill="none" stroke="${t.accent}" stroke-width="1"/>
  <text x="778.5" y="${top + 14.6}" text-anchor="middle" class="mono" font-size="7.4" font-weight="700" letter-spacing="0.5" fill="${t.accent}">${esc(project.status)}</text>`;
    }

    let px = 668;
    const pills = project.tags
      .map((tag) => {
        const width = Math.ceil(tag.length * 4.75) + 12;
        const pill = `<rect x="${px}" y="${top + 49}" width="${width}" height="15" rx="7.5" fill="${t.pillBg}" stroke="${t.pillStroke}" stroke-width="1"/>
  <text x="${px + 6}" y="${top + 59.4}" class="mono" font-size="7.4" letter-spacing="0.3" fill="${t.soft}">${esc(tag)}</text>`;
        px += width + 5;
        return pill;
      })
      .join("\n  ");

    return `${chevron}
  <text x="668" y="${top + 17}" class="display" font-size="16.5" font-weight="700" letter-spacing="-0.1" fill="${t.ink}">${esc(project.name)}</text>
  ${status}
  <text x="668" y="${top + 32.5}" class="sans" font-size="10.6" fill="${t.soft}">${esc(project.desc[0])}</text>
  <text x="668" y="${top + 45.5}" class="sans" font-size="10.6" fill="${t.soft}">${esc(project.desc[1])}</text>
  ${pills}
  <g transform="translate(884 ${top + 1})">${projectThumb(project.thumb, t)}</g>`;
  }).join("\n  ");

  return `<g>
  ${rows}
  <text x="650" y="778" class="mono" font-size="8.4" font-weight="700" letter-spacing="1.4" fill="${t.accent}">MORE EXPERIMENTS</text>
  <text x="650" y="793" class="serif" font-size="10.8" font-style="italic" fill="${t.soft}">password generator · AFK Discord bots · winfetch config</text>
  </g>`;
}

// ---------------------------------------------------------------------------
// 04 LeetCode Log (wide panel: 28..486)
// ---------------------------------------------------------------------------

function panelArrow(t, right, y) {
  return `<path d="M${right - 16} ${y} l13 -13 M${right - 11} ${y - 13} h8 v8" fill="none" stroke="${t.accentFill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function leetcodeBlock(t, leetcode) {
  const x = 28;
  const right = 486;
  const solved = leetcode.solved ?? {};
  const easy = Number(solved.easy ?? 0);
  const medium = Number(solved.medium ?? 0);
  const hard = Number(solved.hard ?? 0);
  const total = Number(solved.all ?? easy + medium + hard);
  const streak = Number(leetcode.streak ?? 0);
  const activeDays = Number(leetcode.activeDays ?? 0);
  const accepted = Number(leetcode.acceptedSubmissions ?? 0);
  const totalSubs = Number(leetcode.totalSubmissions ?? 0);
  const contest =
    leetcode.contest &&
    Number(leetcode.contest.rating) > 0 &&
    Number(leetcode.contest.attendedContestsCount ?? 1) > 0
      ? leetcode.contest
      : null;

  const bigSize = total >= 10000 ? 56 : total >= 1000 ? 64 : total >= 100 ? 76 : 86;
  const numberWidth = String(total).length * bigSize * 0.6;
  const labelX = x - 2 + numberWidth + 8;
  const diffX = Math.max(250, Math.ceil(labelX + 78 + 16));
  const barX = diffX + 58;
  const barMax = 452 - barX;
  const barWidth = 6;

  const rows = [
    ["EASY", easy, t.easy],
    ["MEDIUM", medium, t.medium],
    ["HARD", hard, t.hard],
  ];
  const scale = Math.max(1, total);
  const diff = rows
    .map(([label, count, color], index) => {
      const baseline = 958 + index * 21;
      const fill = count > 0 ? Math.max(8, Math.min(barMax, (barMax * count) / scale)) : 0;
      return `<text x="${diffX}" y="${baseline}" class="mono" font-size="8.8" font-weight="700" letter-spacing="0.8" fill="${t.soft}">${label}</text>
  <rect x="${barX}" y="${baseline - 7.5}" width="${barMax}" height="${barWidth}" rx="${barWidth / 2}" fill="${t.track}"/>
  ${fill > 0 ? `<rect x="${barX}" y="${baseline - 7.5}" width="${fill.toFixed(1)}" height="${barWidth}" rx="${barWidth / 2}" fill="${color}"/>` : ""}
  <text x="${right}" y="${baseline + 1}" text-anchor="end" class="mono" font-size="13.5" font-weight="700" fill="${t.ink}">${count}</text>`;
    })
    .join("\n  ");

  const recent = Array.isArray(leetcode.recent) ? leetcode.recent.slice(0, 3) : [];
  const recentSvg =
    recent.length > 0
      ? recent
          .map((item, index) => {
            const baseline = 1066 + index * 19;
            const cy = baseline - 4;
            return `<circle cx="34" cy="${cy}" r="5.4" fill="none" stroke="${t.accentFill}" stroke-width="1.5"/>
  <path d="M31.2 ${cy} l2 2.1 l3.4 -4" fill="none" stroke="${t.accentFill}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="47" y="${baseline}" class="serif" font-size="12.1" fill="${t.ink}">${esc(truncate(item.title, 36))}</text>`;
          })
          .join("\n  ")
      : `<text x="${x}" y="1066" class="serif" font-size="12.1" font-style="italic" fill="${t.muted}">No accepted runs yet.</text>`;

  const anchor = anchorDay(leetcode.fetchedAt);
  const submissionMap = new Map(
    Object.entries(leetcode.submissions ?? {}).map(([date, count]) => [date, Number(count)])
  );
  const last30 = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    last30.push(submissionMap.get(addDays(anchor, -offset)) ?? 0);
  }
  const maxSubmission = Math.max(1, ...last30);
  const actX = 274;
  const actRight = 486;
  const actWidth = actRight - actX;
  const actBarWidth = 4.6;
  const step = (actWidth - actBarWidth) / 29;
  const actBase = 1104;
  const bars = last30
    .map((count, index) => {
      const height = count > 0 ? Math.max(8, Math.round((38 * count) / maxSubmission)) : 2;
      const y = actBase - height;
      return `<rect x="${(actX + index * step).toFixed(2)}" y="${y}" width="${actBarWidth}" height="${height}" rx="${Math.min(2.3, height / 2).toFixed(1)}" fill="${count > 0 ? t.accentFill : t.track}"/>`;
    })
    .join("\n  ");

  const num = (value, unit = "") =>
    `<tspan font-weight="700" fill="${t.ink}" font-size="11.2">${value}</tspan>${unit}`;
  const joinParts = (parts, gap = 8) =>
    parts
      .map((part, index) =>
        index === 0
          ? part
          : `<tspan dx="${gap}" fill="${t.hair}">·</tspan><tspan dx="${gap}">${part}</tspan>`
      )
      .join("");
  const footerParts = [
    `${num(activeDays)} active days`,
    `${num(streak, "-day")} streak`,
    `${num(accepted)} AC`,
  ];
  if (contest) {
    footerParts.push(`${num(totalSubs)} subs`, `${num(Math.round(Number(contest.rating)))} rating`);
  } else {
    footerParts.push(`${num(totalSubs)} submissions`);
  }
  const footer = `<text x="${x}" y="1132" class="mono" font-size="9.4" fill="${t.soft}">${joinParts(footerParts)}</text>`;

  return `<g>
  <text x="${x}" y="906" class="display" font-size="25" font-style="italic" font-weight="700" letter-spacing="-0.3" fill="${t.ink}">${esc(leetcode.username)}</text>
  ${panelArrow(t, right, 906)}
  <text x="${x}" y="924" class="serif" font-size="11.6" font-style="italic" fill="${t.soft}">Keep solving. Keep growing.</text>

  <text x="${x - 2}" y="1000" class="display" font-size="${bigSize}" font-weight="800" letter-spacing="-3" fill="${t.ink}">${total}</text>
  <text x="${labelX.toFixed(1)}" y="994" class="display" font-size="22" font-style="italic" font-weight="600" fill="${t.soft}">solved</text>

  ${diff}

  <line x1="${x}" y1="1020" x2="${right}" y2="1020" stroke="${t.hair}" stroke-width="1"/>

  <text x="${x}" y="1042" class="mono" font-size="8.6" font-weight="700" letter-spacing="1.2" fill="${t.accent}">RECENTLY SOLVED</text>
  ${recentSvg}

  <text x="${actX}" y="1042" class="mono" font-size="8.6" font-weight="700" letter-spacing="1.2" fill="${t.accent}">ACTIVITY · LAST 30 DAYS</text>
  <line x1="${actX}" y1="${actBase + 0.5}" x2="${actRight}" y2="${actBase + 0.5}" stroke="${t.hair}" stroke-width="1"/>
  ${bars}
  ${footer}
  </g>`;
}

// ---------------------------------------------------------------------------
// 05 GitHub Stats (wide panel: 514..972)
// ---------------------------------------------------------------------------

function githubBlock(t, github) {
  const x = 514;
  const right = 972;
  const anchor = anchorDay(github.fetchedAt);
  const map = new Map((github.contributions ?? []).map((day) => [day.date, day.count]));

  let last30 = 0;
  for (let offset = 29; offset >= 0; offset -= 1) {
    last30 += map.get(addDays(anchor, -offset)) ?? 0;
  }

  const total = Number(github.totalContributions ?? 0);
  const activeDays = Number(github.activeDays ?? 0);
  const streak = Number(github.currentStreak ?? 0);
  const best = Number(github.bestStreak ?? 0);
  const publicRepos = Number(github.publicRepos ?? 0);
  const since = formatMonthYear(github.createdAt);
  const bigSize = total >= 10000 ? 58 : total >= 1000 ? 68 : 86;
  const numberWidth = String(total).length * bigSize * 0.6;

  // 12-week pulse: 12 columns x 7 rows (Monday first), future days faded.
  const lastWeekStart = startOfWeekMonday(anchor);
  const firstWeekStart = addDays(lastWeekStart, -11 * 7);
  const cell = 14;
  const gap = 4;
  const pitch = cell + gap;
  const gridX = x;
  const gridY = 1018;
  const cells = [];
  for (let col = 0; col < 12; col += 1) {
    for (let row = 0; row < 7; row += 1) {
      const date = addDays(firstWeekStart, col * 7 + row);
      const count = map.get(date) ?? 0;
      const future = date > anchor;
      cells.push(
        `<rect x="${(gridX + col * pitch).toFixed(1)}" y="${gridY + row * pitch}" width="${cell}" height="${cell}" rx="3" fill="${
          t.heat[contributionLevel(count)]
        }"${future ? ' opacity="0.25"' : ""}/>`
      );
    }
  }

  const sideX = 740;
  const legendY = 1030;
  const squareSize = 9;
  const legendSquares = [0, 1, 2, 3, 4]
    .map(
      (level, index) =>
        `<rect x="${sideX + 36 + index * 12}" y="${legendY - 7.5}" width="${squareSize}" height="${squareSize}" rx="2" fill="${t.heat[level]}"/>`
    )
    .join("");

  const num = (value, unit = "") =>
    `<tspan font-weight="700" fill="${t.ink}" font-size="11.2">${value}</tspan>${unit}`;
  const joinParts = (parts, gap = 7) =>
    parts
      .map((part, index) =>
        index === 0
          ? part
          : `<tspan dx="${gap}" fill="${t.hair}">·</tspan><tspan dx="${gap}">${part}</tspan>`
      )
      .join("");

  return `<g>
  <text x="${x}" y="906" class="display" font-size="25" font-style="italic" font-weight="700" letter-spacing="-0.3" fill="${t.ink}">${esc(github.login ?? "sillynobu")}</text>
  ${panelArrow(t, right, 906)}
  <text x="${x}" y="924" class="serif" font-size="11.6" font-style="italic" fill="${t.soft}">building in public since ${esc(since || "day one")}</text>

  <text x="${x - 2}" y="1000" class="display" font-size="${bigSize}" font-weight="800" letter-spacing="-3" fill="${t.ink}">${total}</text>
  <text x="${(x - 2 + numberWidth + 9).toFixed(1)}" y="994" class="display" font-size="22" font-style="italic" font-weight="600" fill="${t.soft}">contributions</text>

  ${cells.join("\n  ")}

  <text x="${sideX}" y="${legendY}" class="mono" font-size="8" fill="${t.muted}">LESS</text>
  ${legendSquares}
  <text x="${sideX + 36 + 5 * 12 + 2}" y="${legendY}" class="mono" font-size="8" fill="${t.muted}">MORE</text>
  <text x="${right}" y="${legendY}" text-anchor="end" class="mono" font-size="8" font-weight="700" letter-spacing="1.2" fill="${t.accent}">LAST 12 WEEKS</text>
  <line x1="${sideX}" y1="${legendY + 10}" x2="${right}" y2="${legendY + 10}" stroke="${t.hair}" stroke-width="1"/>

  <text x="${sideX}" y="${legendY + 35}" class="mono" font-size="9.4" fill="${t.soft}">${joinParts([
    `${num(publicRepos)} public repos`,
    `${num(activeDays)} active days`,
  ])}</text>
  <text x="${sideX}" y="${legendY + 55}" class="mono" font-size="9.4" fill="${t.soft}">${joinParts([
    `${num(streak, "-day")} streak`,
    `${num(best, "-day")} best`,
  ])}</text>
  <rect x="${sideX}" y="${legendY + 71}" width="6.5" height="6.5" fill="${t.accentFill}"/>
  <text x="${sideX + 13}" y="${legendY + 78}" class="mono" font-size="9.4" fill="${t.soft}">${num(last30)} contributions · last 30 days</text>
  </g>`;
}

// ---------------------------------------------------------------------------
// Scenic footer (ridges + sun)
// ---------------------------------------------------------------------------

function footerBlock(t) {
  return `<g>
  <circle cx="890" cy="1186" r="24" fill="${t.accentFill}"/>
  <path d="M0 1190 L56 1180 L118 1186 L184 1174 L246 1184 L316 1178 L384 1188 L456 1176 L530 1186 L606 1180 L680 1188 L754 1178 L824 1186 L890 1180 L944 1188 L1000 1182 L1000 ${H} L0 ${H} Z" fill="${t.ridgeBack}"/>
  <path d="M0 1202 L70 1190 L140 1198 L214 1186 L286 1198 L360 1190 L434 1200 L508 1190 L584 1200 L660 1192 L734 1202 L808 1190 L880 1198 L946 1192 L1000 1198 L1000 ${H} L0 ${H} Z" fill="${t.band}"/>
  </g>`;
}

// ---------------------------------------------------------------------------
// Full poster
// ---------------------------------------------------------------------------

export function renderPoster(profile, stats, themeName) {
  const t = themes[themeName];
  if (!t) throw new Error(`Unknown theme: ${themeName}`);
  if (!stats?.github || !stats?.leetcode) {
    throw new Error("renderPoster needs github and leetcode stats");
  }

  const name = profile.name ?? "nobu";
  const title = `${name} — Field Notes`;
  const solved = stats.leetcode.solved?.all ?? 0;
  const total = stats.github.totalContributions ?? 0;
  const desc = `Field Notes poster for ${name}, a DevOps engineer and a software developer. Giant NOBU masthead, FIELD NOTES headline, and a night-desk collage looking out over a lighthouse, fort, minaret and sailboat. Sections: 01 About Me, 02 Tech Stack (16 tools; favorites CSS, JavaScript and Python), 03 Featured Projects led by Eclipse — a new private browser on Chromium, Electron and TypeScript with its first beta soon — plus ApiLab, nobu-lang, ascii-motion and pc-remote. 04 LeetCode Log: live stats with ${solved} solved, difficulty bars, recently solved problems and 30-day activity. 05 GitHub Stats: live ${total} contributions, 12-week heatmap, streaks, public repos and last-30-day activity. The poster ends on layered ridgelines and a setting sun.`;

  const body = [
    `<rect width="${W}" height="${H}" fill="${t.paper}"/>`,
    paperTexture(t, W, H),
    masthead(t, profile),
    heroBlock(t, profile),

    // ---- row 1 ----
    `<line x1="324" y1="344" x2="324" y2="824" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`,
    `<line x1="634" y1="344" x2="634" y2="824" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`,
    sectionHeading(t, 28, 382, "01", "About Me", 282),
    sectionHeading(t, 340, 382, "02", "Tech Stack", 280),
    sectionHeading(t, 650, 382, "03", "Featured Projects", 322),
    aboutBlock(t),
    stackBlock(t),
    projectsBlock(t),
    `<line x1="28" y1="824" x2="972" y2="824" stroke="${t.rule}" stroke-width="1.5"/>`,

    // ---- row 2 ----
    `<line x1="500" y1="824" x2="500" y2="1150" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`,
    sectionHeading(t, 28, 862, "04", "LeetCode Log", 458),
    sectionHeading(t, 514, 862, "05", "GitHub Stats", 458),
    leetcodeBlock(t, stats.leetcode),
    githubBlock(t, stats.github),
    `<line x1="28" y1="1150" x2="972" y2="1150" stroke="${t.rule}" stroke-width="1.5"/>`,

    // ---- footer ----
    footerBlock(t),
  ].join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="posterTitle posterDesc">
  <title id="posterTitle">${esc(title)}</title>
  <desc id="posterDesc">${esc(desc)}</desc>
  ${styleTag()}
  ${body}
</svg>
`;
}
