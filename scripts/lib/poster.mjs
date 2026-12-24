import { readFileSync } from "node:fs";
import { themes } from "./themes.mjs";
import { aboutArt, heroArt, paperTexture, projectThumb, stackGlyph } from "./poster-art.mjs";

// Display and mono fonts are embedded (SIL OFL, see ./fonts) so the poster keeps
// the same typography on GitHub regardless of the viewer's operating system.
const fontBase64 = (file) =>
  readFileSync(new URL(`./fonts/${file}`, import.meta.url)).toString("base64");

const EMBEDDED_FONTS = `
    @font-face { font-family: 'Field Display'; font-style: normal; font-weight: 400 900; src: url(data:font/woff2;base64,${fontBase64(
      "playfair-display-latin.woff2"
    )}) format('woff2'); }
    @font-face { font-family: 'Field Display'; font-style: italic; font-weight: 400 900; src: url(data:font/woff2;base64,${fontBase64(
      "playfair-display-italic-latin.woff2"
    )}) format('woff2'); }
    @font-face { font-family: 'Field Mono'; font-style: normal; font-weight: 100 800; src: url(data:font/woff2;base64,${fontBase64(
      "jetbrains-mono-latin.woff2"
    )}) format('woff2'); }`;

const FONTS = {
  display: "'Field Display', 'Playfair Display', 'Bodoni MT', Didot, Georgia, 'Times New Roman', serif",
  serif: "Georgia, 'Times New Roman', 'Noto Serif', serif",
  mono: "'Field Mono', 'JetBrains Mono', 'Cascadia Mono', Consolas, Menlo, monospace",
  sans: "'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
  cjk: "'Yu Gothic', 'Hiragino Sans', 'Noto Sans CJK JP', 'MS Gothic', sans-serif",
};

const W = 1000;
const H = 1416;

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

function truncate(text, max = 32) {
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
  return `<text x="${x}" y="${y}" class="display" font-size="${size}" font-weight="700" fill="${t.accent}">${num}.</text>
  <text x="${x + offset}" y="${y}" class="display" font-size="${size}" font-weight="700" fill="${t.ink}">${esc(title)}</text>
  <line x1="${x}" y1="${y + 11}" x2="${x + width}" y2="${y + 11}" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`;
}

// ---------------------------------------------------------------------------
// Masthead + hero
// ---------------------------------------------------------------------------

function masthead(t, profile) {
  const vol = String(profile.volume ?? "VOL. 01").toLowerCase();
  return `<rect x="28" y="20" width="8" height="8" fill="${t.accentFill}"/>
  <text x="43" y="28.5" class="serif" font-size="13.5" font-weight="700" fill="${t.ink}">GitHub</text>
  <text x="91" y="28.5" class="mono" font-size="11" fill="${t.muted}">/</text>
  <text x="102" y="28.5" class="mono" font-size="12" fill="${t.soft}">${esc(profile.github)}</text>
  <line x1="180" y1="24" x2="388" y2="24" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>
  <text x="505" y="28.5" text-anchor="middle" class="serif" font-size="14" font-weight="700" fill="${t.ink}">Developer · Learner · Builder</text>
  <line x1="618" y1="24" x2="772" y2="24" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>
  <text x="972" y="28.5" text-anchor="end"><tspan class="serif" font-size="13.5" font-weight="700" fill="${t.ink}">${esc(profile.location.split(",")[0])}, Egypt</tspan><tspan class="mono" font-size="10.8" fill="${t.muted}"> / ${esc(vol)}</tspan></text>`;
}

