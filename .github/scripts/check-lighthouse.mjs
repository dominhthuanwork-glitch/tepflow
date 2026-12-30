import fs from "node:fs";
import path from "node:path";

const resultsDir = process.env.LHCI_RESULTS_DIR || ".lh-results";
const baselineFile = process.env.BASELINE_FILE || ".lh-baseline.json";
const targetUrl = process.env.TARGET_URL || "";
const repo = process.env.REPO || "";
const eventName = process.env.EVENT_NAME || "push";
const forceNotify = process.env.FORCE_NOTIFY === "true";
const commitMsg = (process.env.COMMIT_MSG || "Scheduled / Manual Audit")
  .trim()
  .split("\n")[0]
  .slice(0, 80);
const runUrl = process.env.RUN_URL || "";
const projectType = (process.env.PROJECT_TYPE || "tepflow").toLowerCase();

const THRESHOLDS = {
  tepflow: {
    mobile: {
      floor: { performance: 85, accessibility: 90, "best-practices": 90, seo: 90 },
      drop: { performance: 5, accessibility: 3, "best-practices": 3, seo: 3 },
    },
    desktop: {
      floor: { performance: 92, accessibility: 92, "best-practices": 92, seo: 92 },
      drop: { performance: 4, accessibility: 3, "best-practices": 3, seo: 3 },
    },
  },
  docshare: {
    mobile: {
      floor: { performance: 75, accessibility: 88, "best-practices": 88, seo: 88 },
      drop: { performance: 6, accessibility: 3, "best-practices": 3, seo: 3 },
    },
    desktop: {
      floor: { performance: 88, accessibility: 90, "best-practices": 90, seo: 90 },
      drop: { performance: 5, accessibility: 3, "best-practices": 3, seo: 3 },
    },
  },
};

const rules = THRESHOLDS[projectType] || THRESHOLDS.tepflow;
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
const LABELS = {
  performance: "Perf",
  accessibility: "A11y",
  "best-practices": "BP",
  seo: "SEO",
};

