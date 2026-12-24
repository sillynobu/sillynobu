// Hand-drawn SVG artwork for the Field Notes poster.
// Everything here is original vector work: no external images, fonts, or icons.

const CREAM = "#EADCC0";
const PRINT_INK = "#17110C";

export function paperTexture(t, W, H) {
  let seed = 0x5eed2026;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const dots = [];
  for (let i = 0; i < 260; i += 1) {
    const x = (rnd() * W).toFixed(1);
    const y = (rnd() * H).toFixed(1);
    const r = (0.45 + rnd() * 1.1).toFixed(2);
    const o = (0.035 + rnd() * 0.075).toFixed(3);
    dots.push(`<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`);
  }
  const fibers = [];
  for (let i = 0; i < 46; i += 1) {
    const x = rnd() * W;
    const y = rnd() * H;
    const len = 3 + rnd() * 6;
    const o = (0.03 + rnd() * 0.05).toFixed(3);
    fibers.push(
      `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + len).toFixed(1)}" y2="${(y + (rnd() * 2 - 1)).toFixed(1)}" opacity="${o}"/>`
    );
  }
  return `<g fill="${t.speckle}">${dots.join("")}</g>\n  <g stroke="${t.speckle}" stroke-width="0.6">${fibers.join("")}</g>`;
}

// ---------------------------------------------------------------------------
// Tech-stack tiles (46 x 46, centred on 23, 23)
// ---------------------------------------------------------------------------

export function stackGlyph(id, t) {
  const g = t.tileGlyph;
  const a = t.accent;
  switch (id) {
    case "html":
      return `<text x="23" y="29.5" text-anchor="middle" class="mono" font-size="16.5" font-weight="700" fill="${g}">&lt;/&gt;</text>`;
    case "css":
      return `<text x="23" y="31" text-anchor="middle" class="mono" font-size="25" font-weight="700" fill="${g}">#</text>`;
    case "js":
      return `<text x="23" y="29.5" text-anchor="middle" class="mono" font-size="18.5" font-weight="700" fill="${g}">JS</text>`;
    case "ts":
      return `<text x="23" y="29.5" text-anchor="middle" class="mono" font-size="18.5" font-weight="700" fill="${g}">TS</text>`;
    case "python":
      return `<text x="23" y="29.8" text-anchor="middle" class="mono" font-size="18.5" font-weight="700" fill="${g}">Py</text>`;
    case "bootstrap":
      return `<text x="23" y="31.5" text-anchor="middle" class="serif" font-size="25" font-weight="700" fill="${g}">B</text>`;
    case "react":
      return `<g fill="none" stroke="${g}" stroke-width="1.7">
        <ellipse cx="23" cy="23" rx="15.5" ry="6"/>
        <ellipse cx="23" cy="23" rx="15.5" ry="6" transform="rotate(60 23 23)"/>
        <ellipse cx="23" cy="23" rx="15.5" ry="6" transform="rotate(120 23 23)"/>
      </g>
      <circle cx="23" cy="23" r="3" fill="${a}"/>`;
    case "electron":
      return `<ellipse cx="23" cy="23" rx="15.5" ry="7.6" fill="none" stroke="${g}" stroke-width="1.7" transform="rotate(-28 23 23)"/>
        <circle cx="23" cy="23" r="4.2" fill="${g}"/>
        <circle cx="35.2" cy="16.4" r="2.2" fill="${a}"/>`;
    case "express":
      return `<text x="23" y="30" text-anchor="middle" class="mono" font-size="18.5" font-weight="700" fill="${g}">ex</text>`;
    case "node":
      return `<polygon points="23,7 37,15 37,31 23,39 9,31 9,15" fill="none" stroke="${g}" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="23" y="26.8" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${g}">JS</text>`;
    case "discord":
      return `<rect x="8" y="11.5" width="30" height="20" rx="8" fill="none" stroke="${g}" stroke-width="1.8"/>
        <path d="M15 31 l-2 5 l7 -3.8" fill="none" stroke="${g}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
        <circle cx="16" cy="21.5" r="1.8" fill="${g}"/>
        <circle cx="23" cy="21.5" r="1.8" fill="${g}"/>
        <circle cx="30" cy="21.5" r="1.8" fill="${a}"/>`;
    case "docker":
      return `<g fill="${g}">
          <rect x="13.5" y="20.6" width="5" height="5" rx="0.8"/>
          <rect x="19.3" y="20.6" width="5" height="5" rx="0.8"/>
          <rect x="25.1" y="20.6" width="5" height="5" rx="0.8"/>
          <rect x="30.9" y="20.6" width="5" height="5" rx="0.8"/>
          <rect x="19.3" y="15" width="5" height="5" rx="0.8"/>
          <rect x="25.1" y="15" width="5" height="5" rx="0.8"/>
          <path d="M8 26.8 h30 c0 5.4 -3.4 8.4 -8.4 8.4 h-13.2 c-4.4 0 -7.4 -3.4 -8.4 -8.4 z"/>
          <path d="M8 29.4 l-4.3 -3.2 v7.8 z"/>
        </g>
        <circle cx="33.6" cy="30" r="1.05" fill="${t.tileBg}"/>
        <path d="M7.5 38.6 q3.6 -1.8 7.2 0 t7.2 0 t7.2 0 t7.2 0 t7.2 0" fill="none" stroke="${g}" stroke-width="1.1" opacity="0.45"/>`;
    case "git":
      return `<g fill="none" stroke="${g}" stroke-width="2" stroke-linecap="round">
          <path d="M17 15 v18"/>
          <path d="M17 29 C17 23 23 21 29 21 V15"/>
        </g>
        <circle cx="17" cy="12" r="3.2" fill="${g}"/>
        <circle cx="17" cy="36" r="3.2" fill="${g}"/>
        <circle cx="29" cy="12" r="3.2" fill="${a}"/>`;
    case "linux":
      return `<text x="23" y="29.5" text-anchor="middle" class="mono" font-size="18.5" font-weight="700" fill="${g}">&gt;_</text>`;
    case "figma":
      return `<g fill="${g}">
          <rect x="14.5" y="8" width="9" height="9" rx="4.5"/>
          <rect x="23.5" y="8" width="9" height="9" rx="4.5"/>
          <rect x="14.5" y="17" width="9" height="9" rx="4.5"/>
          <rect x="14.5" y="26" width="9" height="9" rx="4.5"/>
        </g>
        <circle cx="28" cy="21.5" r="4.5" fill="${a}"/>`;
    case "github":
      return `<text x="23" y="29" text-anchor="middle" class="mono" font-size="16" font-weight="700" fill="${g}">GH</text>`;
    default:
      return `<text x="23" y="29" text-anchor="middle" class="mono" font-size="14" font-weight="700" fill="${g}">?</text>`;
  }
}

