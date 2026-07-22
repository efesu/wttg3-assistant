"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  normalizeSiteName,
  SITE_CATALOG,
  type Availability,
  type SiteRecord,
} from "./site-catalog";
import { FIELD_TIPS } from "./field-tips";
import { MINER_TIERS, THREATS, type MinerTierId } from "./reference-data";

type MinuteBlock = "00-14" | "15-29" | "30-44" | "45-59";
type ScannerSort = "time" | "az";
type MarkerValues = [boolean, boolean, boolean, boolean];
type MarkerStore = Record<string, MarkerValues>;
const wikiNames = ["Codex of Silence", "Toxic Delights", "The Red Mirror"] as const;
type WikiName = (typeof wikiNames)[number];
type WikiSiteStore = Record<WikiName, string[]>;
type WikiTextStore = Record<WikiName, string>;
type PageNoteStore = Record<string, string>;
type SelectedPage = { siteId: string; subpage: string };
type RunBackup = {
  version: 1;
  app: "WTTG III Tracking Assistant";
  exportedAt: string;
  selectedWiki: WikiName;
  selectedPage: SelectedPage;
  minuteBlock: MinuteBlock;
  scannerSort: ScannerSort;
  sitesByWiki: WikiSiteStore;
  markers: MarkerStore;
  runNotesByWiki: WikiTextStore;
  pageNotes: PageNoteStore;
};

const WIKI_SITE_STORAGE_KEY = "wttg3-wiki-sites-v2";
const MARKER_STORAGE_KEY = "wttg3-marker-state";
const RUN_NOTE_STORAGE_KEY = "wttg3-run-notes";
const PAGE_NOTE_STORAGE_KEY = "wttg3-page-notes";
const emptyWikiSites = (): WikiSiteStore => ({
  "Codex of Silence": [],
  "Toxic Delights": [],
  "The Red Mirror": [],
});
const emptyWikiMessages = (): WikiTextStore => ({
  "Codex of Silence": "No sites imported",
  "Toxic Delights": "No sites imported",
  "The Red Mirror": "No sites imported",
});
const emptyWikiText = (): WikiTextStore => ({
  "Codex of Silence": "",
  "Toxic Delights": "",
  "The Red Mirror": "",
});

const minuteBlocks: MinuteBlock[] = ["00-14", "15-29", "30-44", "45-59"];
const availabilityLabels: Record<Availability, string> = {
  always: "Always",
  "00-14": "00–14",
  "00-29": "00–29",
  "15-29": "15–29",
  "30-44": "30–44",
  "30-59": "30–59",
  "45-59": "45–59",
  unavailable: "Unavailable",
};
const availabilityBlocks: Record<Exclude<Availability, "always" | "unavailable">, number[]> = {
  "00-14": [0],
  "00-29": [0, 1],
  "15-29": [1],
  "30-44": [2],
  "30-59": [2, 3],
  "45-59": [3],
};
const availabilitySortRank: Record<Availability, number> = {
  "00-14": 0,
  "00-29": 1,
  "15-29": 2,
  "30-44": 3,
  "30-59": 4,
  "45-59": 5,
  always: 6,
  unavailable: 7,
};

const markerDefinitions = [
  ["Searched without Key Cue", "search"],
  ["Searched with Key Cue", "search-cue"],
  ["Key Cue found", "key"],
  ["Fetch found", "file"],
] as const;

function MarkerSet({ values, onToggle, disabled = false }: { values: MarkerValues; onToggle: (index: number) => void; disabled?: boolean }) {
  return (
    <span className={`marker-set${disabled ? " marker-set--disabled" : ""}`} aria-label="Page progress markers">
      {markerDefinitions.map(([label, kind], index) => (
        <button
          aria-label={label}
          aria-pressed={values[index]}
          className={`marker marker--${values[index] ? "active" : "inactive"}`}
          disabled={disabled}
          key={label}
          onClick={(event) => { event.stopPropagation(); onToggle(index); }}
          title={label}
          type="button"
        >
          <span className={`marker-icon marker-icon--${kind}`} aria-hidden="true">
            {kind === "key" ? (
              <>
                <span className="marker-key__ring" />
                <span className="marker-key__shaft" />
                <span className="marker-key__teeth" />
              </>
            ) : <span className="marker-icon__core" />}
            {kind === "search-cue" && <span className="marker-icon__sparkle">✦</span>}
          </span>
        </button>
      ))}
    </span>
  );
}