function heroBlock(t, profile) {
  const roleParts = String(profile.role ?? "").split("·").map((part) => part.trim());
  return `<text x="20" y="202" class="display" font-size="164" font-weight="700" letter-spacing="-1" fill="${t.ink}">${esc(
    String(profile.name ?? "nobu").toUpperCase()
  )}</text>
  <line x1="516" y1="92" x2="516" y2="208" stroke="${t.rule}" stroke-opacity="0.7" stroke-width="1.4"/>
  <text x="531" y="137" class="display" font-size="25" font-style="italic" font-weight="600" fill="${t.ink}">Build.</text>
  <text x="531" y="167" class="display" font-size="25" font-style="italic" font-weight="600" fill="${t.ink}">Explore.</text>
  <text x="531" y="197" class="display" font-size="25" font-style="italic" font-weight="600" fill="${t.ink}">Improve.</text>

  <text x="24" y="288" class="display" font-size="74" font-weight="700" font-style="italic" letter-spacing="-0.5" fill="${t.accentFill}">FIELD NOTES<tspan dx="4"> ///</tspan></text>

  <text x="28" y="330" class="display" font-size="27" font-weight="700" fill="${t.ink}">${esc(roleParts[0])}<tspan fill="${t.accent}"> · </tspan>${esc(roleParts[1] ?? "")}</text>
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
    `<tspan font-weight="700" fill="${t.ink}">Hey, I'm nobu</tspan> — a DevOps`,
    "engineer &amp; software dev in",
    "Alexandria. I like CSS, JS,",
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
  <text x="668" y="${top + 17}" class="display" font-size="16.5" font-weight="700" fill="${t.ink}">${esc(project.name)}</text>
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
// 04 Currently Learning
// ---------------------------------------------------------------------------

function learningBlock(t) {
  return `<g>
  <rect x="28.5" y="891.5" width="15" height="15" rx="2.5" fill="none" stroke="${t.ink}" stroke-width="1.5"/>
  <path d="M32 899.5 l3.4 3.4 l6.8 -7.4" fill="none" stroke="${t.accentFill}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="52" y="906" class="display" font-size="21" font-weight="700" fill="${t.ink}">Python</text>
  <text x="52" y="923" class="serif" font-size="11.2" font-style="italic" fill="${t.soft}">the only thing on the study list.</text>

  <line x1="28" y1="937" x2="268" y2="937" stroke="${t.hair}" stroke-width="1"/>
  <text x="28" y="955" class="mono" font-size="8.5" font-weight="700" letter-spacing="1.5" fill="${t.accent}">IN PRACTICE</text>

  <rect x="28" y="967" width="4" height="4" fill="${t.accentFill}"/>
  <text x="40" y="975" class="serif" font-size="12.4" font-weight="700" fill="${t.ink}">nobu-lang</text>
  <text x="40" y="990" class="serif" font-size="10.4" fill="${t.soft}">lexer → parser → AST → evaluator</text>

  <rect x="28" y="1003.5" width="4" height="4" fill="${t.accentFill}"/>
  <text x="40" y="1011.5" class="serif" font-size="12.4" font-weight="700" fill="${t.ink}">ascii-motion</text>
  <text x="40" y="1026.5" class="serif" font-size="10.4" fill="${t.soft}">Pygame + NumPy ASCII animations</text>

  <rect x="28" y="1080" width="3" height="58" fill="${t.accentFill}"/>
  <text x="42" y="1100" class="display" font-size="18" font-style="italic" font-weight="600" fill="${t.ink}">Learn by building.</text>
  <text x="42" y="1122" class="display" font-size="18" font-style="italic" font-weight="600" fill="${t.ink}">Ship to learn.</text>
  <text x="42" y="1142" class="mono" font-size="8.3" letter-spacing="1" fill="${t.muted}">— FIELD NOTE TO SELF</text>
  </g>`;
}

// ---------------------------------------------------------------------------
// 05 Field Kit
// ---------------------------------------------------------------------------

function fieldKitBlock(t) {
  return `<g>
  <text x="288" y="896" class="mono" font-size="8.5" font-weight="700" letter-spacing="1.4" fill="${t.accent}">FAVORITES</text>
  <text x="288" y="913" class="display" font-size="15.2" font-weight="700" fill="${t.ink}">CSS · JavaScript · Python</text>
  <line x1="288" y1="923" x2="514" y2="923" stroke="${t.hair}" stroke-width="1"/>

  <text x="288" y="941" class="mono" font-size="8.5" font-weight="700" letter-spacing="1.4" fill="${t.accent}">WEB</text>
  <text x="288" y="958" class="serif" font-size="11.2" fill="${t.soft}">HTML · TypeScript · Bootstrap · React</text>
  <text x="288" y="975" class="serif" font-size="11.2" fill="${t.soft}">Express · Node.js · Electron · discord.js</text>
  <line x1="288" y1="985" x2="514" y2="985" stroke="${t.hair}" stroke-width="1"/>

  <text x="288" y="1003" class="mono" font-size="8.5" font-weight="700" letter-spacing="1.4" fill="${t.accent}">OPS &amp; TOOLS</text>
  <text x="288" y="1020" class="serif" font-size="11.2" fill="${t.soft}">Linux · Docker · Git · GitHub · Figma</text>

  <rect x="288.5" y="1049.5" width="225" height="85" rx="5" fill="${t.night}" stroke="${t.hair}" stroke-opacity="0.55"/>
  <text x="298" y="1069" class="mono" font-size="9.4" fill="${t.cream}"><tspan font-weight="700">nobu@alexandria</tspan><tspan fill="${t.accentFill}">:~$</tspan> cat now.txt</text>
  <text x="298" y="1086" class="mono" font-size="9.4" fill="${t.cream}"><tspan fill="${t.creamSoft}">learning :</tspan> Python</text>
  <text x="298" y="1103" class="mono" font-size="9.4" fill="${t.cream}"><tspan fill="${t.creamSoft}">building :</tspan> Eclipse</text>
  <text x="298" y="1120" class="mono" font-size="9.4" fill="${t.cream}"><tspan fill="${t.creamSoft}">status   :</tspan> <tspan fill="${t.accentFill}">first beta soon</tspan></text>
  </g>`;
}

// ---------------------------------------------------------------------------
// 06 LeetCode log
// ---------------------------------------------------------------------------

function leetcodeBlock(t, leetcode) {
  const x = 534;
  const right = 746;
  const solved = leetcode.solved ?? {};
  const easy = Number(solved.easy ?? 0);
  const medium = Number(solved.medium ?? 0);
  const hard = Number(solved.hard ?? 0);
  const total = Number(solved.all ?? easy + medium + hard);
  const streak = Number(leetcode.streak ?? 0);
  const activeDays = Number(leetcode.activeDays ?? 0);
  const accepted = Number(leetcode.acceptedSubmissions ?? 0);
  const contest = leetcode.contest && Number(leetcode.contest.rating) > 0 ? leetcode.contest : null;

  const bigSize = total >= 1000 ? 46 : total >= 100 ? 54 : 60;
  const numberWidth = String(total).length * bigSize * 0.62;

  const rows = [
    ["EASY", easy, t.easy],
    ["MEDIUM", medium, t.medium],
    ["HARD", hard, t.hard],
  ];
  const scale = Math.max(1, total);
  const diff = rows
    .map(([label, count, color], index) => {
      const baseline = 998 + index * 16;
      const fill = count > 0 ? Math.max(7, Math.min(116, (116 * count) / scale)) : 0;
      return `<text x="${x}" y="${baseline}" class="mono" font-size="8.4" font-weight="700" letter-spacing="0.8" fill="${t.soft}">${label}</text>
  <rect x="590" y="${baseline - 7}" width="116" height="5" rx="2.5" fill="${t.track}"/>
  ${fill > 0 ? `<rect x="590" y="${baseline - 7}" width="${fill.toFixed(1)}" height="5" rx="2.5" fill="${color}"/>` : ""}
  <text x="${right}" y="${baseline}" text-anchor="end" class="mono" font-size="11.5" font-weight="700" fill="${t.ink}">${count}</text>`;
    })
    .join("\n  ");

  const recent = Array.isArray(leetcode.recent) ? leetcode.recent.slice(0, 3) : [];
  const recentSvg =
    recent.length > 0
      ? recent
          .map((item, index) => {
            const baseline = 1068 + index * 14;
            const cy = baseline - 4;
            return `<circle cx="540" cy="${cy}" r="5" fill="none" stroke="${t.accentFill}" stroke-width="1.4"/>
  <path d="M537.4 ${cy} l1.9 2 l3.2 -3.8" fill="none" stroke="${t.accentFill}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="551" y="${baseline}" class="serif" font-size="11.2" fill="${t.ink}">${esc(truncate(item.title, 32))}</text>`;
          })
          .join("\n  ")
      : `<text x="${x}" y="1068" class="serif" font-size="11.2" font-style="italic" fill="${t.muted}">No accepted runs yet.</text>`;

  const anchor = anchorDay(leetcode.fetchedAt);
  const submissionMap = new Map(
    Object.entries(leetcode.submissions ?? {}).map(([date, count]) => [date, Number(count)])
  );
  const last30 = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    last30.push(submissionMap.get(addDays(anchor, -offset)) ?? 0);
  }
  const maxSubmission = Math.max(1, ...last30);
  const barWidth = 4.4;
  const step = (212 - barWidth) / 29;
  const bars = last30
    .map((count, index) => {
      const height = count > 0 ? Math.max(7, Math.round((24 * count) / maxSubmission)) : 2;
      const y = 1150 - height;
      return `<rect x="${(x + index * step).toFixed(2)}" y="${y}" width="${barWidth}" height="${height}" rx="${Math.min(2.2, height / 2).toFixed(1)}" fill="${count > 0 ? t.accentFill : t.track}"/>`;
    })
    .join("\n  ");

  let footer;
  if (contest) {
    footer = `<text x="${x}" y="1168" class="mono" font-size="8.3" fill="${t.soft}"><tspan font-weight="700" fill="${t.ink}" font-size="10">${activeDays}</tspan> days<tspan dx="7" fill="${t.hair}">·</tspan><tspan dx="7" font-weight="700" fill="${t.ink}" font-size="10">${streak}-day</tspan> streak<tspan dx="7" fill="${t.hair}">·</tspan><tspan dx="7" font-weight="700" fill="${t.ink}" font-size="10">${accepted}</tspan> AC<tspan dx="7" fill="${t.hair}">·</tspan><tspan dx="7" font-weight="700" fill="${t.ink}" font-size="10">${Math.round(Number(contest.rating))}</tspan> rating</text>`;
  } else {
    footer = `<text x="${x}" y="1168" class="mono" font-size="9.2" fill="${t.soft}"><tspan font-weight="700" fill="${t.ink}" font-size="10.6">${activeDays}</tspan> active days<tspan dx="9" fill="${t.hair}">·</tspan><tspan dx="9" font-weight="700" fill="${t.ink}" font-size="10.6">${streak}-day</tspan> streak<tspan dx="9" fill="${t.hair}">·</tspan><tspan dx="9" font-weight="700" fill="${t.ink}" font-size="10.6">${accepted}</tspan> AC</text>`;
  }

  return `<g>
  <text x="${x}" y="898" class="display" font-size="22" font-style="italic" font-weight="700" fill="${t.ink}">${esc(leetcode.username)}</text>
  <path d="M735 896 l10 -10 M738 886 h7 v7" fill="none" stroke="${t.accentFill}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="${x}" y="915" class="serif" font-size="11.2" font-style="italic" fill="${t.soft}">Keep solving. Keep growing.</text>

  <text x="${x - 2}" y="976" class="display" font-size="${bigSize}" font-weight="700" letter-spacing="-2" fill="${t.ink}">${total}</text>
  <text x="${(x + numberWidth + 4).toFixed(1)}" y="973" class="display" font-size="18" font-style="italic" font-weight="600" fill="${t.soft}">solved</text>

  ${diff}

  <text x="${x}" y="1052" class="mono" font-size="8.4" font-weight="700" letter-spacing="1.2" fill="${t.accent}">RECENTLY SOLVED</text>
  ${recentSvg}

  <text x="${x}" y="1116" class="mono" font-size="8.4" font-weight="700" letter-spacing="1.2" fill="${t.accent}">ACTIVITY · LAST 30 DAYS</text>
  <line x1="${x}" y1="1150.5" x2="${right}" y2="1150.5" stroke="${t.hair}" stroke-width="1"/>
  ${bars}
  ${footer}
  </g>`;
}

