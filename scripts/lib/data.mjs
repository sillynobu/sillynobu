// Data sources: GitHub (REST + contributions) and LeetCode (public GraphQL).
// No third-party packages, no servers, no secrets beyond an optional GITHUB_TOKEN.

const GH_API = "https://api.github.com";
const LC_GRAPHQL = "https://leetcode.com/graphql";
const APP_UA = "sillynobu-field-notes/1.0 (+https://github.com/sillynobu)";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

function shiftDay(iso, amount) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

async function requestJson(url, options = {}, attempts = 1) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(20000),
        headers: {
          "User-Agent": APP_UA,
          Accept: "application/json",
          ...(options.headers ?? {}),
        },
      });
      if (!response.ok) {
        const body = (await response.text().catch(() => "")).slice(0, 180);
        throw new Error(`HTTP ${response.status} from ${new URL(url).host}${body ? `: ${body.replace(/\s+/g, " ")}` : ""}`);
      }
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(900 * attempt);
    }
  }
  throw lastError;
}

// ---------------------------------------------------------------------------
// GitHub
// ---------------------------------------------------------------------------

export function parseContributionsHtml(html) {
  const countsById = new Map();
  const tipRe = /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  let match;
  while ((match = tipRe.exec(html))) {
    const text = match[2]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (/^No contributions/i.test(text)) {
      countsById.set(match[1], 0);
      continue;
    }
    const count = /^([\d,]+)\s+contribution/i.exec(text);
    if (count) countsById.set(match[1], Number(count[1].replace(/,/g, "")));
  }

  const byDate = new Map();
  const cellRe = /<td\b([^>]*)>/g;
  while ((match = cellRe.exec(html))) {
    const attrs = match[1];
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(attrs)?.[1];
    const id = /\bid="([^"]+)"/.exec(attrs)?.[1];
    if (date && id && countsById.has(id)) byDate.set(date, countsById.get(id));
  }

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
}

async function fetchGraphqlContributions(login, token) {
  const query = `query ProfileContributions($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }`;
  const json = await requestJson(`${GH_API}/graphql`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login } }),
  });
  if (json.errors?.length) {
    throw new Error(json.errors.map((error) => error.message).join("; "));
  }
  const weeks = json.data?.user?.contributionsCollection?.contributionCalendar?.weeks ?? [];
  const days = weeks.flatMap((week) =>
    (week.contributionDays ?? []).map((day) => ({
      date: day.date,
      count: Number(day.contributionCount) || 0,
    }))
  );
  if (days.length < 300) throw new Error(`GitHub GraphQL returned only ${days.length} contribution days`);
  return days;
}

async function fetchHtmlContributions(login) {
  const response = await fetch(
    `https://github.com/users/${encodeURIComponent(login)}/contributions`,
    {
      signal: AbortSignal.timeout(20000),
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    }
  );
  if (!response.ok) throw new Error(`GitHub contributions page returned HTTP ${response.status}`);
  const days = parseContributionsHtml(await response.text());
  if (days.length < 300) throw new Error(`GitHub contributions page returned only ${days.length} days`);
  return days;
}

export function summarizeContributions(days, today = todayUTC()) {
  const byDate = new Map();
  for (const day of days) {
    if (!day?.date || day.date > today) continue;
    const count = Math.max(0, Number(day.count) || 0);
    byDate.set(day.date, (byDate.get(day.date) ?? 0) + count);
  }
  const sorted = [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  let totalContributions = 0;
  let activeDays = 0;
  let bestStreak = 0;
  let run = 0;
  for (const day of sorted) {
    totalContributions += day.count;
    if (day.count > 0) {
      activeDays += 1;
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 0;
    }
  }

  // A day with no contributions yet should not break a streak before it ends.
  let index = sorted.length - 1;
  if (index >= 0 && sorted[index].date === today && sorted[index].count === 0) index -= 1;
  let currentStreak = 0;
  while (index >= 0 && sorted[index].count > 0) {
    currentStreak += 1;
    index -= 1;
  }

  return {
    totalContributions,
    activeDays,
    currentStreak,
    bestStreak,
    contributions: sorted.filter((day) => day.count > 0),
  };
}

export async function fetchGitHub(login, token = process.env.GITHUB_TOKEN) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const userPromise = requestJson(`${GH_API}/users/${encodeURIComponent(login)}`, {
    headers,
  });

  const daysPromise = (async () => {
    if (token) {
      try {
        return await fetchGraphqlContributions(login, token);
      } catch (error) {
        console.warn(`[github] GraphQL contributions failed, falling back to public page: ${error.message}`);
      }
    }
    return fetchHtmlContributions(login);
  })();

  const [user, days] = await Promise.all([userPromise, daysPromise]);
  const summary = summarizeContributions(days, todayUTC());

  return {
    login: user.login,
    createdAt: user.created_at,
    publicRepos: Number(user.public_repos) || 0,
    ...summary,
  };
}

