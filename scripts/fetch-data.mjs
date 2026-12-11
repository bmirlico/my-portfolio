#!/usr/bin/env node
// Refreshes the JSON files in app/data from external sources.
// Run locally with `npm run data`, and every few hours by .github/workflows/refresh-data.yml.
// Each source is independent: if one fails or has no credentials, its file is left untouched.
//
//   GITHUB_TOKEN    any token (the default Actions token works), for the contribution calendar
//   X_BEARER_TOKEN  X API app bearer token, for tweets
//   LinkedIn        no API: export "Content analytics" (past 365 days) from linkedin.com/analytics/creator/content
//                   and drop the .xlsx in data/linkedin/ (git-ignored, it holds audience demographics).
//                   Only the daily engagement counts end up in app/data/linkedin.json.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "app/data");
const GITHUB_LOGIN = "bmirlico";
const X_USERNAME = "bmirlico";
const RSS_URL = "https://thelearningmachine.dev/rss.xml";
const WORDS_PER_MINUTE = 230;

const today = new Date();
const isoDay = (d) => d.toISOString().slice(0, 10);

function write(name, data) {
  const file = join(OUT, name);
  // One [date, count] pair per line keeps the files small and the diffs readable.
  const next =
    JSON.stringify(data, null, 2).replace(/\[\n\s+"(\d{4}-\d\d-\d\d)",\n\s+(\d+)\n\s+\]/g, '["$1", $2]') + "\n";
  // Ignore fetchedAt when comparing, so unchanged data doesn't create a commit.
  if (existsSync(file)) {
    const prev = JSON.parse(readFileSync(file, "utf8"));
    const strip = (d) => JSON.stringify({ ...d, fetchedAt: null });
    if (strip(prev) === strip(data)) {
      console.log(`= ${name} unchanged`);
      return;
    }
  }
  writeFileSync(file, next);
  console.log(`✓ ${name} updated`);
}

/** Every day of the last year, oldest first, with a count of 0. */
function lastYear() {
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    days.push(isoDay(d));
  }
  return days;
}

function toDaily(counts) {
  return lastYear().map((d) => [d, counts.get(d) ?? 0]);
}

function githubToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    return undefined;
  }
}

async function github() {
  const token = githubToken();
  if (!token) throw new Error("no GITHUB_TOKEN");
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ query, variables: { login: GITHUB_LOGIN } }),
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  const counts = new Map(cal.weeks.flatMap((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])));
  const days = toDaily(counts);
  write("github.json", {
    fetchedAt: today.toISOString(),
    total: days.reduce((s, [, c]) => s + c, 0),
    days,
  });
}

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : "";
};

async function readingMinutes(url) {
  try {
    const html = await (await fetch(url)).text();
    // Prefer the reading time the blog itself displays.
    const shown = html.match(/(\d+) ?min read/);
    if (shown) return Number(shown[1]);
    const body = html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? html;
    const text = body
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
      .replace(/<[^>]+>/g, " ");
    const words = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
  } catch {
    return null;
  }
}

async function newsletter() {
  const res = await fetch(RSS_URL);
  if (!res.ok) throw new Error(`RSS ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const issues = await Promise.all(
    items.map(async (item) => {
      const url = tag(item, "link");
      return {
        title: tag(item, "title"),
        url,
        slug: url.replace(/\/+$/, "").split("/").pop(),
        date: isoDay(new Date(tag(item, "pubDate"))),
        // The feed drops line breaks ("UI state.Server state."): put the space back.
        excerpt: tag(item, "description")
          .replace(/([.!?:])(?=[A-Z])/g, "$1 ")
          .replace(/\s+/g, " ")
          .slice(0, 220),
        minutes: await readingMinutes(url),
      };
    }),
  );
  issues.sort((a, b) => b.date.localeCompare(a.date));
  write("newsletter.json", { fetchedAt: today.toISOString(), source: RSS_URL, issues });
}

async function x() {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) throw new Error("no X_BEARER_TOKEN");
  const api = async (path) => {
    const res = await fetch(`https://api.x.com/2/${path}`, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`X ${res.status} ${await res.text()}`);
    return res.json();
  };
  const user = (await api(`users/by/username/${X_USERNAME}`)).data;
  const since = new Date(Date.UTC(today.getUTCFullYear() - 1, today.getUTCMonth(), today.getUTCDate()));
  const tweets = [];
  let next;
  do {
    const params = new URLSearchParams({
      max_results: "100",
      exclude: "retweets,replies",
      start_time: since.toISOString(),
      "tweet.fields": "created_at,public_metrics,attachments,note_tweet",
      expansions: "attachments.media_keys",
      "media.fields": "url,preview_image_url,type",
    });
    if (next) params.set("pagination_token", next);
    const page = await api(`users/${user.id}/tweets?${params}`);
    const media = new Map((page.includes?.media ?? []).map((m) => [m.media_key, m]));
    for (const t of page.data ?? []) {
      const m = t.attachments?.media_keys?.map((k) => media.get(k)).find(Boolean);
      const text = (t.note_tweet?.text ?? t.text).replace(/\s*https:\/\/t\.co\/\w+$/, "");
      tweets.push({
        id: t.id,
        date: t.created_at,
        text: decode(text),
        likes: t.public_metrics?.like_count ?? 0,
        image: m ? (m.url ?? m.preview_image_url ?? null) : null,
      });
    }
    next = page.meta?.next_token;
  } while (next);
  const counts = new Map();
  for (const t of tweets) counts.set(t.date.slice(0, 10), (counts.get(t.date.slice(0, 10)) ?? 0) + 1);
  write("tweets.json", {
    fetchedAt: today.toISOString(),
    source: "x-api",
    tweets,
    daily: toDaily(counts),
  });
}