// ---------------------------------------------------------------------------
// Project thumbnails (88 x 60, origin at 0, 0)
// ---------------------------------------------------------------------------

export function projectThumb(kind, t) {
  const a = t.accentFill;
  const cream = CREAM;
  const frame = `<rect x="0.5" y="0.5" width="87" height="59" rx="5" fill="#17120D" stroke="${t.rule}" stroke-opacity="0.55"/>`;

  if (kind === "eclipse") {
    return `${frame}
      <g transform="translate(44 30)">
        <circle r="21.5" fill="none" stroke="${a}" stroke-width="1" opacity="0.3"/>
        <circle r="16" fill="none" stroke="${a}" stroke-width="2.6"/>
        <circle r="12.8" fill="#040302"/>
        <path d="M-16 0 A16 16 0 0 1 14 -8" fill="none" stroke="#FFD9B8" stroke-width="1.2" opacity="0.7"/>
        <circle cx="12.5" cy="-13" r="1.8" fill="${a}"/>
      </g>
      <g fill="${cream}">
        <circle cx="12" cy="11" r="0.9" opacity="0.7"/>
        <circle cx="70" cy="10" r="0.9" opacity="0.6"/>
        <circle cx="77" cy="33" r="0.7" opacity="0.5"/>
        <circle cx="18" cy="45" r="0.8" opacity="0.55"/>
        <circle cx="61" cy="50" r="1" opacity="0.65"/>
        <circle cx="26" cy="18" r="0.6" opacity="0.5"/>
        <circle cx="80" cy="22" r="0.6" opacity="0.45"/>
      </g>`;
  }

  if (kind === "apilab") {
    return `${frame}
      <circle cx="8" cy="7.5" r="1.4" fill="${a}"/>
      <circle cx="12.5" cy="7.5" r="1.4" fill="${cream}" opacity="0.5"/>
      <circle cx="17" cy="7.5" r="1.4" fill="${cream}" opacity="0.28"/>
      <line x1="6" y1="12.5" x2="82" y2="12.5" stroke="${cream}" stroke-opacity="0.14"/>
      <text x="7" y="24" class="mono" font-size="6.2" font-weight="700" fill="${a}">$</text>
      <text x="13.5" y="24" class="mono" font-size="6.2" fill="${cream}" opacity="0.9">apilab GET /ping</text>
      <rect x="7" y="29.5" width="34" height="10.5" rx="5.25" fill="${a}"/>
      <text x="24" y="36.8" text-anchor="middle" class="mono" font-size="6.2" font-weight="700" fill="#F7EFE0">200 OK</text>
      <text x="47" y="36.8" class="mono" font-size="6.2" fill="${cream}" opacity="0.55">42 ms</text>
      <rect x="7" y="45" width="46" height="2.4" rx="1.2" fill="${cream}" opacity="0.28"/>
      <rect x="7" y="50" width="28" height="2.4" rx="1.2" fill="${cream}" opacity="0.16"/>`;
  }

  if (kind === "nobulang") {
    return `${frame}
      <g stroke="${cream}" stroke-opacity="0.45" stroke-width="1.1" fill="none">
        <path d="M44 15 V20 M44 20 L24 25 M44 20 L64 25 M64 36 V42 M64 42 H53 M64 42 H75"/>
      </g>
      <rect x="33" y="5" width="22" height="10" rx="2" fill="${a}"/>
      <text x="44" y="12.2" text-anchor="middle" class="mono" font-size="5.8" font-weight="700" fill="#F7EFE0">let</text>
      <g fill="none" stroke="${cream}" stroke-opacity="0.8" stroke-width="1">
        <rect x="13" y="25" width="22" height="11" rx="2"/>
        <rect x="53" y="25" width="22" height="11" rx="2"/>
        <rect x="46" y="42" width="14" height="10" rx="2"/>
        <rect x="68" y="42" width="14" height="10" rx="2"/>
      </g>
      <g class="mono" font-size="5.8" fill="${cream}" text-anchor="middle">
        <text x="24" y="32.8">x</text>
        <text x="64" y="32.8">+</text>
        <text x="53" y="49.2">2</text>
        <text x="75" y="49.2">3</text>
      </g>`;
  }

  if (kind === "ascii") {
    return `${frame}
      <g class="mono" fill="${cream}" text-anchor="middle" font-size="6.8" font-weight="700">
        <text x="44" y="20" letter-spacing="0.5">\\  |  /</text>
        <text x="44" y="31" letter-spacing="0.5">-- <tspan fill="${a}">(o)</tspan> --</text>
        <text x="44" y="42" letter-spacing="0.5">/  |  \\</text>
      </g>
      <g class="mono" fill="${cream}" opacity="0.55" font-size="6.4" text-anchor="middle">
        <text x="16" y="17">+</text>
        <text x="73" y="18">·</text>
        <text x="18" y="46">·</text>
        <text x="72" y="47">+</text>
        <text x="44" y="52">*  ·  *</text>
      </g>`;
  }

  // pc-remote
  return `${frame}
    <g fill="none" stroke="${cream}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="17" y="14" width="34" height="23" rx="3"/>
      <path d="M34 37 v6 M25 43 h18"/>
    </g>
    <g fill="none" stroke="${a}" stroke-width="1.8" stroke-linecap="round">
      <path d="M29.4 22 A7.2 7.2 0 1 0 38.6 22"/>
      <path d="M34 19.4 V27.4"/>
    </g>
    <g fill="none" stroke="${cream}" stroke-width="1.4" stroke-linecap="round">
      <path d="M58 24 q6 6 0 12" opacity="0.7"/>
      <path d="M63 19 q11 11 0 22" opacity="0.45"/>
      <path d="M68 14 q16 16 0 32" opacity="0.25"/>
    </g>`;
}

