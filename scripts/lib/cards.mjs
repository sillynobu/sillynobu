import { themes } from "./themes.mjs";

const FONTS = {
  serif:
    "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, 'Times New Roman', serif",
  mono:
    "'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
  sans:
    "'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
};

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];
const MONTHS_TITLE = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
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

function formatUpdated(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getUTCDate()).padStart(2, "0")} ${
    MONTHS[date.getUTCMonth()]
  } ${date.getUTCFullYear()}`;
}

function formatMonthYear(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${MONTHS_TITLE[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function startOfWeekMonday(iso) {
  const date = parseDay(iso);
  const offset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - offset);
  return isoDay(date);
}

function bigNumberSize(value) {
  const digits = String(value).length;
  if (digits <= 2) return 118;
  if (digits === 3) return 100;
  if (digits === 4) return 84;
  return 70;
}

function truncate(text, max = 26) {
  const clean = String(text ?? "").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function styleTag(includeBlink = false) {
  return `<style>
    text { font-kerning: normal; }
    .serif { font-family: ${FONTS.serif}; }
    .mono { font-family: ${FONTS.mono}; }
    .sans { font-family: ${FONTS.sans}; }
    ${
      includeBlink
        ? `.blink { animation: blink 1.9s steps(1, end) infinite; }
    @keyframes blink { 0%, 58% { opacity: 1; } 59%, 100% { opacity: .18; } }
    @media (prefers-reduced-motion: reduce) { .blink { animation: none; } }`
        : ""
    }
  </style>`;
}

function document({ title, desc, width, height, theme, body, blink = false }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="svg-title svg-desc">
  <title id="svg-title">${esc(title)}</title>
  <desc id="svg-desc">${esc(desc)}</desc>
  ${styleTag(blink)}
  <defs>
    <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M 22 0 L 0 0 0 22" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    </pattern>
    <clipPath id="card-clip">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16"/>
    </clipPath>
  </defs>
  <g clip-path="url(#card-clip)">
    <rect x="0" y="0" width="${width}" height="${height}" fill="${theme.bg}"/>
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#grid)" opacity="0.55"/>
    ${body}
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="none" stroke="${theme.line}" stroke-width="1"/>
</svg>
`;
}

function cardHeader(theme, figure, title, updatedAt) {
  return `<text x="28" y="35" class="mono" font-size="12" font-weight="700" letter-spacing="1.8" fill="${theme.accent}">${esc(
    figure
  )}</text>
  <text x="95" y="35" class="mono" font-size="12" font-weight="400" letter-spacing="1.8" fill="${theme.muted}">/</text>
  <text x="108" y="35" class="mono" font-size="12" font-weight="700" letter-spacing="1.8" fill="${theme.ink}">${esc(
    title
  )}</text>
  <text x="612" y="35" text-anchor="end" class="mono" font-size="11.5" letter-spacing="1.2" fill="${theme.muted}">UPDATED ${esc(
    updatedAt
  )}</text>
  <line x1="28" y1="52" x2="612" y2="52" stroke="${theme.line}" stroke-width="1"/>`;
}

