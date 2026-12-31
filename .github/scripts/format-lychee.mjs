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
let configErrors = 0;
const sections = [];

for (const src of SOURCES) {
  // 1. Kiểm tra file JSON có tồn tại không
  if (!fs.existsSync(src.file)) {
    configErrors += 1;
    sections.push(`🚨 ${src.label}: Thiếu file kết quả (${src.file})`);
    continue;
  }

  // 2. Kiểm tra file JSON có đọc/parse được không
  let data;
  try {
    const raw = fs.readFileSync(src.file, "utf8").trim();
    if (!raw) throw new Error("File rỗng");
    data = JSON.parse(raw);
  } catch (err) {
    configErrors += 1;
    sections.push(`🚨 ${src.label}: Lỗi đọc JSON (${src.file}) — ${err.message}`);
    continue;
  }

  const checkedCount = Number(data?.total || 0);
  totalChecked += checkedCount;

  // 3. Kiểm tra nguồn này có quét được link nào không
  if (checkedCount === 0) {
    configErrors += 1;
    sections.push(`🚨 ${src.label}: Quét được 0 link (nghi lỗi cấu hình hoặc lychee dừng ngầm)`);
    continue;
  }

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
    sections.push(`❌ ${src.label}: ${unique.length} lỗi / ${checkedCount} link\n${preview.join("\n")}`);
  } else {
    sections.push(`✅ ${src.label}: 0 lỗi (${checkedCount} link)`);
  }
}

// Kiểm tra tổng thể thêm 1 lớp bảo vệ
const hasConfigFailure = configErrors > 0 || totalChecked === 0;
const isManual = eventName === "workflow_dispatch";
const shouldNotify = hasConfigFailure || totalErrors > 0 || isManual;

const outputFile = process.env.GITHUB_OUTPUT;
if (outputFile) {
  fs.appendFileSync(outputFile, `should_notify=${shouldNotify}\n`);
  fs.appendFileSync(outputFile, `total_errors=${totalErrors}\n`);
  fs.appendFileSync(outputFile, `config_errors=${configErrors}\n`);
}

if (shouldNotify) {
  let header = "✅ DEAD-LINK HOẠT ĐỘNG TỐT";
  if (hasConfigFailure) {
    header = "🚨 DEAD-LINK LỖI CẤU HÌNH";
  } else if (totalErrors > 0) {
    header = `⚠️ DEAD-LINK CẢNH BÁO (${totalErrors} LỖI)`;
  }

  const lines = [
    header,
    `Tổng link đã quét: ${totalChecked}`,
    `Trigger: ${commitMsg}`,
    "",
    ...sections,
  ];

  if (hasConfigFailure) {
    lines.push("", "Kiểm tra lại file .github/lychee.toml và log các bước quét trên GitHub Actions.");
  }

  lines.push("", `Chi tiết: ${runUrl}`);
  fs.writeFileSync(".lychee-telegram.txt", lines.join("\n").slice(0, 3900));
}

console.log({ totalChecked, totalErrors, configErrors, hasConfigFailure, shouldNotify });
