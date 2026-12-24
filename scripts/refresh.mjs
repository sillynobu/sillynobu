import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchGitHub, fetchLeetCode } from "./lib/data.mjs";
import { renderGithubCard, renderHero, renderLeetCodeCard } from "./lib/cards.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");
const assetsDir = path.join(root, "assets");
const statsPath = path.join(dataDir, "stats.json");
const profilePath = path.join(dataDir, "profile.json");

async function readJson(filePath, fallback = null) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeIfChanged(filePath, content) {
  let current = null;
  try {
    current = await readFile(filePath, "utf8");
  } catch {
    current = null;
  }
  if (current === content) return false;
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content, "utf8");
  return true;
}

function withoutTimestamp(stats) {
  if (!stats) return null;
  const { fetchedAt, ...rest } = stats;
  return rest;
}

function sameStats(a, b) {
  return JSON.stringify(withoutTimestamp(a)) === JSON.stringify(withoutTimestamp(b));
}

function reasonOf(result) {
  return result.reason instanceof Error ? result.reason.message : String(result.reason);
}

async function main() {
  const profile = await readJson(profilePath);
  if (!profile) throw new Error(`Missing or invalid ${path.relative(root, profilePath)}`);

  const previous = await readJson(statsPath, {});
  const now = new Date().toISOString();

  const githubLogin = process.env.GITHUB_LOGIN || profile.github;
  const leetcodeUsername = process.env.LEETCODE_USERNAME || profile.leetcode;
  const token = process.env.GITHUB_TOKEN || undefined;

  const [githubResult, leetcodeResult] = await Promise.allSettled([
    fetchGitHub(githubLogin, token),
    fetchLeetCode(leetcodeUsername),
  ]);

  let changed = false;
  let github = previous.github ?? null;
  let leetcode = previous.leetcode ?? null;

  if (githubResult.status === "fulfilled") {
    if (!github || !sameStats(github, githubResult.value)) {
      github = { ...githubResult.value, fetchedAt: now };
      changed = true;
    }
  } else {
    console.warn(`[refresh] GitHub source failed: ${reasonOf(githubResult)}`);
  }

  if (leetcodeResult.status === "fulfilled") {
    const fresh = {
      ...leetcodeResult.value,
      // Keep the last known recent solves if only that sub-query failed.
      recent: leetcodeResult.value.recent ?? previous.leetcode?.recent ?? [],
    };
    if (!leetcode || !sameStats(leetcode, fresh)) {
      leetcode = { ...fresh, fetchedAt: now };
      changed = true;
    }
  } else {
    console.warn(`[refresh] LeetCode source failed: ${reasonOf(leetcodeResult)}`);
  }

  if (!github || !leetcode) {
    throw new Error("No cached stats are available yet, and a data source failed. Try again when the APIs are reachable.");
  }

  const stats = {
    updatedAt: changed ? now : previous.updatedAt ?? now,
    github,
    leetcode,
  };

  if (changed || !previous.github || !previous.leetcode) {
    await writeIfChanged(statsPath, `${JSON.stringify(stats, null, 2)}\n`);
  }

  const outputs = new Map();
  for (const theme of ["light", "dark"]) {
    outputs.set(path.join(assetsDir, `hero-${theme}.svg`), renderHero(profile, theme));
    outputs.set(path.join(assetsDir, `github-status-${theme}.svg`), renderGithubCard(github, theme));
    outputs.set(path.join(assetsDir, `leetcode-log-${theme}.svg`), renderLeetCodeCard(leetcode, theme));
  }

  let written = 0;
  for (const [filePath, content] of outputs) {
    if (await writeIfChanged(filePath, content)) written += 1;
  }

  console.log(
    `[refresh] GitHub: ${github.totalContributions} contributions · ${github.activeDays} active days · ${github.currentStreak}-day streak (best ${github.bestStreak})`
  );
  console.log(
    `[refresh] LeetCode: ${leetcode.solved.all} solved (${leetcode.solved.easy}/${leetcode.solved.medium}/${leetcode.solved.hard}) · ${leetcode.streak}-day streak`
  );
  console.log(
    `[refresh] stats ${changed ? "updated" : "unchanged"} · ${written} card${written === 1 ? "" : "s"} rewritten`
  );
}

main().catch((error) => {
  console.error(`[refresh] Failed: ${error.message}`);
  process.exitCode = 1;
});