function metricsRow(items, baseline, theme) {
  // Numbers are bold and slightly larger; labels stay soft. If a fourth metric
  // (contest rating) appears, the row scales down just enough to stay on one line.
  let chosen = null;
  for (const scale of [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7]) {
    for (const gap of [7, 5, 4]) {
      const valueSize = 23 * scale;
      const labelSize = 15 * scale;
      let width = 0;
      items.forEach((item, index) => {
        width +=
          item.value.length * valueSize * 0.6 +
          labelSize * 0.35 +
          item.label.length * labelSize * 0.6;
        if (index < items.length - 1) width += 3.2 + gap * 2;
      });
      if (width <= 584) {
        chosen = { valueSize, labelSize, gap };
        break;
      }
    }
    if (chosen) break;
  }
  chosen ??= { valueSize: 16.1, labelSize: 10.5, gap: 4 };

  let x = 28;
  const out = [];
  items.forEach((item, index) => {
    const valueWidth = item.value.length * chosen.valueSize * 0.6;
    const labelWidth = item.label.length * chosen.labelSize * 0.6;
    out.push(
      `<text x="${x.toFixed(1)}" y="${baseline}" class="mono" font-size="${chosen.valueSize.toFixed(
        1
      )}" font-weight="700" fill="${theme.ink}">${esc(
        item.value
      )}<tspan dx="${(chosen.labelSize * 0.35).toFixed(1)}" font-size="${chosen.labelSize.toFixed(
        1
      )}" font-weight="400" fill="${theme.soft}">${esc(item.label)}</tspan></text>`
    );
    x += valueWidth + chosen.labelSize * 0.35 + labelWidth;
    if (index < items.length - 1) {
      x += chosen.gap;
      out.push(
        `<circle cx="${(x + 1.6).toFixed(1)}" cy="${baseline - 5}" r="1.6" fill="${theme.line}"/>`
      );
      x += 3.2 + chosen.gap;
    }
  });
  return out.join("\n  ");
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

export function renderHero(profile, themeName) {
  const theme = themes[themeName];
  if (!theme) throw new Error(`Unknown theme: ${themeName}`);

  const width = 640;
  const height = 300;
  const building = profile.building ?? {};
  const place = [String(profile.location ?? "").toUpperCase(), String(profile.coordinates ?? "").toUpperCase()]
    .filter(Boolean)
    .join(" · ");
  const tagline = Array.isArray(profile.tagline) ? profile.tagline : [profile.tagline ?? ""];
  const volume = profile.volume ?? "VOL. 01";

  const body = `<rect x="28" y="26" width="7" height="7" fill="${theme.accentFill}"/>
  <text x="43" y="35" class="mono" font-size="12.5" font-weight="700" letter-spacing="2.2" fill="${theme.ink}">FIELD NOTES</text>
  <text x="166" y="35" class="mono" font-size="12.5" letter-spacing="1.5" fill="${theme.muted}">/ ${esc(
    volume
  )}</text>
  <text x="612" y="35" text-anchor="end" class="mono" font-size="12.5" letter-spacing="1.3" fill="${theme.muted}">${esc(
    place
  )}</text>
  <line x1="28" y1="52" x2="612" y2="52" stroke="${theme.line}" stroke-width="1"/>

  <text x="24" y="164" class="serif" font-size="124" font-weight="500" letter-spacing="-2.5" fill="${theme.ink}">${esc(
    profile.name
  )}<tspan fill="${theme.accentFill}">.</tspan></text>
  <line x1="28" y1="185" x2="414" y2="185" stroke="${theme.line}" stroke-width="1"/>
  <text x="28" y="207" class="mono" font-size="12.5" font-weight="700" letter-spacing="2" fill="${theme.ink}">${esc(
    String(profile.role ?? "").toUpperCase()
  )}</text>
  <text x="28" y="242" class="serif" font-size="23" font-style="italic" fill="${theme.soft}">${esc(tagline[0])}</text>
  <text x="28" y="268" class="serif" font-size="23" font-style="italic" fill="${theme.soft}">${esc(tagline[1] ?? "")}</text>

  <rect x="444.5" y="64.5" width="171" height="221" rx="10" fill="${theme.panel}" stroke="${theme.line}"/>
  <text x="458" y="86" class="mono" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="${theme.accent}">NOW BUILDING</text>
  <circle cx="597" cy="82" r="2.6" fill="${theme.accentFill}" class="blink"/>
  <circle cx="530" cy="136" r="31" fill="none" stroke="${theme.line}" stroke-width="1" stroke-dasharray="2 5"/>
  <circle cx="530" cy="136" r="23.5" fill="none" stroke="${theme.accentFill}" stroke-width="2.2"/>
  <circle cx="530" cy="136" r="16" fill="${theme.eclipse}"/>
  <circle cx="551" cy="115" r="2.8" fill="${theme.accentFill}"/>
  <text x="530" y="201" text-anchor="middle" class="serif" font-size="24" font-weight="600" letter-spacing="3" fill="${theme.ink}">${esc(
    String(building.name ?? "").toUpperCase()
  )}</text>
  <text x="530" y="221" text-anchor="middle" class="mono" font-size="10" letter-spacing="2" fill="${theme.muted}">${esc(
    String(building.kind ?? "").toUpperCase()
  )}</text>
  <text x="530" y="240" text-anchor="middle" class="mono" font-size="10" font-weight="700" letter-spacing="1.4" fill="${theme.accent}">${esc(
    String(building.status ?? "").toUpperCase()
  )}</text>
  <line x1="484" y1="252" x2="576" y2="252" stroke="${theme.line}" stroke-width="1"/>
  <text x="530" y="268" text-anchor="middle" class="mono" font-size="8.8" letter-spacing="0.7" fill="${theme.muted}">${esc(
    String(building.stack ?? "").toUpperCase()
  )}</text>`;

  const title = `${profile.name} — Field Notes`;
  const desc = `${profile.name}, ${profile.role}, ${profile.location}. ${tagline.join(
    " "
  )} Currently building ${building.name}: ${building.kind}, ${building.status}.`;

  return document({
    title,
    desc,
    width,
    height,
    theme,
    body,
    blink: true,
  });
}

// ---------------------------------------------------------------------------
// GitHub status
// ---------------------------------------------------------------------------

function contributionLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function contributionGrid(contributionMap, anchor, theme) {
  const lastWeekStart = startOfWeekMonday(anchor);
  const firstWeekStart = addDays(lastWeekStart, -5 * 7);
  const cells = [];

  for (let week = 0; week < 6; week += 1) {
    for (let row = 0; row < 7; row += 1) {
      const date = addDays(firstWeekStart, week * 7 + row);
      const count = contributionMap.get(date) ?? 0;
      const isFuture = date > anchor;
      const x = 380 + week * 27;
      const y = 96 + row * 27;
      cells.push(
        `<rect x="${x}" y="${y}" width="22" height="22" rx="4.5" fill="${
          theme.heat[contributionLevel(count)]
        }"${isFuture ? ' opacity="0.28"' : ""}/>`
      );
    }
  }

  return cells.join("\n  ");
}

export function renderGithubCard(github, themeName) {
  const theme = themes[themeName];
  if (!theme) throw new Error(`Unknown theme: ${themeName}`);

  const width = 640;
  const height = 344;
  const anchor = anchorDay(github.fetchedAt);
  const updated = formatUpdated(github.fetchedAt || new Date().toISOString());
  const contributionMap = new Map(
    (github.contributions ?? []).map((day) => [day.date, day.count])
  );

  let last30 = 0;
  for (let offset = 29; offset >= 0; offset -= 1) {
    last30 += contributionMap.get(addDays(anchor, -offset)) ?? 0;
  }

  const total = Number(github.totalContributions ?? 0);
  const activeDays = Number(github.activeDays ?? 0);
  const currentStreak = Number(github.currentStreak ?? 0);
  const bestStreak = Number(github.bestStreak ?? 0);
  const publicRepos = Number(github.publicRepos ?? 0);
  const since = formatMonthYear(github.createdAt);
  const sinceLine = since ? `building in public since ${since}` : "building in public";

  const metrics = [
    {
      value: String(publicRepos),
      label: publicRepos === 1 ? "public repo" : "public repos",
    },
    { value: String(activeDays), label: "active days" },
    { value: `${currentStreak}-day`, label: "streak" },
    { value: `${bestStreak}-day`, label: "best" },
  ];

  const legend = [4, 3, 2, 1, 0]
    .map(
      (level, index) =>
        `<rect x="568" y="${117 + index * 14}" width="10" height="10" rx="2.5" fill="${
          theme.heat[level]
        }"/>`
    )
    .join("\n  ");

  const body = `${cardHeader(theme, "FIG. 01", "GITHUB STATUS", updated)}
  <text x="28" y="86" class="mono" font-size="12.5" font-weight="700" letter-spacing="1.5" fill="${theme.muted}">CONTRIBUTIONS · LAST 12 MONTHS</text>
  <text x="24" y="186" class="serif" font-size="${bigNumberSize(
    total
  )}" font-weight="500" letter-spacing="-2" fill="${theme.ink}">${esc(total)}</text>
  <text x="28" y="218" class="serif" font-size="20.5" font-style="italic" fill="${theme.soft}">${esc(
    sinceLine
  )}</text>
  <rect x="28" y="236" width="7" height="7" fill="${theme.accentFill}"/>
  <text x="43" y="244" class="mono" font-size="11.5" letter-spacing="1.3" fill="${theme.muted}">LAST 30 DAYS · ${last30} ${
    last30 === 1 ? "CONTRIBUTION" : "CONTRIBUTIONS"
  }</text>

  <line x1="356" y1="78" x2="356" y2="272" stroke="${theme.line}" stroke-width="1"/>
  <text x="380" y="86" class="mono" font-size="12.5" font-weight="700" letter-spacing="1.5" fill="${theme.muted}">LAST 6 WEEKS</text>
  ${contributionGrid(contributionMap, anchor, theme)}
  <text x="568" y="109" class="mono" font-size="8.8" font-weight="700" letter-spacing="1.2" fill="${theme.muted}">MORE</text>
  ${legend}
  <text x="568" y="196" class="mono" font-size="8.8" font-weight="700" letter-spacing="1.2" fill="${theme.muted}">LESS</text>

  <line x1="28" y1="288" x2="612" y2="288" stroke="${theme.line}" stroke-width="1"/>
  ${metricsRow(metrics, 322, theme)}`;

  const title = "GitHub status — nobu";
  const desc = `${total} contributions in the last 12 months, ${activeDays} active days, ${currentStreak}-day current streak, ${bestStreak}-day best streak, and ${publicRepos} public repositories for ${github.login}.`;

  return document({ title, desc, width, height, theme, body });
}

// ---------------------------------------------------------------------------
// LeetCode log
// ---------------------------------------------------------------------------

export function renderLeetCodeCard(leetcode, themeName) {
  const theme = themes[themeName];
  if (!theme) throw new Error(`Unknown theme: ${themeName}`);

  const width = 640;
  const height = 344;
  const anchor = anchorDay(leetcode.fetchedAt);
  const updated = formatUpdated(leetcode.fetchedAt || new Date().toISOString());

  const solved = leetcode.solved ?? {};
  const easy = Number(solved.easy ?? 0);
  const medium = Number(solved.medium ?? 0);
  const hard = Number(solved.hard ?? 0);
  const total = Number(solved.all ?? easy + medium + hard);
  const streak = Number(leetcode.streak ?? 0);
  const activeDays = Number(leetcode.activeDays ?? 0);
  const acceptedSubmissions = Number(leetcode.acceptedSubmissions ?? 0);
  const contest = leetcode.contest ?? null;

  const difficultyRows = [
    ["EASY", easy, theme.easy],
    ["MEDIUM", medium, theme.medium],
    ["HARD", hard, theme.hard],
  ];
  const barX = 112;
  const barWidth = 188;
  const scaleTotal = Math.max(1, total);
  const difficultySvg = difficultyRows
    .map(([label, count, color], index) => {
      const baseline = 214 + index * 22;
      const fillWidth = count > 0 ? Math.max(8, Math.min(barWidth, (barWidth * count) / scaleTotal)) : 0;
      return `<text x="28" y="${baseline}" class="mono" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${theme.soft}">${label}</text>
  <rect x="${barX}" y="${baseline - 8}" width="${barWidth}" height="6" rx="3" fill="${theme.track}"/>
  ${
    fillWidth > 0
      ? `<rect x="${barX}" y="${baseline - 8}" width="${fillWidth.toFixed(1)}" height="6" rx="3" fill="${color}"/>`
      : ""
  }
  <text x="336" y="${baseline}" text-anchor="end" class="mono" font-size="14.5" font-weight="700" fill="${theme.ink}">${count}</text>`;
    })
    .join("\n  ");

  const recent = Array.isArray(leetcode.recent) ? leetcode.recent.slice(0, 3) : [];
  const recentSvg =
    recent.length > 0
      ? recent
          .map((item, index) => {
            const baseline = 116 + index * 26;
            const centerY = baseline - 5.5;
            return `<circle cx="377" cy="${centerY}" r="7" fill="none" stroke="${theme.accentFill}" stroke-width="1.6"/>
  <path d="M373.6 ${centerY} l2.5 2.6 l4.4 -5" fill="none" stroke="${theme.accentFill}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="392" y="${baseline}" class="sans" font-size="16.5" font-weight="600" fill="${theme.ink}">${esc(
              truncate(item.title, 26)
            )}</text>`;
          })
          .join("\n  ")
      : `<text x="370" y="118" class="serif" font-size="18" font-style="italic" fill="${theme.muted}">No accepted runs yet.</text>`;

  const submissionMap = new Map(Object.entries(leetcode.submissions ?? {}).map(([date, count]) => [date, Number(count)]));
  const last30 = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    last30.push(submissionMap.get(addDays(anchor, -offset)) ?? 0);
  }
  const maxSubmission = Math.max(1, ...last30);
  const activityBarWidth = 5;
  const activityStep = (242 - activityBarWidth) / 29;
  const activitySvg = last30
    .map((count, index) => {
      const x = 370 + index * activityStep;
      const barHeight = count > 0 ? Math.max(8, Math.round((36 * count) / maxSubmission)) : 2;
      const y = 258 - barHeight;
      return `<rect x="${x.toFixed(2)}" y="${y}" width="${activityBarWidth}" height="${barHeight}" rx="${Math.min(
        2.5,
        barHeight / 2
      ).toFixed(1)}" fill="${count > 0 ? theme.accentFill : theme.track}"/>`;
    })
    .join("\n  ");

  const metrics = [
    { value: String(activeDays), label: "active days" },
    { value: `${streak}-day`, label: "streak" },
    { value: String(acceptedSubmissions), label: "AC submissions" },
  ];
  if (contest && Number(contest.rating) > 0) {
    metrics.push({ value: String(Math.round(Number(contest.rating))), label: "contest rating" });
  }

  const body = `${cardHeader(theme, "FIG. 02", "LEETCODE LOG", updated)}
  <text x="28" y="86" class="mono" font-size="12.5" font-weight="700" letter-spacing="1.5" fill="${theme.muted}">PROBLEMS SOLVED</text>
  <text x="24" y="186" class="serif" font-size="${bigNumberSize(
    total
  )}" font-weight="500" letter-spacing="-2" fill="${theme.ink}">${esc(total)}</text>
  ${difficultySvg}

  <line x1="352" y1="78" x2="352" y2="272" stroke="${theme.line}" stroke-width="1"/>
  <text x="370" y="86" class="mono" font-size="12.5" font-weight="700" letter-spacing="1.5" fill="${theme.muted}">RECENTLY SOLVED</text>
  ${recentSvg}
  <text x="370" y="204" class="mono" font-size="12.5" font-weight="700" letter-spacing="1.5" fill="${theme.muted}">ACTIVITY · LAST 30 DAYS</text>
  <line x1="370" y1="258.5" x2="612" y2="258.5" stroke="${theme.line}" stroke-width="1"/>
  ${activitySvg}

  <line x1="28" y1="288" x2="612" y2="288" stroke="${theme.line}" stroke-width="1"/>
  ${metricsRow(metrics, 322, theme)}`;

  const title = "LeetCode log — nobu";
  const desc = `LeetCode log for ${leetcode.username}: ${total} problems solved (${easy} easy, ${medium} medium, ${hard} hard), ${streak}-day streak, ${activeDays} active days, ${acceptedSubmissions} accepted submissions.`;

  return document({ title, desc, width, height, theme, body });
}
