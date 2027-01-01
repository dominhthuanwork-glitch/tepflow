import fs from "node:fs";

const TARGETS = [
  {
    name: "TepFlow (Trang chủ)",
    url: "https://tepflow.pages.dev/",
    allowReportOnlyCsp: true,
    checkHtmlCors: true,
  },
  {
    name: "TepFlow (Privacy)",
    url: "https://tepflow.pages.dev/privacy.html",
    allowReportOnlyCsp: true,
    checkHtmlCors: true,
  },
  {
    name: "TepFlow (Terms)",
    url: "https://tepflow.pages.dev/terms.html",
    allowReportOnlyCsp: true,
    checkHtmlCors: true,
  },
  {
    name: "DOCSHARE (Trang chủ)",
    url: "https://docshare-5eh.pages.dev/",
    allowReportOnlyCsp: true,
    checkHtmlCors: true,
  },
  {
    name: "DOCSHARE (Privacy)",
    url: "https://docshare-5eh.pages.dev/privacy.html",
    allowReportOnlyCsp: true,
    checkHtmlCors: true,
  },
  {
    name: "DOCSHARE (Terms)",
    url: "https://docshare-5eh.pages.dev/terms.html",
    allowReportOnlyCsp: true,
    checkHtmlCors: true,
  },
];


async function fetchHeadersWithRetry(url, retries = 3) {
  let lastError;
  for (let i = 1; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "User-Agent": "TepFlow-Security-Headers-Audit/1.0" },
      });
      clearTimeout(timer);
      return { ok: res.ok, status: res.status, headers: res.headers };
    } catch (err) {
      lastError = err;
      if (i < retries) await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
  throw lastError;
}

function evaluateTarget(target, result) {
  const h = result.headers;
  const requiredIssues = [];
  const warnings = [];

  if (!result.ok) {
    requiredIssues.push(`HTTP ${result.status} (không thể kiểm tra đầy đủ)`);
    return { requiredIssues, warnings, score: 0 };
  }

  let score = 0;

  const hsts = h.get("strict-transport-security") || "";
  const maxAgeMatch = hsts.match(/max-age=(\d+)/i);
  if (!hsts) {
    requiredIssues.push("Thiếu Strict-Transport-Security (HSTS)");
  } else if (!maxAgeMatch || Number(maxAgeMatch[1]) < 31536000) {
    warnings.push(`HSTS max-age thấp (${hsts})`);
    score += 10;
  } else {
    score += 20;
  }

  const xcto = (h.get("x-content-type-options") || "").toLowerCase();
  if (xcto !== "nosniff") {
    requiredIssues.push("Thiếu X-Content-Type-Options: nosniff");
  } else {
    score += 20;
  }

  const rp = (h.get("referrer-policy") || "").toLowerCase();
  const safeReferrerPolicies = [
    "no-referrer",
    "same-origin",
    "strict-origin",
    "strict-origin-when-cross-origin",
    "no-referrer-when-downgrade",
  ];
  if (!rp) {
    requiredIssues.push("Thiếu Referrer-Policy");
  } else if (!safeReferrerPolicies.some((p) => rp.includes(p))) {
    warnings.push(`Referrer-Policy chưa tối ưu (${rp})`);
    score += 8;
  } else {
    score += 15;
  }

  const xfo = (h.get("x-frame-options") || "").toUpperCase();
  const csp = h.get("content-security-policy") || "";
  const cspRo = h.get("content-security-policy-report-only") || "";
  const hasFrameAncestors =
    /frame-ancestors\s+/i.test(csp) || /frame-ancestors\s+/i.test(cspRo);

  if (!xfo && !hasFrameAncestors) {
    requiredIssues.push("Thiếu chống clickjacking (X-Frame-Options / frame-ancestors)");
  } else {
    score += 15;
  }

    const activeCsp = csp || (target.allowReportOnlyCsp ? cspRo : "");

  if (csp) {
    score += 20;
  } else if (target.allowReportOnlyCsp && cspRo) {
    score += 12;
    warnings.push("Đang dùng CSP Report-Only (tốt để thử nghiệm trước khi bật chặn cứng)");
  } else {
    warnings.push("Chưa có Content-Security-Policy (nên bắt đầu bằng Report-Only)");
  }

  if (activeCsp) {
    if (/unsafe-eval/i.test(activeCsp)) {
      warnings.push("CSP có 'unsafe-eval' (nên rà lại nếu không bắt buộc)");
    }
    if (/default-src\s+\*(\s|;|$)/i.test(activeCsp)) {
      warnings.push("CSP dùng 'default-src *' quá lỏng (nên giới hạn về 'self')");
    }
    if (!/base-uri\s+/i.test(activeCsp)) {
      warnings.push("Gợi ý thêm base-uri 'self' vào CSP");
    }
    if (!/object-src\s+/i.test(activeCsp)) {
      warnings.push("Gợi ý thêm object-src 'none' vào CSP");
    }
  }


  if (h.get("permissions-policy")) {
    score += 10;
  } else {
    warnings.push("Chưa có Permissions-Policy");
  }

  if (h.get("x-powered-by")) {
    warnings.push(`Lộ header x-powered-by (${h.get("x-powered-by")})`);
  }
  if (
    target.checkHtmlCors &&
    (h.get("access-control-allow-origin") || "").trim() === "*"
  ) {
    warnings.push("Trang HTML mở Access-Control-Allow-Origin: *");
  }

  return { requiredIssues, warnings, score: Math.min(score, 100) };
}

async function main() {
  const runUrl = process.env.RUN_URL || "";
  const eventName = process.env.EVENT_NAME || "manual";
  const lines = [];
  let totalCritical = 0;
  let totalWarnings = 0;

  for (const target of TARGETS) {
    try {
      const res = await fetchHeadersWithRetry(target.url);
      const evalResult = evaluateTarget(target, res);
      totalCritical += evalResult.requiredIssues.length;
      totalWarnings += evalResult.warnings.length;

      const icon =
        evalResult.requiredIssues.length > 0
          ? "❌"
          : evalResult.warnings.length > 0
            ? "⚠️"
            : "✅";

      lines.push(`${icon} ${target.name}: ${evalResult.score}/100`);
      for (const issue of evalResult.requiredIssues) {
        lines.push(`  • [Bắt buộc] ${issue}`);
      }
      for (const warn of evalResult.warnings) {
        lines.push(`  • [Gợi ý] ${warn}`);
      }
    } catch (err) {
      totalCritical += 1;
      lines.push(`🚨 ${target.name}: Lỗi kết nối (${err?.message || err})`);
    }
  }

  const title =
    totalCritical > 0
      ? "🚨 SECURITY HEADERS CẦN XỬ LÝ"
      : totalWarnings > 0
        ? "⚠️ SECURITY HEADERS ỔN (CÓ GỢI Ý)"
        : "✅ SECURITY HEADERS ĐẠT CHUẨN";

  const message = [
    title,
    `Trigger: ${eventName}`,
    `Tổng: ${totalCritical} lỗi bắt buộc | ${totalWarnings} gợi ý`,
    "",
    ...lines,
    "",
    `Chi tiết: ${runUrl}`,
  ].join("\n");

  fs.writeFileSync(".headers-telegram.txt", message, "utf8");
  console.log(message);
  if (totalCritical > 0) process.exitCode = 1;

}


main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
