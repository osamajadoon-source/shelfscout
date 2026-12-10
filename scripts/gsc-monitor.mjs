#!/usr/bin/env node
/**
 * ShelfScout Search Console monitor. Zero dependencies (Node 20+).
 *
 *   GSC_OAUTH_CLIENT_ID / GSC_OAUTH_CLIENT_SECRET / GSC_OAUTH_REFRESH_TOKEN  (your own Google account), or
 *   GSC_SERVICE_ACCOUNT_JSON='{...}'  (or GSC_SERVICE_ACCOUNT_FILE=path/to/key.json)
 *   GSC_SITE=sc-domain:useshelfscout.com   (default)
 *   node scripts/gsc-monitor.mjs [--submit-sitemap] [--inspect url1,url2] [--days 7]
 *
 * Prints a Markdown report (sitemaps status, last N days of clicks/impressions/CTR/position
 * for /scholarships/ pages and hubs, URL inspection results). In GitHub Actions the report is
 * also appended to the job summary. Exits 0 without a key so the workflow never fails on setup.
 */
import { createSign } from "node:crypto";
import { readFileSync, appendFileSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);

const SITE = process.env.GSC_SITE || "sc-domain:useshelfscout.com";
const ORIGIN = process.env.SITE_ORIGIN || "https://useshelfscout.com";
const DAYS = Number(opt("--days", "7"));

const keyJson = process.env.GSC_SERVICE_ACCOUNT_JSON || (process.env.GSC_SERVICE_ACCOUNT_FILE && readFileSync(process.env.GSC_SERVICE_ACCOUNT_FILE, "utf8"));
// OAuth with your own Google account (preferred: Search Console often rejects new service accounts with "email not found").
const oauth = process.env.GSC_OAUTH_REFRESH_TOKEN && process.env.GSC_OAUTH_CLIENT_ID && process.env.GSC_OAUTH_CLIENT_SECRET;
if (!oauth && !keyJson) {
  console.log("GSC monitor skipped: set GSC_OAUTH_CLIENT_ID/GSC_OAUTH_CLIENT_SECRET/GSC_OAUTH_REFRESH_TOKEN or GSC_SERVICE_ACCOUNT_JSON (see docs/seo/search-console-setup.md).");
  process.exit(0);
}
const key = oauth ? { client_email: "your Google account" } : JSON.parse(keyJson);

