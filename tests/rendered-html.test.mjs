import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, extname, posix, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const webRoot = resolve(projectRoot, "public", "web-pages");

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

async function readCatalog() {
  const source = await readFile(resolve(projectRoot, "app", "site-catalog.ts"), "utf8");
  const marker = "export const SITE_CATALOG";
  const assignment = source.indexOf("=", source.indexOf(marker));
  const start = source.indexOf("[", assignment);
  const end = source.indexOf("\n];", start);
  assert.ok(start >= 0 && end > start, "SITE_CATALOG array could not be parsed");
  return JSON.parse(source.slice(start, end + 2));
}

async function walk(root, directory = root) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(root, path));
    else if (entry.isFile()) files.push(relative(root, path).replaceAll("\\", "/"));
  }
  return files;
}

function expectedHtml(catalog) {
  return catalog
    .filter((site) => site.availability !== "unavailable")
    .flatMap((site) => [
      `${site.id}/index.html`,
      ...site.subpages.map((subpage) => `${site.id}/${subpage}.html`),
    ]);
}

function stripComments(text, extension) {
  let cleaned = text;
  if ([".css", ".js", ".html"].includes(extension)) cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, "");
  if (extension === ".html") cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, "");
  return cleaned;
}

function localReferences(text, extension) {
  const refs = [];
  const cleaned = stripComments(text, extension);
  const addMatches = (regex, group = 2) => {
    for (const match of cleaned.matchAll(regex)) refs.push(match[group]);
  };

  if (extension === ".html") {
    addMatches(/\b(?:src|href|poster|data)\s*=\s*(["'])(.*?)\1/gi);
    addMatches(/\bLinkClick\s*\(\s*(["'])(.*?)\1/gi);
    for (const match of cleaned.matchAll(/\bsrcset\s*=\s*(["'])(.*?)\1/gi)) {
      for (const candidate of match[2].split(",")) refs.push(candidate.trim().split(/\s+/)[0]);
    }
    addMatches(/\burl\(\s*(["']?)(.*?)\1\s*\)/gi);
  } else if (extension === ".css") {
    addMatches(/\burl\(\s*(["']?)(.*?)\1\s*\)/gi);
    addMatches(/@import\s+(["'])(.*?)\1/gi);
  } else if (extension === ".js") {
    addMatches(/(["'`])([^"'`\r\n]+?\.(?:css|gif|html|jpe?g|js|mp3|mp4|ogg|otf|png|svg|ttf|wav|webm|webp|woff2?))\1/gi);
  }

  return refs;
}

function cleanReference(value) {
  const trimmed = value.trim();
  if (!trimmed || /^(?:#|data:|https?:|mailto:|javascript:|tel:)/i.test(trimmed)) return null;
  try {
    return decodeURIComponent(trimmed.split(/[?#]/, 1)[0]).replaceAll("\\", "/");
  } catch {
    return trimmed.split(/[?#]/, 1)[0].replaceAll("\\", "/");
  }
}

function resolveReference(fromFile, value) {
  if (value.startsWith("/web-pages/")) return value.slice("/web-pages/".length);
  if (value.startsWith("/")) return value.slice(1);
  return posix.normalize(posix.join(posix.dirname(fromFile), value));
}

test("server-renders the finished Tracking Assistant", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>WTTG III Tracking Assistant<\/title>/i);
  assert.match(html, /Tracking Assistant/);
  assert.match(html, /Site Scanner/);
  assert.match(html, /Mining rates/);
  assert.match(html, /THREAT DATABASE/i);
  assert.doesNotMatch(html, /codex-preview|Building your site|react-loading-skeleton/i);
});

test("catalog contains all 51 sites and 132 exact-case HTML references", async () => {
  const catalog = await readCatalog();
  const accessible = catalog.filter((site) => site.availability !== "unavailable");
  const htmlFiles = expectedHtml(catalog);
  const publicFiles = await walk(webRoot);
  const exact = new Set(publicFiles);
  const lower = new Map(publicFiles.map((path) => [path.toLowerCase(), path]));

  assert.equal(accessible.length, 51);
  assert.equal(accessible.reduce((sum, site) => sum + site.subpages.length, 0), 81);
  assert.equal(htmlFiles.length, 132);
  assert.equal(new Set(accessible.map((site) => site.id.toLowerCase())).size, 51);
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(Object.groupBy(accessible, (site) => site.availability))
        .map(([availability, sites]) => [availability, sites.length]),
    ),
    { always: 26, "00-14": 5, "00-29": 6, "15-29": 3, "30-44": 6, "30-59": 4, "45-59": 1 },
  );

  for (const path of htmlFiles) {
    assert.ok(exact.has(path), `Missing or incorrectly cased catalog page: ${lower.get(path.toLowerCase()) ?? path}`);
    const html = await readFile(resolve(webRoot, ...path.split("/")), "utf8");
    assert.match(html, /tracker-key-cues\.css/i, `Key Cue annotation stylesheet missing from ${path}`);
  }
});

test("reachable pages have no new missing or case-mismatched local assets", async () => {
  const catalog = await readCatalog();
  const allFiles = await walk(webRoot);
  const exact = new Set(allFiles);
  const lower = new Map(allFiles.map((path) => [path.toLowerCase(), path]));
  const queue = [...expectedHtml(catalog)];
  const visited = new Set();
  const missing = new Set();
  const caseMismatches = new Set();
  const knownOriginalOmissions = new Set([
    "finalstanding/textLoad",
    "labmonkey/sign.js",
    "thanksforvisting/images/babycard.jpg",
    "thanksforvisting/images/bg1.jpg",
    "thanksforvisting/images/bg2.jpg",
    "thanksforvisting/images/bgmain.jpg",
    "thanksforvisting/img/babycard.jpg",
    "thanksforvisting/img/bg2.jpg",
    "TheGrey/img/pfp.png",
    "TheGrey/join.html",
    "shelter/_event.webm",
  ].map((path) => path.toLowerCase()));

  while (queue.length) {
    const current = queue.shift();
    if (visited.has(current)) continue;
    visited.add(current);
    if (!exact.has(current)) continue;

    const extension = extname(current).toLowerCase();
    if (![".html", ".css", ".js"].includes(extension)) continue;
    const text = await readFile(resolve(webRoot, ...current.split("/")), "utf8");

    for (const rawReference of localReferences(text, extension)) {
      const cleaned = cleanReference(rawReference);
      if (!cleaned) continue;

      const candidates = [resolveReference(current, cleaned)];
      if (extension === ".js" && !cleaned.startsWith("/") && current.includes("/")) {
        candidates.push(posix.normalize(posix.join(current.split("/")[0], cleaned)));
      }

      const exactCandidate = candidates.find((candidate) => exact.has(candidate));
      if (exactCandidate) {
        if ([".html", ".css", ".js"].includes(extname(exactCandidate).toLowerCase())) queue.push(exactCandidate);
        continue;
      }

      const caseCandidate = candidates.map((candidate) => lower.get(candidate.toLowerCase())).find(Boolean);
      if (caseCandidate) {
        caseMismatches.add(`${current} -> ${cleaned} (actual: ${caseCandidate})`);
        continue;
      }

      const normalized = candidates[0].toLowerCase();
      if (!knownOriginalOmissions.has(normalized)) missing.add(`${current} -> ${cleaned}`);
    }
  }

  assert.deepEqual([...caseMismatches], []);
  assert.deepEqual([...missing], []);
  assert.ok(visited.size >= 200, `Dependency crawl was unexpectedly small: ${visited.size} files`);
});

test("tips rotate randomly every ten seconds without immediate repeats", async () => {
  const [page, tips] = await Promise.all([
    readFile(resolve(projectRoot, "app", "page.tsx"), "utf8"),
    readFile(resolve(projectRoot, "app", "field-tips.ts"), "utf8"),
  ]);
  const tipCount = [...tips.matchAll(/^\s*["“].*[",]$/gm)].length;

  assert.equal(tipCount, 24);
  assert.match(page, /Math\.random\(\)/);
  assert.match(page, /FIELD_TIPS\.length - 1/);
  assert.match(page, /next >= current \? next \+ 1 : next/);
  assert.match(page, /}, 10000\);/);
});