function nextAvailabilityDistance(availability: Availability, block: MinuteBlock) {
  if (availability === "always" || availability === "unavailable") return 99;
  const current = minuteBlocks.indexOf(block);
  return Math.min(...availabilityBlocks[availability].map((value) => (value - current + 4) % 4));
}

function parseImport(value: string) {
  const seen = new Set<string>();
  const parsed: string[] = [];
  const lines = value.split(/[\n,]+/).map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean);
  for (const line of lines) {
    const normal = normalizeSiteName(line);
    const site = SITE_CATALOG.find((candidate) => {
      const name = normalizeSiteName(candidate.name);
      const id = normalizeSiteName(candidate.id);
      return normal === name || normal === id || normal.includes(name) || normal.includes(id);
    });
    if (site && !seen.has(site.id)) { seen.add(site.id); parsed.push(site.id); }
  }
  return parsed;
}

function CueText({ text }: { text: string }) {
  const marker = "(Audio cue)";
  const markerIndex = text.indexOf(marker);
  if (markerIndex < 0) return text;
  return <>{text.slice(0, markerIndex)}<span>{marker}</span>{text.slice(markerIndex + marker.length)}</>;
}

function referenceUrl(siteId: string, page: string) {
  return `web-pages/${encodeURIComponent(siteId)}/${encodeURIComponent(page)}.html`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isWikiName(value: unknown): value is WikiName {
  return typeof value === "string" && (wikiNames as readonly string[]).includes(value);
}

function parseRunBackup(value: unknown) {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.sitesByWiki)) throw new Error("Invalid run backup");
  const validSiteIds = new Set(SITE_CATALOG.map((site) => site.id));
  const restoredSites = emptyWikiSites();
  for (const wiki of wikiNames) {
    const siteIds = value.sitesByWiki[wiki];
    if (!Array.isArray(siteIds)) throw new Error("Invalid Wiki data");
    restoredSites[wiki] = [...new Set(siteIds.filter((id): id is string => typeof id === "string" && validSiteIds.has(id)))];
  }

  const restoredMarkers: MarkerStore = {};
  if (isRecord(value.markers)) {
    for (const [key, markerValue] of Object.entries(value.markers)) {
      if (Array.isArray(markerValue) && markerValue.length === 4 && markerValue.every((item) => typeof item === "boolean")) {
        restoredMarkers[key] = markerValue as MarkerValues;
      }
    }
  }

  const restoredRunNotes = emptyWikiText();
  if (isRecord(value.runNotesByWiki)) {
    for (const wiki of wikiNames) {
      if (typeof value.runNotesByWiki[wiki] === "string") restoredRunNotes[wiki] = value.runNotesByWiki[wiki];
    }
  }

  const restoredPageNotes: PageNoteStore = {};
  if (isRecord(value.pageNotes)) {
    for (const [key, note] of Object.entries(value.pageNotes)) {
      if (typeof note === "string") restoredPageNotes[key] = note;
    }
  }

  const selectedWiki: WikiName = isWikiName(value.selectedWiki) ? value.selectedWiki : "Codex of Silence";
  const minuteBlock: MinuteBlock = typeof value.minuteBlock === "string" && minuteBlocks.includes(value.minuteBlock as MinuteBlock) ? value.minuteBlock as MinuteBlock : "30-44";
  const scannerSort: ScannerSort = value.scannerSort === "az" ? "az" : "time";
  const rawPage = isRecord(value.selectedPage) ? value.selectedPage : {};
  const requestedSiteId = typeof rawPage.siteId === "string" ? rawPage.siteId : "";
  const selectedSiteId = restoredSites[selectedWiki].includes(requestedSiteId) ? requestedSiteId : restoredSites[selectedWiki][0] ?? "";
  const selectedSite = SITE_CATALOG.find((site) => site.id === selectedSiteId);
  const requestedSubpage = typeof rawPage.subpage === "string" ? rawPage.subpage : "index";
  const selectedSubpage = requestedSubpage === "index" || selectedSite?.subpages.includes(requestedSubpage) ? requestedSubpage : "index";

  return {
    selectedWiki,
    selectedPage: { siteId: selectedSiteId, subpage: selectedSubpage },
    minuteBlock,
    scannerSort,
    sitesByWiki: restoredSites,
    markers: restoredMarkers,
    runNotesByWiki: restoredRunNotes,
    pageNotes: restoredPageNotes,
  };
}

