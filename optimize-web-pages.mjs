import { lstat, readdir, rm } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const webRoot = resolve(projectRoot, "public", "web-pages");
const sourceRoot = resolve(projectRoot, "..", "Web Pages");
const shouldApply = process.argv.includes("--apply");

const deadDirectories = [
  "codexofsilence",
  "Home",
  "NoInet",
  "NotFound",
  "seized",
  "theredmirror",
  "toxicdelights",
  "Wiki1",
  "Wiki2",
  "Wiki3",
];

const deadFiles = [
  "crisiscalls/font/AdobeFnt24.lst",
  "overnightsuccess/font/AdobeFnt24.lst",
  "ringring/img/.DS_Store",
  "symphoroschosen/font/AdobeFnt24.lst",
  "tangodown/images/ACRS_icon_4_64x64.uasset",
  "voluvision/img/ACRS_icon_4_64x64.uasset",
  "youthere/images/bg.uasset",
  "blackhatpost/UbuntuMono-Bold.ttf",
  "blackhatpost/UbuntuMono-Italic.ttf",
  "crisiscalls/img/previewSpinButton.png",
  "drugtickets/img/line1.png",
  "ems/img/inner-rect.svg",
  "encrave/images/babyface.jpg",
  "forsakengifts/assets/puppet0.webp",
  "forsakengifts/assets/puppet1.webp",
  "forsakengifts/assets/puppet2.webp",
  "forsakengifts/assets/puppet3.webp",
  "iamhere/images/old/hands.jpg",
  "iamhere/images/old/spine.jpg",
  "jakobssink/img/consentButton.png",
  "jakobssink/img/continueButton.png",
  "keepsake/image/title.png",
  "killforme/images/old/target1.png",
  "killforme/images/old/target2.png",
  "killforme/images/old/target3.png",
  "killforme/images/old/target4.png",
  "killforme/images/old/target5.png",
  "labmonkey/img/keyIcon.png",
  "labmonkey/img/LAB  MONKEY.png",
  "labmonkey/img/userIcon.png",
  "mamabruguglio/fonts/McLaren-Regular.ttf",
  "mamabruguglio/fonts/Poppins-Italic.ttf",
  "mamabruguglio/fonts/Poppins-SemiBold.ttf",
  "oneless/images/SiteExample.jpeg",
  "orderofnine/images/above.jpg",
  "overnightsuccess/img/money-8760_256.gif",
  "overnightsuccess/img/money-transfer-663_256.gif",
  "overnightsuccess/img/textContain1.png",
  "overnightsuccess/img/textContain2.png",
  "overnightsuccess/img/textContain3.png",
  "redhanded/img/BackgroundPost2.png",
  "redhanded/img/BackgroundPost4.png",
  "redhanded/img/BackgroundPost6.png",
  "redtriangle/img/innerTri.jpeg",
  "shelter/img/donateBg.png",
  "shelter/img/eventsBg.png",
  "synapsedecay/font/AzeretMono-Italic.ttf",
  "synapsedecay/font/Mirza-Bold.ttf",
  "synapsedecay/font/Mirza-Medium.ttf",
  "synapsedecay/font/Mirza-SemiBold.ttf",
  "synapsedecay/img/SubOnlyText.png",
  "tangodown/images/result11.png",
  "thanksforvisting/img/disc-small.png",
  "thanksforvisting/img/fabricsLined.jpg",
  "thanksforvisting/img/fabricsLined_skewed.jpg",
  "thanksforvisting/img/sleeptalk.png",
  "thanksforvisting/img/stick.png",
  "thanksforvisting/img/warn.png",
  "thebombmaker/images/explosion6.jpg",
  "theloogaroo/images/Forest.jpg",
  "theloogaroo/images/Logo.png",
  "theloogaroo/images/TableBG.png",
  "voluvision/img/BackgroundPurchase.png",
  "voluvision/img/BackgroundTestimonial.png",
  "Global/Wiki.js",
];

const expectedFileCount = 143;
const expectedBytes = 38_039_152;

function safePath(root, relativePath) {
  const target = resolve(root, ...relativePath.split("/"));
  if (!target.startsWith(`${root}${sep}`)) {
    throw new Error(`Refusing path outside web root: ${relativePath}`);
  }
  return target;
}

async function statOrNull(path) {
  try {
    return await lstat(path);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

async function collectDirectory(path) {
  const files = [];
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const child = resolve(path, entry.name);
    if (entry.isDirectory()) files.push(...await collectDirectory(child));
    else if (entry.isFile()) files.push(child);
  }
  return files;
}

const presentDirectories = [];
const presentFiles = [];

for (const relativePath of deadDirectories) {
  const target = safePath(webRoot, relativePath);
  const source = safePath(sourceRoot, relativePath);
  const [targetStat, sourceStat] = await Promise.all([statOrNull(target), statOrNull(source)]);
  if (targetStat && !sourceStat) throw new Error(`Original backup is missing: ${relativePath}`);
  if (targetStat) presentDirectories.push({ relativePath, target });
}

for (const relativePath of deadFiles) {
  const target = safePath(webRoot, relativePath);
  const source = safePath(sourceRoot, relativePath);
  const [targetStat, sourceStat] = await Promise.all([statOrNull(target), statOrNull(source)]);
  if (targetStat && !sourceStat) throw new Error(`Original backup is missing: ${relativePath}`);
  if (targetStat) presentFiles.push({ relativePath, target });
}

if (presentDirectories.length === 0 && presentFiles.length === 0) {
  console.log("Web page assets are already optimized.");
  process.exit(0);
}

if (presentDirectories.length !== deadDirectories.length || presentFiles.length !== deadFiles.length) {
  throw new Error("Optimization targets are only partially present; no files were removed.");
}

const directoryFiles = (await Promise.all(
  presentDirectories.map(({ target }) => collectDirectory(target)),
)).flat();
const allFiles = [...directoryFiles, ...presentFiles.map(({ target }) => target)];
const sizes = await Promise.all(allFiles.map(async (path) => (await lstat(path)).size));
const totalBytes = sizes.reduce((sum, size) => sum + size, 0);

if (allFiles.length !== expectedFileCount || totalBytes !== expectedBytes) {
  throw new Error(
    `Safety check failed: expected ${expectedFileCount} files/${expectedBytes} bytes, ` +
    `found ${allFiles.length} files/${totalBytes} bytes. No files were removed.`,
  );
}

console.log(
  `${shouldApply ? "Removing" : "Ready to remove"} ${allFiles.length} unused files ` +
  `(${(totalBytes / 1024 / 1024).toFixed(3)} MiB) from ${relative(projectRoot, webRoot)}.`,
);

if (!shouldApply) {
  console.log("Dry run only. Pass --apply to perform the optimization.");
  process.exit(0);
}

for (const { target } of presentFiles) await rm(target, { force: true });
for (const { target } of presentDirectories) await rm(target, { recursive: true, force: true });

console.log("Optimization complete. The original Web Pages archive was not changed.");