// ---------------------------------------------------------------------------
// LeetCode
// ---------------------------------------------------------------------------

async function leetcodeQuery(username, query, operationName) {
  const json = await requestJson(
    LC_GRAPHQL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": BROWSER_UA,
        Accept: "application/json",
        Origin: "https://leetcode.com",
        Referer: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
      },
      body: JSON.stringify({
        query,
        variables: { username },
        ...(operationName ? { operationName } : {}),
      }),
    },
    2
  );
  if (json.errors?.length) {
    throw new Error(json.errors.map((error) => error.message).join("; "));
  }
  return json.data;
}

const PROFILE_QUERY = `query ProfileStats($username: String!) {
  matchedUser(username: $username) {
    submitStatsGlobal {
      acSubmissionNum { difficulty count submissions }
      totalSubmissionNum { difficulty count submissions }
    }
    userCalendar { streak totalActiveDays submissionCalendar }
  }
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    topPercentage
  }
}`;

const RECENT_QUERY = `query RecentAccepted($username: String!) {
  recentAcSubmissionList(username: $username, limit: 12) {
    title
    titleSlug
    timestamp
  }
}`;

export async function fetchLeetCode(username) {
  const [profileResult, recentResult] = await Promise.allSettled([
    leetcodeQuery(username, PROFILE_QUERY, "ProfileStats"),
    leetcodeQuery(username, RECENT_QUERY, "RecentAccepted"),
  ]);

  if (profileResult.status === "rejected") throw profileResult.reason;
  const data = profileResult.value;
  const user = data.matchedUser;
  if (!user) throw new Error(`LeetCode user "${username}" was not found`);

  const byDifficulty = (list) =>
    Object.fromEntries(
      (list ?? []).map((item) => [String(item.difficulty).toLowerCase(), item])
    );
  const accepted = byDifficulty(user.submitStatsGlobal?.acSubmissionNum);
  const totals = byDifficulty(user.submitStatsGlobal?.totalSubmissionNum);

  const easy = Number(accepted.easy?.count) || 0;
  const medium = Number(accepted.medium?.count) || 0;
  const hard = Number(accepted.hard?.count) || 0;
  const all = Number(accepted.all?.count) || easy + medium + hard;

  let calendar = {};
  try {
    calendar = JSON.parse(user.userCalendar?.submissionCalendar || "{}");
  } catch {
    calendar = {};
  }
  const oldestKept = shiftDay(todayUTC(), -370);
  const submissionEntries = new Map();
  for (const [timestamp, value] of Object.entries(calendar)) {
    const count = Number(value) || 0;
    if (count <= 0) continue;
    const date = new Date(Number(timestamp) * 1000).toISOString().slice(0, 10);
    if (date < oldestKept) continue;
    submissionEntries.set(date, (submissionEntries.get(date) ?? 0) + count);
  }
  const submissions = Object.fromEntries(
    [...submissionEntries.entries()].sort(([a], [b]) => a.localeCompare(b))
  );

  let recent = null;
  if (recentResult.status === "fulfilled") {
    recent = [];
    const seen = new Set();
    for (const item of recentResult.value.recentAcSubmissionList ?? []) {
      if (!item?.title || !item?.titleSlug || seen.has(item.titleSlug)) continue;
      seen.add(item.titleSlug);
      recent.push({ title: item.title, slug: item.titleSlug });
      if (recent.length === 3) break;
    }
  } else {
    console.warn(`[leetcode] Recent accepted list unavailable: ${recentResult.reason?.message ?? recentResult.reason}`);
  }

  const rawContest = data.userContestRanking;
  const contest =
    rawContest &&
    Number(rawContest.attendedContestsCount) > 0 &&
    Number(rawContest.rating) > 0
      ? {
          rating: Math.round(Number(rawContest.rating)),
          topPercentage:
            rawContest.topPercentage != null
              ? Number(Number(rawContest.topPercentage).toFixed(2))
              : null,
          attendedContestsCount: Number(rawContest.attendedContestsCount),
        }
      : null;

  return {
    username,
    solved: { all, easy, medium, hard },
    acceptedSubmissions: Number(accepted.all?.submissions) || 0,
    totalSubmissions: Number(totals.all?.submissions) || 0,
    streak: Number(user.userCalendar?.streak) || 0,
    activeDays: Number(user.userCalendar?.totalActiveDays) || 0,
    recent,
    submissions,
    contest,
  };
}