// ---------------------------------------------------------------------------
// 07 GitHub stats
// ---------------------------------------------------------------------------

function githubBlock(t, github) {
  const x = 766;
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
  const bigSize = total >= 1000 ? 44 : total >= 100 ? 54 : 58;

  // 12-week pulse: 12 columns x 7 rows (Monday first), future days faded.
  const lastWeekStart = startOfWeekMonday(anchor);
  const firstWeekStart = addDays(lastWeekStart, -11 * 7);
  const cell = 12;
  const gap = 3;
  const pitch = cell + gap;
  const gridX = 766 + (206 - (12 * pitch - gap)) / 2;
  const gridY = 986;
  const cells = [];
  for (let col = 0; col < 12; col += 1) {
    for (let row = 0; row < 7; row += 1) {
      const date = addDays(firstWeekStart, col * 7 + row);
      const count = map.get(date) ?? 0;
      const future = date > anchor;
      cells.push(
        `<rect x="${(gridX + col * pitch).toFixed(1)}" y="${gridY + row * pitch}" width="${cell}" height="${cell}" rx="2.5" fill="${
          t.heat[contributionLevel(count)]
        }"${future ? ' opacity="0.25"' : ""}/>`
      );
    }
  }

  const legendY = 1106;
  const legendSquares = [0, 1, 2, 3, 4]
    .map(
      (level, index) =>
        `<rect x="${843 + index * 11}" y="${legendY}" width="8" height="8" rx="2" fill="${t.heat[level]}"/>`
    )
    .join("");

  return `<g>
  <text x="${x}" y="896" class="mono" font-size="8.5" font-weight="700" letter-spacing="1.3" fill="${t.accent}">LAST 12 MONTHS</text>
  <text x="${x - 2}" y="952" class="display" font-size="${bigSize}" font-weight="700" letter-spacing="-1.5" fill="${t.ink}">${total}</text>
  <text x="${x + (String(total).length * bigSize * 0.6 + 6).toFixed(1)}" y="950" class="mono" font-size="9.3" fill="${t.soft}">contributions</text>
  <rect x="${x}" y="960" width="5.5" height="5.5" fill="${t.accentFill}"/>
  <text x="${x + 11}" y="970" class="serif" font-size="11.2" font-style="italic" fill="${t.soft}">building in public since ${esc(since || "day one")}</text>

  ${cells.join("\n  ")}

  <text x="818" y="1113.5" class="mono" font-size="8" fill="${t.muted}">LESS</text>
  ${legendSquares}
  <text x="902" y="1113.5" class="mono" font-size="8" fill="${t.muted}">MORE</text>

  <text x="${x}" y="1130" class="mono" font-size="9.2" fill="${t.soft}"><tspan font-weight="700" fill="${t.ink}" font-size="10.6">${publicRepos}</tspan> public repos<tspan dx="8" fill="${t.hair}">·</tspan><tspan dx="8" font-weight="700" fill="${t.ink}" font-size="10.6">${activeDays}</tspan> active days</text>
  <text x="${x}" y="1146" class="mono" font-size="9.2" fill="${t.soft}"><tspan font-weight="700" fill="${t.ink}" font-size="10.6">${streak}-day</tspan> streak<tspan dx="8" fill="${t.hair}">·</tspan><tspan dx="8" font-weight="700" fill="${t.ink}" font-size="10.6">${best}-day</tspan> best</text>
  <rect x="${x}" y="1152.5" width="6" height="6" fill="${t.accentFill}"/>
  <text x="${x + 12}" y="1159" class="mono" font-size="9.2" fill="${t.soft}"><tspan font-weight="700" fill="${t.ink}" font-size="10.6">${last30}</tspan> contributions · last 30 days</text>
  </g>`;
}

