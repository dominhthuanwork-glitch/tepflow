import fs from "node:fs";

const SOURCES = [
  { label: "TepFlow (Source HTML/MD)", file: ".lychee-source.json" },
  { label: "TepFlow (Live)", file: ".lychee-tepflow-live.json" },
  { label: "DOCSHARE (Live)", file: ".lychee-docshare-live.json" },
];

const eventName = process.env.EVENT_NAME || "workflow_dispatch";
const runUrl = process.env.RUN_URL || "";
const commitMsg = (process.env.COMMIT_MSG || "Scheduled / Manual Check")
  .trim()
  .split("\n")[0]
  .slice(0, 80);

let totalChecked = 0;
let totalErrors = 0;
const sections = [];

for (const src of SOURCES) {
  if (!fs.existsSync(src.file)) continue;

  let data;
  try {
    data = JSON.parse(fs.readFileSync(src.file, "utf8"));
  } catch {
    continue;
  }

  totalChecked += Number(data.total || 0);
  const errorMap = data.error_map || {};
  const entries = [];

  for (const [origin, list] of Object.entries(errorMap)) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      const url = item.url || "unknown";
      const statusText =
        item.status?.code != null
          ? `HTTP ${item.status.code}`
          : item.status?.text || "Error";
      entries.push({ origin, url, statusText });
    }
  }

  // Loại bỏ trùng lặp cùng url + status + origin
  const seen = new Set();
  const unique = entries.filter((e) => {
    const key = `${e.origin}|${e.url}|${e.statusText}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (unique.length > 0) {
    totalErrors += unique.length;
    const preview = unique.slice(0, 6).map((e) => {
      const shortOrigin = e.origin.replace(/^https?:\/\//, "").slice(0, 40);
      const shortUrl = e.url.length > 70 ? `${e.url.slice(0, 67)}...` : e.url;
      return `• [${e.statusText}] ${shortUrl}\n  ↳ từ: ${shortOrigin}`;
    });
    if (unique.length > 6) {
      preview.push(`• ...và ${unique.length - 6} link lỗi khác`);
    }
    sections.push(`❌ ${src.label}: ${unique.length} lỗi\n${preview.join("\n")}`);
  } else {
    sections.push(`✅ ${src.label}: 0 lỗi`);
  }
}

const isManual = eventName === "workflow_dispatch";
const shouldNotify = totalErrors > 0 || isManual;

const outputFile = process.env.GITHUB_OUTPUT;
if (outputFile) {
  fs.appendFileSync(outputFile, `should_notify=${shouldNotify}\n`);
  fs.appendFileSync(outputFile, `total_errors=${totalErrors}\n`);
}

if (shouldNotify) {
  const header =
    totalErrors > 0
      ? `⚠️ DEAD-LINK CẢNH BÁO (${totalErrors} LỖI)`
      : `✅ DEAD-LINK HOẠT ĐỘNG TỐT`;

  const lines = [
    header,
    `Tổng link đã quét: ${totalChecked}`,
    `Trigger: ${commitMsg}`,
    "",
    ...sections,
    "",
    `Chi tiết: ${runUrl}`,
  ];

  fs.writeFileSync(".lychee-telegram.txt", lines.join("\n").slice(0, 3900));
}

console.log({ totalChecked, totalErrors, shouldNotify });