export default function Home() {
  const [selectedWiki, setSelectedWiki] = useState<WikiName>("Codex of Silence");
  const [sitesByWiki, setSitesByWiki] = useState<WikiSiteStore>(emptyWikiSites);
  const [importTextByWiki, setImportTextByWiki] = useState<WikiTextStore>(emptyWikiText);
  const [importMessages, setImportMessages] = useState<WikiTextStore>(emptyWikiMessages);
  const [runNotesByWiki, setRunNotesByWiki] = useState<WikiTextStore>(emptyWikiText);
  const [pageNotes, setPageNotes] = useState<PageNoteStore>({});
  const [minuteBlock, setMinuteBlock] = useState<MinuteBlock>("30-44");
  const [scannerSort, setScannerSort] = useState<ScannerSort>("time");
  const [selectedMinerTierId, setSelectedMinerTierId] = useState<MinerTierId>("tier-1");
  const [selectedThreatId, setSelectedThreatId] = useState("tanner");
  const [markers, setMarkers] = useState<MarkerStore>({});
  const [selectedPage, setSelectedPage] = useState<SelectedPage>({ siteId: "", subpage: "index" });
  const [runStatus, setRunStatus] = useState("Ready");
  const [tipIndex, setTipIndex] = useState(0);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const runImportRef = useRef<HTMLInputElement>(null);

  const importedIds = sitesByWiki[selectedWiki];
  const importText = importTextByWiki[selectedWiki];

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const savedMarkers = window.localStorage.getItem(MARKER_STORAGE_KEY);
      if (savedMarkers) {
        try { setMarkers(JSON.parse(savedMarkers)); } catch { window.localStorage.removeItem(MARKER_STORAGE_KEY); }
      }
      window.localStorage.removeItem("wttg3-wiki-sites");
      const savedWikiSites = window.localStorage.getItem(WIKI_SITE_STORAGE_KEY);
      if (savedWikiSites) {
        try { setSitesByWiki(JSON.parse(savedWikiSites)); } catch { window.localStorage.removeItem(WIKI_SITE_STORAGE_KEY); }
      } else {
        setSitesByWiki(emptyWikiSites());
        setImportMessages(emptyWikiMessages());
        setSelectedPage({ siteId: "", subpage: "index" });
      }
      const savedRunNotes = window.localStorage.getItem(RUN_NOTE_STORAGE_KEY);
      if (savedRunNotes) {
        try { setRunNotesByWiki((current) => ({ ...current, ...JSON.parse(savedRunNotes) })); } catch { window.localStorage.removeItem(RUN_NOTE_STORAGE_KEY); }
      }
      const savedPageNotes = window.localStorage.getItem(PAGE_NOTE_STORAGE_KEY);
      if (savedPageNotes) {
        try { setPageNotes(JSON.parse(savedPageNotes)); } catch { window.localStorage.removeItem(PAGE_NOTE_STORAGE_KEY); }
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    let timeoutId = 0;
    const scheduleNextTip = () => {
      timeoutId = window.setTimeout(() => {
        setTipIndex((current) => {
          if (FIELD_TIPS.length <= 1) return current;
          const next = Math.floor(Math.random() * (FIELD_TIPS.length - 1));
          return next >= current ? next + 1 : next;
        });
        scheduleNextTip();
      }, 10000);
    };
    scheduleNextTip();
    return () => window.clearTimeout(timeoutId);
  }, []);

  const importedSites = useMemo(
    () => importedIds.map((id) => SITE_CATALOG.find((site) => site.id === id)).filter((site): site is SiteRecord => Boolean(site)),
    [importedIds],
  );

  const scannerSites = useMemo(() => [...importedSites].sort((left, right) => {
    if (scannerSort === "az") return left.name.localeCompare(right.name);
    const timeDifference = availabilitySortRank[left.availability] - availabilitySortRank[right.availability];
    return timeDifference || left.name.localeCompare(right.name);
  }), [importedSites, scannerSort]);

  const scanOrder = useMemo(() => importedSites.filter((site) => site.availability !== "unavailable").sort((left, right) => {
    const leftAlways = left.availability === "always" ? 1 : 0;
    const rightAlways = right.availability === "always" ? 1 : 0;
    if (leftAlways !== rightAlways) return leftAlways - rightAlways;
    if (!leftAlways) {
      const distance = nextAvailabilityDistance(left.availability, minuteBlock) - nextAvailabilityDistance(right.availability, minuteBlock);
      if (distance) return distance;
    }
    const childCount = left.subpages.length - right.subpages.length;
    if (childCount) return childCount;
    return left.name.localeCompare(right.name);
  }), [importedSites, minuteBlock]);

  const selectedMinerTier = MINER_TIERS.find((tier) => tier.id === selectedMinerTierId) ?? MINER_TIERS[0];
  const sortedMiners = useMemo(() => [...selectedMinerTier.miners].sort((left, right) => right.rate - left.rate), [selectedMinerTier]);
  const selectedThreat = THREATS.find((threat) => threat.id === selectedThreatId) ?? THREATS[0];

  const markerValues = (key: string): MarkerValues => markers[key] ?? [false, false, false, false];
  const toggleMarker = (key: string, index: number) => setMarkers((current) => {
    const next = [...markerValues(key)] as MarkerValues;
    next[index] = !next[index];
    const updated = { ...current, [key]: next };
    window.localStorage.setItem(MARKER_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  });
  const importSites = () => {
    const parsed = parseImport(importText);
    if (!parsed.length) {
      setImportMessages((current) => ({ ...current, [selectedWiki]: "No recognized sites found" }));
      return;
    }
    const existingIds = sitesByWiki[selectedWiki];
    const addedIds = parsed.filter((id) => !existingIds.includes(id));
    const mergedIds = [...existingIds, ...addedIds];

    if (addedIds.length) {
      setSitesByWiki((current) => {
        const updated = { ...current, [selectedWiki]: mergedIds };
        window.localStorage.setItem(WIKI_SITE_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    }

    setImportTextByWiki((current) => ({ ...current, [selectedWiki]: "" }));
    setImportMessages((current) => ({
      ...current,
      [selectedWiki]: addedIds.length
        ? `${addedIds.length} ${addedIds.length === 1 ? "site" : "sites"} added · ${mergedIds.length} total`
        : "All recognized sites are already listed for this Wiki",
    }));

    const firstAdded = SITE_CATALOG.find((site) => site.id === addedIds[0]);
    if (firstAdded) setSelectedPage({ siteId: firstAdded.id, subpage: "index" });
  };
  const removeSite = (siteId: string) => {
    const removedSite = SITE_CATALOG.find((site) => site.id === siteId);
    const remainingIds = importedIds.filter((id) => id !== siteId);
    const updated = { ...sitesByWiki, [selectedWiki]: remainingIds };
    setSitesByWiki(updated);
    window.localStorage.setItem(WIKI_SITE_STORAGE_KEY, JSON.stringify(updated));
    setImportMessages((current) => ({
      ...current,
      [selectedWiki]: `${removedSite?.name ?? "Site"} removed · ${remainingIds.length} total`,
    }));
    if (selectedPage.siteId === siteId) {
      const firstSite = SITE_CATALOG.find((site) => site.id === remainingIds[0]);
      setSelectedPage(firstSite ? { siteId: firstSite.id, subpage: "index" } : { siteId: "", subpage: "index" });
    }
  };
  const clearWikiSites = () => {
    if (!importedIds.length || !window.confirm(`Clear all sites from ${selectedWiki}? Saved markers and notes will be kept.`)) return;
    const updated = { ...sitesByWiki, [selectedWiki]: [] };
    setSitesByWiki(updated);
    window.localStorage.setItem(WIKI_SITE_STORAGE_KEY, JSON.stringify(updated));
    setImportTextByWiki((current) => ({ ...current, [selectedWiki]: "" }));
    setImportMessages((current) => ({ ...current, [selectedWiki]: "Wiki site list cleared" }));
    setSelectedPage({ siteId: "", subpage: "index" });
  };
  const selectWiki = (wiki: WikiName) => {
    setSelectedWiki(wiki);
    const firstSite = SITE_CATALOG.find((site) => site.id === sitesByWiki[wiki][0]);
    setSelectedPage(firstSite ? { siteId: firstSite.id, subpage: "index" } : { siteId: "", subpage: "index" });
  };
  const markerKey = (siteId: string, subpage: string) => `${selectedWiki}:${siteId}:${subpage}`;
  const selectedSite = importedIds.includes(selectedPage.siteId) ? SITE_CATALOG.find((site) => site.id === selectedPage.siteId) : undefined;
  const selectedNoteKey = selectedPage.siteId ? `${selectedWiki}:${selectedPage.siteId}:${selectedPage.subpage}` : "";
  const runNote = runNotesByWiki[selectedWiki] ?? "";
  const selectedPageNote = selectedNoteKey ? pageNotes[selectedNoteKey] ?? "" : "";
  const lineCount = Math.max(17, runNote.split("\n").length);

  const updateRunNote = (value: string) => {
    const updated = { ...runNotesByWiki, [selectedWiki]: value };
    setRunNotesByWiki(updated);
    window.localStorage.setItem(RUN_NOTE_STORAGE_KEY, JSON.stringify(updated));
  };

  const updatePageNote = (value: string) => {
    if (!selectedNoteKey) return;
    const updated = { ...pageNotes };
    if (value) updated[selectedNoteKey] = value;
    else delete updated[selectedNoteKey];
    setPageNotes(updated);
    window.localStorage.setItem(PAGE_NOTE_STORAGE_KEY, JSON.stringify(updated));
  };

  const clearRunNote = () => {
    if (!runNote || !window.confirm(`Clear the run notes for ${selectedWiki}?`)) return;
    updateRunNote("");
  };

  const resetRun = () => {
    if (!window.confirm("Reset the entire run? This clears all Wiki lists, markers, and notes on this device.")) return;
    const resetSites = emptyWikiSites();
    setSitesByWiki(resetSites);
    setImportTextByWiki(emptyWikiText());
    setImportMessages(emptyWikiMessages());
    setRunNotesByWiki(emptyWikiText());
    setPageNotes({});
    setMarkers({});
    setSelectedWiki("Codex of Silence");
    setSelectedPage({ siteId: "", subpage: "index" });
    setMinuteBlock("30-44");
    setScannerSort("time");
    window.localStorage.setItem(WIKI_SITE_STORAGE_KEY, JSON.stringify(resetSites));
    window.localStorage.removeItem(MARKER_STORAGE_KEY);
    window.localStorage.removeItem(RUN_NOTE_STORAGE_KEY);
    window.localStorage.removeItem(PAGE_NOTE_STORAGE_KEY);
    if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = 0;
    setRunStatus("Run reset");
  };

  const exportRun = () => {
    const backup: RunBackup = {
      version: 1,
      app: "WTTG III Tracking Assistant",
      exportedAt: new Date().toISOString(),
      selectedWiki,
      selectedPage,
      minuteBlock,
      scannerSort,
      sitesByWiki,
      markers,
      runNotesByWiki,
      pageNotes,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wttg3-run-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 100);
    setRunStatus("Run backup exported");
  };

  const importRun = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file || !window.confirm("Import this backup and replace the current run data?")) return;
    try {
      const restored = parseRunBackup(JSON.parse((await file.text()).replace(/^\uFEFF/, "")));
      setSitesByWiki(restored.sitesByWiki);
      setImportTextByWiki(emptyWikiText());
      const restoredMessages = emptyWikiMessages();
      for (const wiki of wikiNames) {
        const count = restored.sitesByWiki[wiki].length;
        restoredMessages[wiki] = count ? `${count} ${count === 1 ? "site" : "sites"} restored` : "No sites imported";
      }
      setImportMessages(restoredMessages);
      setMarkers(restored.markers);
      setRunNotesByWiki(restored.runNotesByWiki);
      setPageNotes(restored.pageNotes);
      setSelectedWiki(restored.selectedWiki);
      setSelectedPage(restored.selectedPage);
      setMinuteBlock(restored.minuteBlock);
      setScannerSort(restored.scannerSort);
      window.localStorage.setItem(WIKI_SITE_STORAGE_KEY, JSON.stringify(restored.sitesByWiki));
      window.localStorage.setItem(MARKER_STORAGE_KEY, JSON.stringify(restored.markers));
      window.localStorage.setItem(RUN_NOTE_STORAGE_KEY, JSON.stringify(restored.runNotesByWiki));
      window.localStorage.setItem(PAGE_NOTE_STORAGE_KEY, JSON.stringify(restored.pageNotes));
      if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = 0;
      setRunStatus(`Restored ${file.name}`);
    } catch {
      setRunStatus("Invalid run backup file");
    }
  };

  const exportNotes = () => {
    const pageSections = Object.entries(pageNotes)
      .filter(([key, value]) => key.startsWith(`${selectedWiki}:`) && value.trim())
      .map(([key, value]) => {
        const [, siteId, subpage] = key.split(":");
        const siteName = SITE_CATALOG.find((site) => site.id === siteId)?.name ?? siteId;
        return `[${siteName} / ${subpage}]\n${value.trim()}`;
      })
      .sort((left, right) => left.localeCompare(right));
    const content = [
      "WELCOME TO THE GAME III — TRACKING ASSISTANT",
      `WIKI: ${selectedWiki}`,
      "",
      "RUN NOTES",
      runNote.trim() || "(No run notes)",
      "",
      "PAGE NOTES",
      pageSections.length ? pageSections.join("\n\n") : "(No page notes)",
      "",
    ].join("\n");
    const blob = new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wttg3-${selectedWiki.toLowerCase().replace(/\s+/g, "-")}-notes.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  return (
    <main className="tracker-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">WELCOME TO THE GAME III</p>
          <h1>Tracking Assistant</h1>
        </div>
        <p className="project-note">Unofficial fan-made companion<span>Not affiliated with the game’s creators or publishers.</span></p>
      </header>

      <section className="tracker-grid" aria-label="WTTG III tracker dashboard">
        <aside className="panel panel--wiki">
          <div className="panel-heading"><div><p className="eyebrow">WIKI / RUN</p><h2>Site Scanner</h2></div><span className="run-chip">LOCAL RUN</span></div>
          <div className="run-toolbar">
            <div className="run-toolbar-copy"><span>RUN DATA</span><small title={runStatus}>{runStatus}</small></div>
            <div className="run-toolbar-actions"><button onClick={exportRun} title="Export the complete run" type="button">Export</button><button onClick={() => runImportRef.current?.click()} title="Import a run backup" type="button">Import</button><button className="run-reset-button" onClick={resetRun} title="Reset all run data" type="button">Reset</button></div>
            <input accept="application/json,.json" className="run-import-input" onChange={importRun} ref={runImportRef} type="file" />
          </div>
          <div className="wiki-tabs" aria-label="Deep Wiki selection">
            {wikiNames.map((wiki) => <button className={`tab${selectedWiki === wiki ? " tab--active" : ""}`} key={wiki} onClick={() => selectWiki(wiki)} type="button">{wiki}</button>)}
          </div>
          <div className="import-box">
            <span>PASTE SITE LIST</span>
            <textarea aria-label="Paste site list" onChange={(event) => setImportTextByWiki((current) => ({ ...current, [selectedWiki]: event.target.value }))} placeholder="Paste a Wiki site list here to import…" value={importText} />
            <div className="import-actions"><button className="import-button" onClick={importSites} type="button">Import</button><button className="clear-wiki-button" disabled={!importedIds.length} onClick={clearWikiSites} type="button">Clear</button></div>
            <small>{importMessages[selectedWiki]} · {selectedWiki}</small>
          </div>
          <div className="scanner-toolbar" aria-label="Site Scanner sorting">
            <span>SORT SITES</span>
            <div className="scanner-sort-buttons">
              <button aria-pressed={scannerSort === "time"} className={scannerSort === "time" ? "sort-button sort-button--active" : "sort-button"} onClick={() => setScannerSort("time")} type="button">Time</button>
              <button aria-pressed={scannerSort === "az"} className={scannerSort === "az" ? "sort-button sort-button--active" : "sort-button"} onClick={() => setScannerSort("az")} type="button">A–Z</button>
            </div>
          </div>
          <div className="section-label tree-labels"><span>WEBSITE / PAGE</span><span>AVAILABILITY</span><span>REFERENCE</span><span>MARKERS</span></div>
          <div className="site-tree">
            {scannerSites.map((site) => {
              const unavailable = site.availability === "unavailable";
              const selected = selectedPage.siteId === site.id && selectedPage.subpage === "index";
              return <div className="site-entry" key={site.id}>
                <div className={`page-row${unavailable ? " page-row--unavailable" : ""}${selected ? " page-row--selected" : ""}`} onClick={() => setSelectedPage({ siteId: site.id, subpage: "index" })}>
                  <div className="site-name-cell"><button className="site-name" type="button">{site.name}</button><button aria-label={`Remove ${site.name} from ${selectedWiki}`} className="site-remove" onClick={(event) => { event.stopPropagation(); removeSite(site.id); }} title={`Remove ${site.name}`} type="button">×</button></div>
                  <span className="availability">{availabilityLabels[site.availability]}</span>
                  {unavailable ? <span aria-label="No HTML reference available" className="page-open page-open--disabled" role="img">↗</span> : <a aria-label={`Open ${site.name} HTML reference`} className="page-open" href={referenceUrl(site.id, "index")} onClick={(event) => { event.stopPropagation(); setSelectedPage({ siteId: site.id, subpage: "index" }); }} rel="noopener noreferrer" target="_blank" title={`Open ${site.name} reference`}>↗</a>}
                  <MarkerSet disabled={unavailable} onToggle={(index) => toggleMarker(markerKey(site.id, "index"), index)} values={markerValues(markerKey(site.id, "index"))} />
                </div>
                {site.subpages.length > 0 && <div className="subpage-list">
                  {site.subpages.map((subpage) => <div className={`page-row${selectedPage.siteId === site.id && selectedPage.subpage === subpage ? " page-row--selected" : ""}`} key={subpage} onClick={() => setSelectedPage({ siteId: site.id, subpage })}>
                    <button className="site-name" type="button">{subpage}</button><span className="availability">Subpage</span><a aria-label={`Open ${site.name} ${subpage} HTML reference`} className="page-open" href={referenceUrl(site.id, subpage)} onClick={(event) => { event.stopPropagation(); setSelectedPage({ siteId: site.id, subpage }); }} rel="noopener noreferrer" target="_blank" title={`Open ${site.name} / ${subpage}`}>↗</a>
                    <MarkerSet onToggle={(index) => toggleMarker(markerKey(site.id, subpage), index)} values={markerValues(markerKey(site.id, subpage))} />
                  </div>)}
                </div>}
              </div>;
            })}
            {importedSites.length === 0 && <div className="empty-wiki">No sites imported for this Wiki.</div>}
          </div>
          <section className="scan-order"><div className="section-title-row"><div><p className="eyebrow">RECOMMENDED SCAN ORDER</p><h3>Fastest useful checks</h3></div><label className="time-selector"><span>IN-GAME MINUTE</span><select aria-label="Select in-game minute block" onChange={(event) => setMinuteBlock(event.target.value as MinuteBlock)} value={minuteBlock}>{minuteBlocks.map((block) => <option key={block} value={block}>{block.replace("-", "–")}</option>)}</select></label></div>
            <ol>{scanOrder.map((site, index) => <li key={site.id}><span>{index + 1}</span><strong>{site.name}</strong><em>{availabilityLabels[site.availability]}</em></li>)}</ol>
          </section>
        </aside>

        <section className="panel panel--notes"><div className="panel-heading"><div><p className="eyebrow">RUN NOTES</p><h2>Keep the thread</h2><span className="local-save-label">Autosaved on this device</span></div><div className="notes-actions"><button disabled={!runNote} onClick={clearRunNote} type="button">Clear</button><button onClick={exportNotes} type="button">Export</button></div></div>
          <div className="notepad">
            <div className="line-numbers" ref={lineNumbersRef}>{Array.from({ length: lineCount }, (_, index) => <span key={index}>{String(index + 1).padStart(2, "0")}</span>)}</div>
            <textarea aria-label={`${selectedWiki} run notes`} className="paper-lines" onChange={(event) => updateRunNote(event.target.value)} onScroll={(event) => { if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = event.currentTarget.scrollTop; }} placeholder="Write run notes, words, routes, and reminders here…" spellCheck={false} value={runNote} />
          </div>
          <div className="selected-note"><div className="section-title-row"><div><p className="eyebrow">SELECTED PAGE NOTE</p><h3>{selectedSite ? `${selectedSite.name} / ${selectedPage.subpage}` : "Select a site or subpage"}</h3></div><span className={`note-status${selectedPageNote.trim() ? " note-status--saved" : ""}`}>{selectedPageNote.trim() ? "Saved locally" : "Not started"}</span></div><textarea aria-label="Selected page note" className="page-note-input" disabled={!selectedSite} key={selectedNoteKey} onChange={(event) => updatePageNote(event.target.value)} placeholder={selectedSite ? "Keep page-specific details, remembered words, and follow-up checks here…" : "Select a site or subpage to add a note."} spellCheck={false} value={selectedPageNote} /></div>
        </section>

        <aside className="right-stack">
          <section className="panel panel--miners">
            <div className="panel-heading"><div><p className="eyebrow">VIRTMESH</p><h2>Mining rates</h2></div><span className="run-chip">DOS / MIN</span></div>
            <div className="tier-tabs" aria-label="VirtMesh layer selection">
              {MINER_TIERS.map((tier) => <button aria-pressed={selectedMinerTier.id === tier.id} className={`tab${selectedMinerTier.id === tier.id ? " tab--active" : ""}`} key={tier.id} onClick={() => setSelectedMinerTierId(tier.id)} type="button">{tier.label}</button>)}
            </div>
            <div className="tier-summary"><span>{selectedMinerTier.requirement}</span><strong>Fastest first</strong></div>
            <div className="miner-table">
              <div className="miner-header"><span>#</span><span>MINER</span><span>DOS COIN / MIN</span></div>
              {sortedMiners.map((miner, index) => <div className="miner-row" key={miner.name}><span>{String(index + 1).padStart(2, "0")}</span><strong>{miner.name}</strong><em>{miner.rate.toFixed(2)}</em></div>)}
            </div>
          </section>

          <section className="panel panel--threats">
            <div className="panel-heading"><div><p className="eyebrow">THREAT DATABASE</p><h2>Know the pattern</h2></div><span className="threat-count">{String(THREATS.length).padStart(2, "0")} THREATS</span></div>
            <div className="threat-tabs" aria-label="Threat selection">
              {THREATS.map((threat) => <button aria-pressed={selectedThreat.id === threat.id} className={`threat-tab${selectedThreat.id === threat.id ? " threat-tab--active" : ""}`} key={threat.id} onClick={() => setSelectedThreatId(threat.id)} type="button">{threat.name}</button>)}
            </div>
            <div className="threat-detail">
              <div className="threat-summary"><span className="subject-label">SUBJECT</span><h3>{selectedThreat.name}</h3><p>{selectedThreat.summary}</p></div>
              <div className="threat-cards">
                {([
                  ["Behavior", selectedThreat.behavior],
                  ["Cues", selectedThreat.cues],
                  ["Counter", selectedThreat.counter],
                ] as const).map(([title, items]) => <article key={title}><h4>{title}</h4><ul>{items.map((item) => <li key={item}>{title === "Cues" ? <CueText text={item} /> : item}</li>)}</ul></article>)}
              </div>
            </div>
          </section>
        </aside>
      </section>
      <footer className="tip-bar"><p key={tipIndex}>{FIELD_TIPS[tipIndex]}</p></footer>
    </main>
  );
}