// ---------------------------------------------------------------------------
// Notebook strip + footer
// ---------------------------------------------------------------------------

function notebookBlock(t) {
  const head = (x, text) =>
    `<text x="${x}" y="1214" class="mono" font-size="12" font-weight="700" letter-spacing="0.5" fill="${t.ink}"><tspan fill="${t.accent}">//</tspan> ${esc(text)}</text>`;

  const noteLines = [
    [`<tspan font-weight="700" fill="${t.ink}">Learning:</tspan>`, "Python"],
    [`<tspan font-weight="700" fill="${t.ink}">Building:</tspan>`, "Eclipse — private build"],
    [`<tspan font-weight="700" fill="${t.ink}">Next ship:</tspan>`, "Eclipse first beta"],
    [`<tspan font-weight="700" fill="${t.ink}">Desk:</tspan>`, "ricing Windows with winfetch"],
  ];
  const notes = noteLines
    .map(([label, rest], index) => {
      const baseline = 1238 + index * 18;
      return `<rect x="28" y="${baseline - 8}" width="4" height="4" fill="${t.accentFill}"/>
  <text x="40" y="${baseline}" class="serif" font-size="11.3" fill="${t.soft}">${label} ${esc(rest)}</text>`;
    })
    .join("\n  ");

  const buildLines = [
    ["[✓]", false, "nobu-lang", "a tiny interpreter"],
    ["[✓]", false, "ascii-motion", "Pygame animations"],
    ["[✓]", false, "ApiLab", "HTTP API testing CLI"],
    ["[✓]", false, "pc-remote", "dashboard for your PC"],
    ["[..]", true, "Eclipse", "first beta soon"],
  ];
  const buildLog = buildLines
    .map(([mark, hot, name, rest], index) => {
      const baseline = 1237 + index * 14;
      const markColor = hot ? t.accent : t.accentFill;
      const nameColor = hot ? t.accent : t.ink;
      const restColor = hot ? t.soft : t.soft;
      return `<text x="260" y="${baseline}" class="mono" font-size="9.2" fill="${markColor}">${mark}</text>
  <text x="292" y="${baseline}" class="serif" font-size="10.8" fill="${restColor}"><tspan font-weight="700" fill="${nameColor}">${esc(name)}</tspan> — ${esc(rest)}</text>`;
    })
    .join("\n  ");

  const signals = [
    ["GitHub", "sillynobu"],
    ["LeetCode", "sillynobu"],
    ["Chess.com", "imnobubtw"],
    ["Spotify", "playlists on repeat"],
    ["Discord", "ifkenhatethislife"],
  ];
  const signalLines = signals
    .map(([name, handle], index) => {
      const baseline = 1237 + index * 14;
      return `<text x="508" y="${baseline}" class="serif" font-size="10.8" fill="${t.soft}"><tspan font-weight="700" fill="${t.ink}">${esc(name)}</tspan> — ${esc(handle)}</text>`;
    })
    .join("\n  ");

  return `<g>
  <line x1="28" y1="1186" x2="972" y2="1186" stroke="${t.rule}" stroke-width="1.5"/>
  <line x1="248" y1="1196" x2="248" y2="1298" stroke="${t.rule}" stroke-opacity="0.5" stroke-width="1"/>
  <line x1="496" y1="1196" x2="496" y2="1298" stroke="${t.rule}" stroke-opacity="0.5" stroke-width="1"/>
  <line x1="744" y1="1196" x2="744" y2="1298" stroke="${t.rule}" stroke-opacity="0.5" stroke-width="1"/>

  ${head(28, "Lab Notebook")}
  ${notes}

  ${head(260, "Build Log")}
  ${buildLog}

  ${head(508, "Signals")}
  ${signalLines}

  ${head(756, "Quote")}
  <text x="756" y="1248" class="display" font-size="16.5" font-style="italic" font-weight="600" fill="${t.ink}">“Talk is cheap.</text>
  <text x="756" y="1270" class="display" font-size="16.5" font-style="italic" font-weight="600" fill="${t.ink}">Show me the code.”</text>
  <text x="756" y="1288" class="mono" font-size="8.4" letter-spacing="1.1" fill="${t.accent}">— LINUS TORVALDS</text>
  </g>`;
}