/** Minimal .xlsx reader: returns every sheet as rows of strings. No dependency needed. */
function readXlsx(file) {
  const buf = readFileSync(file);
  const files = new Map();
  // Walk the zip central directory.
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = buf.readUInt16LE(eocd + 10); n > 0; n--) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    files.set(name, (method === 8 ? inflateRawSync(raw) : raw).toString("utf8"));
    p += 46 + nameLen + extraLen + commentLen;
  }
  const text = (xml) => decode(xml.replace(/<[^>]+>/g, ""));
  const shared = [...(files.get("xl/sharedStrings.xml") ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => text(m[1]));
  const sheets = [...files.keys()].filter((f) => /^xl\/worksheets\/sheet\d+\.xml$/.test(f));
  return sheets.map((f) =>
    [...files.get(f).matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((row) =>
      [...row[1].matchAll(/<c([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(([, attrs, body = ""]) => {
        const v = body.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? text(body);
        return /t="s"/.test(attrs) ? shared[Number(v)] : decode(v);
      }),
    ),
  );
}

/** Parses LinkedIn export dates: "12/12/2025" (FR, dd/mm), "12/31/2025" (EN, mm/dd) or Excel serials. */
function parseExportDates(values) {
  const parts = values.map((v) => String(v).split("/").map(Number));
  const dayFirst = parts.some(([a]) => a > 12) || !parts.some(([, b]) => b > 12);
  return values.map((v, i) => {
    if (/^\d+(\.\d+)?$/.test(String(v))) return isoDay(new Date(Date.UTC(1899, 11, 30) + Number(v) * 864e5));
    const [a, b, y] = parts[i];
    if (!y) return null;
    const [d, m] = dayFirst ? [a, b] : [b, a];
    return isoDay(new Date(Date.UTC(y, m - 1, d)));
  });
}

function linkedin() {
  const dir = join(ROOT, "data/linkedin");
  const exports = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".xlsx")) : [];
  if (!exports.length) throw new Error("no LinkedIn export in data/linkedin");
  const counts = new Map();
  for (const f of exports) {
    // The daily sheet starts with: Date | Impressions | Engagements (or "Interactions" in French).
    const sheet = readXlsx(join(dir, f)).find(
      (rows) => rows[0]?.[0] === "Date" && rows[0].some((c) => /^(engagements?|interactions?)$/i.test(c)),
    );
    if (!sheet) throw new Error(`${f}: no daily engagement sheet`);
    const col = sheet[0].findIndex((c) => /^(engagements?|interactions?)$/i.test(c));
    const rows = sheet.slice(1).filter((r) => r[0]);
    const dates = parseExportDates(rows.map((r) => r[0]));
    rows.forEach((r, i) => {
      if (dates[i]) counts.set(dates[i], Math.max(counts.get(dates[i]) ?? 0, Number(r[col]) || 0));
    });
  }
  const days = toDaily(counts);
  write("linkedin.json", {
    fetchedAt: today.toISOString(),
    total: days.reduce((s, [, c]) => s + c, 0),
    days,
  });
}

const jobs = { github, newsletter, x, linkedin };
let failed = 0;
for (const [name, job] of Object.entries(jobs)) {
  try {
    await job();
  } catch (e) {
    const skipped = /^no /.test(e.message);
    if (!skipped) failed++;
    console.log(`${skipped ? "-" : "✗"} ${name}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