// ---------------------------------------------------------------------------
// Hero collage: night desk overlooking Alexandria (308 x 232)
// ---------------------------------------------------------------------------

export function heroArt(t) {
  const a = t.accentFill;
  const cream = CREAM;

  const codeRows = [
    [[0, 10, "a"], [12, 24, "c"], [38, 16, "m"]],
    [[6, 12, "c"], [20, 30, "m"]],
    [[6, 18, "a"], [26, 20, "c"]],
    [[12, 24, "m"], [38, 12, "s"]],
    [[12, 10, "c"], [24, 28, "a"]],
    [[6, 22, "m"], [30, 18, "s"]],
    [[0, 14, "c"], [16, 26, "m"]],
  ];
  const barColors = {
    a: `fill="${a}" opacity="0.88"`,
    c: `fill="${cream}" opacity="0.6"`,
    m: `fill="#B49D7C" opacity="0.52"`,
    s: `fill="${cream}" opacity="0.26"`,
  };
  const codeBars = codeRows
    .map((row, rowIndex) => {
      const y = 115.5 + rowIndex * 6.3;
      return row
        .map(
          ([offset, width, kind]) =>
            `<rect x="${(42 + offset).toFixed(1)}" y="${y.toFixed(1)}" width="${width}" height="2.5" rx="1.25" ${barColors[kind]}/>`
        )
        .join("");
    })
    .join("\n      ");

  const sideRows = [
    [5, 0, 14, "c"], [0, 11, 8, "a"], [0, 11, 16, "m"], [5, 9, 12, "c"],
    [0, 12, 18, "m"], [5, 0, 10, "a"], [5, 0, 14, "s"],
  ];
  const sideBars = sideRows
    .map(([offset, y, width, kind], index) => {
      const yy = 127 + index * 5.2;
      return `<rect x="${148.5 + offset}" y="${yy.toFixed(1)}" width="${width}" height="2" rx="1" ${barColors[kind]}/>`;
    })
    .join("");

  const stars = [
    [176, 28, 0.8, 0.7], [189, 52, 0.6, 0.5], [233, 16, 0.8, 0.6],
    [263, 80, 0.8, 0.7], [204, 20, 0.6, 0.45], [171, 88, 0.6, 0.5],
    [258, 24, 0.5, 0.4], [217, 86, 0.5, 0.35],
  ]
    .map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`)
    .join("");

  const barcode = [
    [284, 1.2], [286, 2], [289, 1], [291, 1.8], [293.8, 1], [296, 2.2],
    [299.2, 1.2], [301.4, 1.8],
  ]
    .map(([x, w]) => `<rect x="${x}" y="208" width="${w}" height="13"/>`)
    .join("");

  return `<g transform="translate(664 58)">
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3B2D1F"/>
        <stop offset="0.6" stop-color="#2B2117"/>
        <stop offset="1" stop-color="#19130D"/>
      </linearGradient>
      <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#33271B"/>
        <stop offset="1" stop-color="#1A140E"/>
      </linearGradient>
      <linearGradient id="deskGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1F1811"/>
        <stop offset="1" stop-color="#0A0705"/>
      </linearGradient>
      <radialGradient id="warmGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#F0DDBB" stop-opacity="0.14"/>
        <stop offset="1" stop-color="#F0DDBB" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="heroClip"><rect x="0" y="0" width="308" height="232" rx="2"/></clipPath>
    </defs>
    <g clip-path="url(#heroClip)">
      <!-- wall -->
      <rect x="0" y="0" width="308" height="232" fill="#1B1510"/>
      <rect x="0" y="0" width="150" height="232" fill="#1E1711"/>
      <circle cx="86" cy="148" r="108" fill="url(#warmGlow)"/>

      <!-- pinned prints -->
      <g transform="rotate(-3 36 36)">
        <rect x="18" y="14" width="36" height="44" fill="#E4D6BC"/>
        <circle cx="36" cy="29" r="7.5" fill="${a}"/>
        <path d="M21 46 q6 -7 11 -1 t10 -2 t8 -3 v8 h-29z" fill="#231B13"/>
        <rect x="18" y="14" width="36" height="44" fill="none" stroke="#0D0A07" stroke-width="1"/>
        <circle cx="36" cy="17.5" r="1.6" fill="${a}"/>
      </g>
      <g transform="rotate(2.5 78 38)">
        <rect x="62" y="20" width="32" height="40" fill="#2A2118"/>
        <path d="M65 51 l8 -13 l5 7 l4 -6 l7 12z" fill="#8B7558"/>
        <circle cx="69" cy="28" r="2.6" fill="${cream}" opacity="0.8"/>
        <rect x="62" y="20" width="32" height="40" fill="none" stroke="#0D0A07" stroke-width="1"/>
        <circle cx="78" cy="23.5" r="1.6" fill="${a}"/>
      </g>

      <!-- shelf, books, plant -->
      <rect x="14" y="71" width="118" height="3.5" fill="#33271C"/>
      <rect x="14" y="74.5" width="118" height="1.2" fill="#0C0907"/>
      <rect x="20" y="55" width="5" height="16" fill="#6E5A42"/>
      <rect x="26" y="52" width="4" height="19" fill="#D9C8AB"/>
      <rect x="31" y="57" width="6" height="14" fill="${a}"/>
      <rect x="38" y="54" width="4" height="17" fill="#8C775B"/>
      <rect x="43" y="56" width="5" height="15" fill="#4A3A2A"/>
      <g transform="translate(115 60)">
        <path d="M0 0 C-2 -10 -10 -14 -16 -12 C-13 -6 -6 -2 0 0Z" fill="#7E6B52"/>
        <path d="M0 0 C2 -12 9 -16 15 -14 C12 -7 6 -2 0 0Z" fill="#9D8767"/>
        <path d="M0 0 C-1 -12 -4 -18 -2 -24 C3 -18 3 -9 0 0Z" fill="#B7A17D"/>
        <rect x="-7" y="0" width="14" height="11" rx="1.5" fill="#4D3C2B"/>
      </g>

      <!-- window view -->
      <rect x="146" y="0" width="136" height="170" fill="url(#skyGrad)"/>
      <g fill="${cream}">${stars}</g>
      <circle cx="246" cy="46" r="39" fill="${cream}" opacity="0.06"/>
      <circle cx="246" cy="46" r="30" fill="${cream}" opacity="0.11"/>
      <circle cx="246" cy="46" r="22" fill="${cream}" opacity="0.94"/>
      <circle cx="239" cy="40" r="3.6" fill="#D2BF9E" opacity="0.55"/>
      <circle cx="251" cy="52" r="5" fill="#D2BF9E" opacity="0.45"/>
      <circle cx="252" cy="37" r="2.2" fill="#D2BF9E" opacity="0.4"/>
      <path d="M150 62 q20 -9 42 -3 q18 5 36 -2 q16 -6 52 1 v7 h-130z" fill="#A99374" opacity="0.2"/>
      <path d="M200 86 q16 -5 30 0 q16 5 50 -2 v6 h-80z" fill="#A99374" opacity="0.16"/>
      <path d="M166 58 q3 -3.5 6 0 q3 -3.5 6 0 M184 47 q2.5 -3 5 0 q2.5 -3 5 0" fill="none" stroke="${cream}" stroke-width="1" stroke-linecap="round" opacity="0.45"/>

      <!-- skyline -->
      <path d="M148 132 v-9 h7 v-4 h6 v6 h8 v-11 h5 v11 h7 v-6 h10 v6 h9 v-12 h6 v12 h7 v-7 h12 v-5 h8 v5 h10 v7 h7 v-10 h6 v-5 h3 v5 h5 v10 h6 v-4 h6 v4 h5 v-12 h8 v12 h6 v-6 h8 v-7 h7 v7 h5 v10 h13 v-9 h8 v9 h8 v8 z" fill="#261D15"/>
      <!-- minaret -->
      <rect x="170" y="92" width="5" height="40" fill="#18120D"/>
      <rect x="167.5" y="99" width="10" height="2.5" fill="#18120D"/>
      <path d="M170 92 l2.5 -7 l2.5 7z" fill="#18120D"/>
      <circle cx="172.5" cy="83.5" r="1.2" fill="${cream}" opacity="0.55"/>
      <!-- domes -->
      <path d="M183 132 v-10 h16 v10z" fill="#1B140F"/>
      <path d="M183 122 a8 8 0 0 1 16 0z" fill="#1B140F"/>
      <path d="M236 132 v-9 h14 v9z" fill="#1B140F"/>
      <path d="M236 123 a7 7 0 0 1 14 0z" fill="#1B140F"/>
      <!-- lighthouse -->
      <g fill="#15100B">
        <path d="M202 132 L204.5 104 L219.5 104 L222 132 Z"/>
        <path d="M206 104 L208 82 L216 82 L218 104 Z"/>
        <path d="M208.5 82 L209.5 68 L214.5 68 L215.5 82 Z"/>
        <path d="M207.5 68 L216.5 68 L212 57 Z"/>
      </g>
      <g fill="${cream}" opacity="0.6">
        <rect x="206" y="74" width="2" height="4"/>
        <rect x="208.5" y="90" width="1.6" height="5"/>
        <rect x="214" y="90" width="1.6" height="5"/>
        <rect x="207" y="112" width="2" height="5"/>
        <rect x="215" y="112" width="2" height="5"/>
      </g>
      <circle cx="212" cy="62.5" r="4.5" fill="${a}" opacity="0.22"/>
      <circle cx="212" cy="62.5" r="1.6" fill="${a}"/>
      <g fill="#33271B">
        <rect x="203" y="104" width="18" height="1.4"/>
        <rect x="206.5" y="82" width="11" height="1.2"/>
      </g>
      <!-- fort -->
      <g fill="#17110C">
        <rect x="236" y="116" width="44" height="16"/>
        <rect x="242" y="104" width="20" height="28"/>
        <rect x="242" y="100.5" width="4.5" height="4"/>
        <rect x="249.8" y="100.5" width="4.5" height="4"/>
        <rect x="257.6" y="100.5" width="4.4" height="4"/>
        <rect x="266" y="112.5" width="4" height="4"/>
        <rect x="272" y="112.5" width="4" height="4"/>
        <rect x="278" y="112.5" width="2" height="4"/>
      </g>
      <g fill="${cream}" opacity="0.45">
        <rect x="249" y="112" width="2.4" height="5"/>
        <rect x="256" y="120" width="2.4" height="4"/>
      </g>

      <!-- sea -->
      <rect x="146" y="132" width="136" height="38" fill="url(#seaGrad)"/>
      <line x1="146" y1="132" x2="282" y2="132" stroke="${cream}" stroke-opacity="0.25"/>
      <g stroke="${cream}" stroke-linecap="round">
        <line x1="236" y1="138" x2="256" y2="138" opacity="0.42"/>
        <line x1="240" y1="143" x2="252" y2="143" opacity="0.32"/>
        <line x1="234" y1="148" x2="258" y2="148" opacity="0.26"/>
        <line x1="242" y1="154" x2="250" y2="154" opacity="0.2"/>
        <line x1="160" y1="142" x2="170" y2="142" opacity="0.15"/>
        <line x1="222" y1="160" x2="232" y2="160" opacity="0.14"/>
      </g>
      <g>
        <path d="M182 150 l0 -13 l-8 13z" fill="${cream}" opacity="0.85"/>
        <line x1="183.5" y1="136" x2="183.5" y2="151" stroke="#0D0A07" stroke-width="0.9"/>
        <path d="M178 151 q6 3 13 0 l-2.5 3.5 h-8z" fill="#0D0A07"/>
      </g>

      <!-- window frame -->
      <rect x="146" y="0" width="7" height="170" fill="#0C0907"/>
      <rect x="193" y="0" width="5" height="166" fill="#0C0907"/>
      <rect x="274" y="0" width="6" height="170" fill="#0C0907"/>
      <rect x="141" y="163" width="139" height="9" fill="#0B0806"/>
      <line x1="141" y1="163" x2="282" y2="163" stroke="#3A2C1F"/>

      <!-- desk -->
      <rect x="0" y="173" width="280" height="59" fill="url(#deskGrad)"/>
      <line x1="0" y1="173" x2="280" y2="173" stroke="#3C2E21" stroke-width="1.1"/>

      <!-- main monitor -->
      <rect x="30" y="98" width="108" height="72" rx="4" fill="#070605" stroke="#3D3023" stroke-width="1.2"/>
      <rect x="35" y="103" width="98" height="58" rx="1.5" fill="#0C0907"/>
      <circle cx="40.5" cy="108.2" r="1.3" fill="${a}"/>
      <circle cx="45" cy="108.2" r="1.3" fill="#8D775B"/>
      <circle cx="49.5" cy="108.2" r="1.3" fill="${cream}" opacity="0.55"/>
      <line x1="35" y1="112" x2="133" y2="112" stroke="#2A2118" stroke-width="0.8"/>
      ${codeBars}
      <polygon points="96,103 133,103 133,135" fill="${cream}" opacity="0.045"/>
      <rect x="76" y="170" width="16" height="5" fill="#090705"/>
      <rect x="62" y="175" width="44" height="3" rx="1.5" fill="#090705"/>

      <!-- side monitor -->
      <rect x="142" y="118" width="32" height="52" rx="3" fill="#070605" stroke="#3D3023" stroke-width="1.1"/>
      <rect x="145.5" y="122" width="25" height="41" fill="#0C0907"/>
      ${sideBars}
      <rect x="154" y="170" width="8" height="5" fill="#090705"/>
      <rect x="146" y="175" width="24" height="2.6" rx="1.3" fill="#090705"/>

      <!-- desk objects -->
      <rect x="8" y="186" width="34" height="5" rx="1" fill="#4D3B2A"/>
      <rect x="11" y="181" width="28" height="5" rx="1" fill="#DFD0B6"/>
      <rect x="14" y="176" width="22" height="5" rx="1" fill="${a}"/>
      <line x1="18" y1="178.5" x2="30" y2="178.5" stroke="${cream}" stroke-width="0.8" opacity="0.7"/>

      <!-- keyboard -->
      <g transform="translate(54 180)">
        <rect width="76" height="11" rx="2" fill="#1C1610" stroke="#3D3023" stroke-width="0.8"/>
        <g stroke="${cream}" stroke-opacity="0.2" stroke-width="0.7">
          <line x1="5" y1="4" x2="71" y2="4"/>
          <line x1="5" y1="7.2" x2="71" y2="7.2"/>
        </g>
      </g>
      <rect x="138" y="182" width="9" height="12" rx="4.5" fill="#1C1610" stroke="#3D3023" stroke-width="0.8"/>

      <!-- mug -->
      <g>
        <path d="M201 184 a5 5 0 0 1 0 9" fill="none" stroke="#E6D7BD" stroke-width="2"/>
        <rect x="188" y="179" width="14" height="18" rx="2.5" fill="#E6D7BD"/>
        <ellipse cx="195" cy="180" rx="7" ry="1.8" fill="#3A2B1E"/>
        <path d="M191 176 c-2 -4 2 -6 0 -10 M196 176 c-2 -4 2 -6 0 -10" fill="none" stroke="${cream}" stroke-width="1" opacity="0.3" stroke-linecap="round"/>
      </g>

      <!-- plant -->
      <g>
        <path d="M252 180 c-1 -14 -8 -22 -16 -26" fill="none" stroke="#8D775B" stroke-width="1.2"/>
        <path d="M252 180 c1 -16 7 -26 16 -30" fill="none" stroke="#8D775B" stroke-width="1.2"/>
        <path d="M252 180 c0 -18 -2 -30 -5 -38" fill="none" stroke="#8D775B" stroke-width="1.2"/>
        <ellipse cx="236" cy="154" rx="8" ry="3.4" transform="rotate(28 236 154)" fill="#927C5E"/>
        <ellipse cx="268" cy="150" rx="8.5" ry="3.4" transform="rotate(-30 268 150)" fill="#A8906D"/>
        <ellipse cx="247" cy="142" rx="3.6" ry="8" transform="rotate(18 247 142)" fill="#7C684D"/>
        <ellipse cx="262" cy="164" rx="6.5" ry="2.8" transform="rotate(-46 262 164)" fill="#B39B77"/>
        <path d="M243 198 l3 -18 h13 l3 18z" fill="#4D3C2B"/>
        <line x1="243" y1="180" x2="266" y2="180" stroke="#6E5840" stroke-width="2"/>
      </g>

      <text x="272" y="225" text-anchor="end" class="mono" font-size="6.8" letter-spacing="1.1" fill="${cream}" opacity="0.82">A DEVELOPER'S JOURNEY …</text>

      <!-- red spine strip -->
      <rect x="280" y="0" width="28" height="232" fill="${a}"/>
      <line x1="280" y1="0" x2="280" y2="232" stroke="#0B0806" stroke-width="1"/>
      <text x="294" y="96" text-anchor="middle" class="cjk" font-size="25" font-weight="700" fill="${cream}">ノ</text>
      <text x="294" y="134" text-anchor="middle" class="cjk" font-size="25" font-weight="700" fill="${cream}">ブ</text>
      <line x1="287" y1="152" x2="301" y2="152" stroke="${cream}" stroke-width="1" opacity="0.65"/>
      <text x="294" y="166" text-anchor="middle" class="mono" font-size="6" letter-spacing="1.2" fill="${cream}" opacity="0.85">NOBU</text>
      <g fill="${cream}" opacity="0.85">${barcode}</g>
    </g>
    <rect x="0.5" y="0.5" width="307" height="231" rx="2" fill="none" stroke="${t.rule}" stroke-width="1.2"/>
  </g>`;
}

// ---------------------------------------------------------------------------
// About illustration: Pharos lighthouse over a scalloped sea (90 x 308)
// ---------------------------------------------------------------------------

export function aboutArt(t) {
  const a = t.accentFill;

  const scales = [];
  const R = 26;
  for (let row = 0; row < 12; row += 1) {
    const cy = 178 + row * 13;
    const offset = row % 2 === 0 ? 0 : R / 2;
    for (let cx = -13 + offset; cx < 104; cx += R) {
      const fill = row % 2 === 0 ? "#1D1610" : "#241C14";
      const dot = row % 3 === 0 ? a : CREAM;
      scales.push(
        `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fill}" stroke="${CREAM}" stroke-width="1.1" stroke-opacity="0.62"/>` +
          `<circle cx="${cx}" cy="${cy}" r="18.5" fill="none" stroke="${CREAM}" stroke-width="0.9" stroke-opacity="0.4"/>` +
          `<circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="${CREAM}" stroke-width="0.9" stroke-opacity="0.32"/>` +
          `<circle cx="${cx}" cy="${cy}" r="3.6" fill="${dot}" fill-opacity="0.6"/>`
      );
    }
  }

  return `<g transform="translate(28 408)">
    <defs>
      <clipPath id="aboutClip"><rect x="0" y="0" width="90" height="308"/></clipPath>
    </defs>
    <g clip-path="url(#aboutClip)">
      <rect x="0" y="0" width="90" height="308" fill="${t.paperDeep}"/>
      <!-- sun -->
      <circle cx="64" cy="47" r="35" fill="none" stroke="${a}" stroke-width="1" opacity="0.3"/>
      <circle cx="64" cy="47" r="23" fill="${a}"/>
      <!-- birds -->
      <path d="M12 56 q3 -3.5 6 0 q3 -3.5 6 0 M19 70 q2.5 -3 5 0 q2.5 -3 5 0" fill="none" stroke="${t.ink}" stroke-width="1.1" stroke-linecap="round"/>
      <!-- textural bands in the sky -->
      <g stroke="${t.ink}" stroke-opacity="0.14" stroke-width="0.8">
        <line x1="6" y1="88" x2="84" y2="88"/>
        <line x1="6" y1="118" x2="84" y2="118"/>
      </g>

      <!-- sea scales -->
      ${scales.join("")}

      <!-- island + lighthouse -->
      <path d="M6 168 C11 155 22 148 35 148 C48 148 58 155 64 168 Z" fill="#0F0B07"/>
      <path d="M10 165 C16 157 24 153 34 153" fill="none" stroke="${CREAM}" stroke-width="1" opacity="0.25"/>
      <g fill="${t.ink}">
        <path d="M19 151 L47 151 L42 112 L24 112 Z"/>
        <path d="M25.5 112 L40.5 112 L38.8 86 L27.2 86 Z"/>
        <path d="M29.5 86 L36.5 86 L35.5 72 L30.5 72 Z"/>
        <path d="M28 72 L38 72 L33 61 Z"/>
        <rect x="21.5" y="108" width="23" height="2.2"/>
        <rect x="25.5" y="83" width="15" height="2"/>
      </g>
      <g fill="${t.paperDeep}">
        <rect x="31.6" y="91.5" width="2.2" height="4.5"/>
        <rect x="35.8" y="91.5" width="2.2" height="4.5"/>
        <rect x="24.2" y="120" width="2.6" height="5"/>
        <rect x="39.2" y="120" width="2.6" height="5"/>
        <rect x="32.6" y="134" width="4.8" height="8" rx="2.4"/>
      </g>
      <circle cx="33" cy="78" r="1.7" fill="${a}"/>
      <!-- gulls over the waves -->
      <path d="M68 158 q3 -3 6 0 q3 -3 6 0" fill="none" stroke="${CREAM}" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    </g>
    <rect x="0.5" y="0.5" width="89" height="307" fill="none" stroke="${t.hair}" stroke-width="1"/>
  </g>`;
}