function footerBlock(t) {
  return `<g>
  <circle cx="890" cy="1326" r="25" fill="${t.accentFill}"/>
  <path d="M0 1326 L58 1314 L118 1320 L186 1308 L244 1318 L318 1312 L386 1322 L462 1310 L536 1320 L612 1314 L690 1322 L770 1310 L842 1318 L910 1310 L1000 1320 L1000 ${H} L0 ${H} Z" fill="${t.ridgeBack}"/>
  <path d="M0 1338 L76 1326 L148 1334 L224 1320 L296 1332 L372 1324 L448 1336 L524 1326 L602 1336 L678 1328 L750 1338 L828 1326 L902 1334 L956 1328 L1000 1334 L1000 ${H} L0 ${H} Z" fill="${t.band}"/>

  <text x="28" y="1383" class="display" font-size="17.5" font-weight="700" fill="${t.cream}">Let's connect :</text>
  <text x="164" y="1371" class="mono" font-size="9.6" fill="${t.cream}" opacity="0.92">GitHub / sillynobu · X / @sillynobu · LeetCode / sillynobu · Chess.com / imnobubtw</text>
  <text x="164" y="1388" class="mono" font-size="9.6" fill="${t.cream}" opacity="0.92">Spotify / playlists on repeat · Discord / ifkenhatethislife · guns.lol/nobu.</text>
  <text x="972" y="1371" text-anchor="end" class="mono" font-size="9.6" font-weight="700" letter-spacing="1.3" fill="${t.cream}">STAY CURIOUS.</text>
  <text x="972" y="1388" text-anchor="end" class="mono" font-size="9.6" font-weight="700" letter-spacing="1.3" fill="${t.cream}">KEEP BUILDING. <tspan fill="${t.accentFill}">///</tspan></text>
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

  const role = profile.role ?? "DevOps engineer · software dev";
  const title = `${profile.name ?? "nobu"} — Field Notes`;
  const desc = `Editorial Field Notes poster for ${profile.name ?? "nobu"} (${role}), a DevOps engineer and software dev in Alexandria, Egypt. Sections: About Me, Tech Stack, Featured Projects led by Eclipse — a new browser on Chromium, Electron and TypeScript with its first beta soon — Currently Learning (Python), Field Kit, live LeetCode log (${stats.leetcode.solved?.all ?? 0} solved) and GitHub stats (${stats.github.totalContributions ?? 0} contributions), Lab Notebook, Build Log, Signals, a quote, and links.`;

  const body = [
    `<rect width="${W}" height="${H}" fill="${t.paper}"/>`,
    paperTexture(t, W, H),
    masthead(t, profile),
    heroBlock(t, profile),

    // ---- main grid ----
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
    `<line x1="278" y1="824" x2="278" y2="1186" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`,
    `<line x1="524" y1="824" x2="524" y2="1186" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`,
    `<line x1="756" y1="824" x2="756" y2="1186" stroke="${t.rule}" stroke-opacity="0.55" stroke-width="1"/>`,
    sectionHeading(t, 28, 862, "04", "Currently Learning", 240, 19.5, 38),
    sectionHeading(t, 288, 862, "05", "Field Kit", 226, 19.5, 38),
    sectionHeading(t, 534, 862, "06", "LeetCode Log", 212, 19.5, 38),
    sectionHeading(t, 766, 862, "07", "GitHub Stats", 206, 19.5, 38),
    learningBlock(t),
    fieldKitBlock(t),
    leetcodeBlock(t, stats.leetcode),
    githubBlock(t, stats.github),

    // ---- notebook + footer ----
    notebookBlock(t),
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