const b64u = (b) => Buffer.from(b).toString("base64url");
async function fetchToken(body) {
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body) });
  if (!r.ok) throw new Error(`token: ${r.status} ${await r.text()}`);
  return (await r.json()).access_token;
}
async function accessToken() {
  if (oauth) {
    return fetchToken({ grant_type: "refresh_token", refresh_token: process.env.GSC_OAUTH_REFRESH_TOKEN, client_id: process.env.GSC_OAUTH_CLIENT_ID, client_secret: process.env.GSC_OAUTH_CLIENT_SECRET });
  }
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64u(JSON.stringify({ iss: key.client_email, scope: "https://www.googleapis.com/auth/webmasters", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(key.private_key, "base64url");
  return fetchToken({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${sig}` });
}

const token = await accessToken();
const site = encodeURIComponent(SITE);
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status} ${text}`);
  return text ? JSON.parse(text) : {};
}
const WM = "https://www.googleapis.com/webmasters/v3";
const day = (offset) => new Date(Date.now() - offset * 864e5).toISOString().slice(0, 10);
const out = [];
const md = (s = "") => out.push(s);

md(`# ShelfScout Search Console report (${day(0)})`);
md(`Property: \`${SITE}\``);

if (flag("--submit-sitemap")) {
  const feed = encodeURIComponent(`${ORIGIN}/sitemap.xml`);
  try {
    await api("PUT", `${WM}/sites/${site}/sitemaps/${feed}`);
    md(`\nSubmitted ${ORIGIN}/sitemap.xml`);
  } catch (e) {
    if (!String(e.message).includes(": 403 ")) throw e;
    // Submitting needs Owner/Full permission; reading only needs Restricted. Don't fail the run.
    console.log(`::warning::Sitemap not submitted: ${key.client_email} lacks Owner/Full permission on ${SITE}. Add it in Search Console > Settings > Users and permissions.`);
    md(`\nSitemap not submitted: service account lacks Owner/Full permission on \`${SITE}\`.`);
  }
}

let sm;
try {
  sm = await api("GET", `${WM}/sites/${site}/sitemaps`);
} catch (e) {
  if (!String(e.message).includes(": 403 ")) throw e;
  const msg = `GSC monitor skipped: ${key.client_email} has no access to ${SITE}. Add it as a user (Full) in Search Console > Settings > Users and permissions (see docs/seo/search-console-setup.md).`;
  console.log(`::warning::${msg}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${out.join("\n")}\n\n${msg}\n`);
  process.exit(0);
}
md("\n## Sitemaps\n\n| Sitemap | Last downloaded | Errors | Warnings | Submitted URLs |\n|---|---|---|---|---|");
for (const s of sm.sitemap || []) {
  const submitted = (s.contents || []).reduce((n, c) => n + Number(c.submitted || 0), 0);
  md(`| ${s.path} | ${s.lastDownloaded || "never"} | ${s.errors || 0} | ${s.warnings || 0} | ${submitted} |`);
}

// Search data lags ~2-3 days.
const end = day(2), start = day(2 + DAYS - 1);
const q = (dimensions, filter, rowLimit = 25) =>
  api("POST", `${WM}/sites/${site}/searchAnalytics/query`, {
    startDate: start, endDate: end, dimensions, rowLimit, dataState: "all",
    ...(filter ? { dimensionFilterGroups: [{ filters: [{ dimension: "page", operator: "contains", expression: filter }] }] } : {}),
  });
const fmt = (r) => `${r.clicks} | ${r.impressions} | ${(r.ctr * 100).toFixed(1)}% | ${r.position.toFixed(1)}`;

const daily = await q(["date"]);
md(`\n## Daily totals (${start} to ${end})\n\n| Date | Clicks | Impressions | CTR | Avg position |\n|---|---|---|---|---|`);
for (const r of daily.rows || []) md(`| ${r.keys[0]} | ${fmt(r)} |`);

for (const [label, filter] of [["Scholarship pages", "/scholarships/"], ["Hub pages (degree)", "/degree/"], ["Hub pages (country)", "/country/"], ["Hub pages (funding)", "/funding/"]]) {
  const res = await q(["page"], filter, 15);
  md(`\n## ${label}: top by impressions\n\n| Page | Clicks | Impressions | CTR | Avg position |\n|---|---|---|---|---|`);
  for (const r of (res.rows || []).sort((a, b) => b.impressions - a.impressions)) md(`| ${r.keys[0].replace(ORIGIN, "")} | ${fmt(r)} |`);
  if (!res.rows?.length) md("| (no data yet) | | | | |");
}

// Quick wins: queries ranking 8-20 with impressions.
const queries = await q(["query", "page"], null, 250);
const wins = (queries.rows || []).filter((r) => r.position >= 8 && r.position <= 20 && r.impressions >= 20).sort((a, b) => b.impressions - a.impressions).slice(0, 15);
md("\n## Striking distance (position 8–20, 20+ impressions)\n\n| Query | Page | Clicks | Impressions | CTR | Position |\n|---|---|---|---|---|---|");
for (const r of wins) md(`| ${r.keys[0]} | ${r.keys[1].replace(ORIGIN, "")} | ${fmt(r)} |`);
if (!wins.length) md("| (none yet) | | | | | |");

let newest = [];
try {
  newest = JSON.parse(readFileSync("data/scholarships.json", "utf8"))
    .sort((a, b) => b.date_added.localeCompare(a.date_added))
    .slice(0, 3)
    .map((s) => `${ORIGIN}/scholarships/${s.slug}`);
} catch {}
const inspect = (opt("--inspect", "") ? opt("--inspect").split(",") : [`${ORIGIN}/`, `${ORIGIN}/degree/phd`, `${ORIGIN}/degree/masters`, ...newest]).filter(Boolean);
md("\n## URL inspection\n\n| URL | Verdict | Coverage | Last crawl | Google canonical |\n|---|---|---|---|---|");
for (const url of inspect) {
  try {
    const r = await api("POST", "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", { inspectionUrl: url, siteUrl: SITE });
    const i = r.inspectionResult?.indexStatusResult || {};
    md(`| ${url.replace(ORIGIN, "") || "/"} | ${i.verdict} | ${i.coverageState} | ${i.lastCrawlTime || "never"} | ${i.googleCanonical || ""} |`);
  } catch (e) {
    md(`| ${url} | error | ${String(e.message).slice(0, 80)} | | |`);
  }
}

const report = out.join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