function median(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function formatScoreWithDelta(now, prev) {
  if (typeof prev !== "number") return `${now}`;
  const diff = now - prev;
  if (diff === 0) return `${now} (=)`;
  return `${prev} → ${now} (${diff > 0 ? "+" : ""}${diff})`;
}

function extractConsoleSnippet(lhr) {
  const audit = lhr?.audits?.["errors-in-console"];
  const first = audit?.details?.items?.[0];
  if (!first) return "";
  const raw = first.description || first.source || "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 100);
}

function summarizeDevice(prefix) {
  if (!fs.existsSync(resultsDir)) {
    throw new Error(`Không tìm thấy thư mục kết quả: ${resultsDir}`);
  }

  const files = fs
    .readdirSync(resultsDir)
    .filter((f) => f.startsWith(`${prefix}-`) && f.endsWith(".json"))
    .sort();

  if (files.length === 0) {
    throw new Error(`Không tìm thấy file kết quả cho ${prefix} trong ${resultsDir}`);
  }

  const buckets = { performance: [], accessibility: [], "best-practices": [], seo: [] };
  const runs = [];

  for (const file of files) {
    const lhr = JSON.parse(fs.readFileSync(path.join(resultsDir, file), "utf8"));
    const perfScore =
      typeof lhr.categories?.performance?.score === "number"
        ? Math.round(lhr.categories.performance.score * 100)
        : 0;

    for (const key of CATEGORIES) {
      const score = lhr.categories?.[key]?.score;
      if (typeof score === "number") buckets[key].push(Math.round(score * 100));
    }
    runs.push({ perfScore, lhr });
  }

  const scores = {};
  for (const key of CATEGORIES) {
    scores[key] = buckets[key].length ? median(buckets[key]) : 0;
  }

  // Chọn lần chạy có điểm Performance gần median nhất làm đại diện
  const repRun = runs.reduce((best, curr) => {
    const bestDist = Math.abs(best.perfScore - scores.performance);
    const currDist = Math.abs(curr.perfScore - scores.performance);
    return currDist < bestDist ? curr : best;
  }, runs[0]);
  const repLhr = repRun.lhr;

  const cwv = {
    lcp: repLhr?.audits?.["largest-contentful-paint"]?.displayValue || "N/A",
    cls: repLhr?.audits?.["cumulative-layout-shift"]?.displayValue || "N/A",
    tbt: repLhr?.audits?.["total-blocking-time"]?.displayValue || "N/A",
  };

  const tag = prefix.toUpperCase();
  const badAudits = Object.values(repLhr?.audits || {})
    .filter(
      (a) =>
        typeof a.score === "number" &&
        a.score < 0.9 &&
        !["notApplicable", "informative", "manual"].includes(a.scoreDisplayMode) &&
        a.title
    )
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((a) => {
      if (a.id === "errors-in-console") {
        const snippet = extractConsoleSnippet(repLhr);
        return `• [${tag}] ${a.title}${snippet ? `: ${snippet}` : ""}`;
      }
      return `• [${tag}] ${a.title}${a.displayValue ? ` (${a.displayValue})` : ""}`;
    });

  return { scores, cwv, badAudits };
}

const mobile = summarizeDevice("mobile");
const desktop = summarizeDevice("desktop");

let baseline = null;
if (fs.existsSync(baselineFile)) {
  try {
    baseline = JSON.parse(fs.readFileSync(baselineFile, "utf8"));
  } catch {
    baseline = null;
  }
}

const alerts = [];
const alertedDevices = new Set();

function checkAlerts(deviceName, scores) {
  const rule = rules[deviceName];
  for (const key of CATEGORIES) {
    const now = scores[key];
    const prev = baseline?.[deviceName]?.[key];
    if (typeof prev === "number" && prev - now >= rule.drop[key]) {
      alerts.push(`${deviceName.toUpperCase()} ${LABELS[key]}: ${prev} → ${now} (tụt ${prev - now}đ)`);
      alertedDevices.add(deviceName);
    } else if (now < rule.floor[key]) {
      alerts.push(`${deviceName.toUpperCase()} ${LABELS[key]}: ${now} (dưới ${rule.floor[key]})`);
      alertedDevices.add(deviceName);
    }
  }
}

checkAlerts("mobile", mobile.scores);
checkAlerts("desktop", desktop.scores);

const isWeeklyOrManual = eventName === "schedule" || eventName === "workflow_dispatch";
const shouldNotify = forceNotify || isWeeklyOrManual || alerts.length > 0;

// Lưu baseline mới để workflow đẩy lên branch lh-history
fs.writeFileSync(
  baselineFile,
  JSON.stringify(
    {
      updatedAt: new Date().toISOString(),
      url: targetUrl,
      mobile: mobile.scores,
      desktop: desktop.scores,
    },
    null,
    2
  )
);

const outputFile = process.env.GITHUB_OUTPUT;
if (outputFile) {
  fs.appendFileSync(outputFile, `should_notify=${shouldNotify}\n`);
}

if (shouldNotify) {
  let header = "✅ LIGHTHOUSE BÁO CÁO TUẦN";
  if (alerts.length > 0) header = "⚠️ LIGHTHOUSE CẢNH BÁO TỤT ĐIỂM";
  else if (eventName === "workflow_dispatch") header = "📊 LIGHTHOUSE KIỂM TRA THỦ CÔNG";

  const prevM = baseline?.mobile || {};
  const prevD = baseline?.desktop || {};

  const lines = [
    header,
    `Dự án: ${repo}`,
    `URL: ${targetUrl}`,
    `Commit: ${commitMsg}`,
    "",
    `📱 Mobile → Perf: ${formatScoreWithDelta(mobile.scores.performance, prevM.performance)} | A11y: ${formatScoreWithDelta(mobile.scores.accessibility, prevM.accessibility)} | BP: ${formatScoreWithDelta(mobile.scores["best-practices"], prevM["best-practices"])} | SEO: ${formatScoreWithDelta(mobile.scores.seo, prevM.seo)}`,
    `   CWV: LCP ${mobile.cwv.lcp} | CLS ${mobile.cwv.cls} | TBT ${mobile.cwv.tbt}`,
    `💻 Desktop → Perf: ${formatScoreWithDelta(desktop.scores.performance, prevD.performance)} | A11y: ${formatScoreWithDelta(desktop.scores.accessibility, prevD.accessibility)} | BP: ${formatScoreWithDelta(desktop.scores["best-practices"], prevD["best-practices"])} | SEO: ${formatScoreWithDelta(desktop.scores.seo, prevD.seo)}`,
    `   CWV: LCP ${desktop.cwv.lcp} | CLS ${desktop.cwv.cls} | TBT ${desktop.cwv.tbt}`,
  ];

  if (alerts.length > 0) {
    lines.push("", "Cần kiểm tra:", ...alerts.map((a) => `• ${a}`));

    let topBad = [];
    if (alertedDevices.has("mobile") && alertedDevices.has("desktop")) {
      topBad = [...mobile.badAudits.slice(0, 2), ...desktop.badAudits.slice(0, 2)];
    } else if (alertedDevices.has("desktop")) {
      topBad = desktop.badAudits.slice(0, 3);
    } else {
      topBad = mobile.badAudits.slice(0, 3);
    }

    if (topBad.length > 0) {
      lines.push("", "Top điểm trừ:", ...topBad);
    }
  }

  lines.push("", `Chi tiết: ${runUrl}`);
  const finalMsg = lines.join("\n").slice(0, 3900);
  fs.writeFileSync(".lh-telegram.txt", finalMsg);
}

console.log("Mobile:", mobile.scores);
console.log("Desktop:", desktop.scores);
console.log("Previous Baseline:", baseline || "none (first run)");
console.log("Alerts:", alerts);
console.log("should_notify:", shouldNotify);
