const _loadedScripts = new Map();

function loadExternalScript(src) {
  if (_loadedScripts.has(src)) return _loadedScripts.get(src);
  const promise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.crossOrigin = "anonymous";
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Không tải được: ${src}`));
    document.head.appendChild(s);
  });
  _loadedScripts.set(src, promise);
  return promise;
}

const PDF_LIB_URL = "https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js";
const JSZIP_URL = "https://unpkg.com/jszip@3.10.1/dist/jszip.min.js";


const ICONS = {
  image: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
  merge: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/></svg>',
  split: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></svg>',
  compress: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8"/><path d="M9 19.8V15m0 0H4.2M9 15l-6 6"/><path d="M15 4.2V9m0 0h4.8M15 9l6-6"/><path d="M9 4.2V9m0 0H4.2M9 9 3 3"/></svg>',
  rotate: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
  convert: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
  zip: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h2"/><circle cx="10" cy="20" r="2"/><path d="M10 7V6"/><path d="M10 12v-1"/><path d="M10 18v-2"/></svg>',
  doc: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
  globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  lock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  upload: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
  download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
  arrowLeft: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
  arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  arrowUp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>',
  arrowDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
};

const I18N = {
  vi: {
    navTools: 'Công cụ', navGuide: 'Hướng dẫn', navSecurity: 'Bảo mật', navContact: 'Liên hệ',
    heroBadge: 'Công cụ xử lý tệp trực tuyến • Miễn phí sử dụng',
    heroHeadline: 'Xử lý tệp dễ dàng, công việc liền mạch.',
    heroDesc: 'Khám phá bộ công cụ trực tuyến giúp bạn xử lý PDF, hình ảnh và tài liệu nhanh chóng, đơn giản ngay trên trình duyệt.',
    searchLabel: 'Tìm công cụ', searchPlaceholder: 'Tìm công cụ, ví dụ: Ghép PDF, Nén ảnh...',
    allToolsTitle: 'Khám phá công cụ' , catAll: 'Tất cả', catImage: 'Ảnh', catDoc: 'Tài liệu',
    statusReady: 'Sẵn sàng', statusSoon: 'Đang phát triển',
    ctaOpen: 'Mở công cụ', ctaUnavailable: 'Chưa khả dụng',
    noToolFound: 'Không tìm thấy công cụ phù hợp.',
    step1Title: 'Chọn công cụ & tải tệp', step1Desc: 'Chọn công cụ khả dụng rồi kéo thả hoặc bấm chọn tệp từ thiết bị.',
    step2Title: 'Tùy chỉnh nhanh', step2Desc: 'Sắp xếp thứ tự tệp/ảnh, nhập số trang cần tách hoặc mức độ nén phù hợp.',
    step3Title: 'Xử lý & tải xuống', step3Desc: 'Kết quả được tạo ngay trên trình duyệt, có thể hủy tác vụ bất cứ lúc nào.',
    sec1Title: 'Tệp xử lý trên thiết bị', sec1Desc: 'Với 4 công cụ hiện tại, ảnh và PDF của bạn không bị gửi lên máy chủ lưu trữ. Mọi thao tác diễn ra bằng JavaScript và Canvas ngay trong trình duyệt.',
    sec2Title: 'Ghi chú tài nguyên bên ngoài', sec2Desc: 'Ở bản thử nghiệm này, trình duyệt vẫn tải font Inter từ Google Fonts và thư viện pdf-lib từ CDN khi mở trang.',
    sec3Title: 'Giới hạn bảo vệ bộ nhớ', sec3Desc: 'Ảnh: tối đa 30 ảnh, 20 MB/ảnh, tổng 80 MB. PDF: tối đa 20 tệp, 25 MB/tệp, tổng 100 MB.',
    backHome: 'Quay lại danh sách công cụ',
    dropTitle: 'Bấm vào đây hoặc kéo thả tệp',
    btnProcess: 'Xử lý ngay', btnCancel: 'Hủy xử lý', btnClear: 'Xóa tất cả tệp', btnDownload: 'Tải xuống ngay',
    faqTitle: 'Hướng dẫn & câu hỏi thường gặp',
    faq1Q: 'Cách nhập khoảng trang khi Tách PDF?', faq1A: 'Nhập các số trang cách nhau bằng dấu phẩy hoặc dùng dấu gạch ngang cho khoảng liên tiếp. Ví dụ: 1-3, 5, 8-10 sẽ tạo tệp PDF mới gồm các trang 1, 2, 3, 5, 8, 9, 10.',
    faq2Q: 'Ghép PDF có giữ nguyên chất lượng gốc không?', faq2A: 'Có. Trang PDF được sao chép trực tiếp sang tệp mới bằng pdf-lib nên chữ, hình ảnh và độ phân giải gốc được giữ nguyên.',
    faq3Q: 'Ảnh PNG nền trong suốt có bị chuyển thành nền đen không?', faq3A: 'Không. Khi xuất sang JPEG (hoặc PDF), hệ thống tự động tô nền trắng trước khi nén. Với công cụ Nén ảnh, bạn có thể chọn giữ định dạng PNG hoặc WebP.',
    ftProduct: 'Sản phẩm', ftLegal: 'Pháp lý', ftSupport: 'Hỗ trợ',
    ftPrivacy: 'Chính sách quyền riêng tư', ftTerms: 'Điều khoản sử dụng', ftBetaNote: 'Phiên bản thử nghiệm (Beta)',
    privacyText: 'Trong bản thử nghiệm hiện tại, 4 công cụ khả dụng xử lý tệp trực tiếp ngay trên trình duyệt của bạn và không tải tệp người dùng lên máy chủ lưu trữ. Trang web có tải font Inter từ Google Fonts và thư viện pdf-lib từ CDN bên thứ ba.',
    termsText: 'TepFlow được cung cấp ở trạng thái thử nghiệm (Beta). Vui lòng luôn giữ bản sao lưu của tệp quan trọng trước khi xử lý. Không sử dụng dịch vụ cho nội dung vi phạm pháp luật.'
  },
  en: {
    navTools: 'Tools', navGuide: 'How It Works', navSecurity: 'Security', navContact: 'Contact',
    heroBadge: 'Online File Tools • Free Beta Access',
    heroHeadline: 'Powerful tools for your everyday files.',
    heroDesc: 'Online tools to process PDFs, images and documents quickly and simply right in your browser.',
    searchLabel: 'Search tools', searchPlaceholder: 'Search tools...',
    allToolsTitle: 'All Tools', catAll: 'All', catImage: 'Images', catDoc: 'Documents',
    statusReady: 'Available', statusSoon: 'In Development',
    ctaOpen: 'Open tool', ctaUnavailable: 'Unavailable',
    noToolFound: 'No matching tools found.',
    step1Title: 'Pick a tool & add files', step1Desc: 'Select an available tool, then drag and drop or browse files from your device.',
    step2Title: 'Quick settings', step2Desc: 'Reorder files or images, specify page ranges to split, or adjust compression quality.',
    step3Title: 'Process & download', step3Desc: 'Results are generated locally in your browser, and you can cancel anytime.',
    sec1Title: 'Processed on your device', sec1Desc: 'For the 4 current tools, your images and PDFs are not uploaded to any storage server. Processing runs via JavaScript and Canvas in your browser.',
    sec2Title: 'External assets note', sec2Desc: 'In this beta version, your browser loads the Inter font from Google Fonts and the pdf-lib library from a third-party CDN.',
    sec3Title: 'Memory safety limits', sec3Desc: 'Images: up to 30 files, 20 MB each, 80 MB total. PDFs: up to 20 files, 25 MB each, 100 MB total.',
    backHome: 'Back to all tools',
    dropTitle: 'Click here or drag and drop files',
    btnProcess: 'Process now', btnCancel: 'Cancel', btnClear: 'Clear all files', btnDownload: 'Download now',
    faqTitle: 'Guide & Frequently Asked Questions',
    faq1Q: 'How do I enter page ranges when splitting a PDF?', faq1A: 'Separate pages with commas or use a hyphen for ranges. For example: 1-3, 5, 8-10 extracts pages 1, 2, 3, 5, 8, 9, and 10.',
    faq2Q: 'Does merging PDFs preserve original quality?', faq2A: 'Yes. Pages are copied directly into the new PDF via pdf-lib so text, images, and resolution remain intact.',
    faq3Q: 'Do transparent PNGs turn black?', faq3A: 'No. When exporting to JPEG or PDF, a white background is applied automatically. In Image Compressor, you can also keep PNG or WebP.',
    ftProduct: 'Product', ftLegal: 'Legal', ftSupport: 'Support',
    ftPrivacy: 'Privacy Policy', ftTerms: 'Terms of Use', ftBetaNote: 'Beta Release',
    privacyText: 'In this beta release, the 4 available tools process files directly inside your browser without uploading them to a storage server. The site loads Inter from Google Fonts and pdf-lib from a third-party CDN.',
    termsText: 'TepFlow is provided as a beta service. Please keep backups of important files before processing and do not use the service for unlawful content.'
  }
};

const LIMITS = {
  maxFilesImg: 30, maxImgSize: 20 * 1024 * 1024, maxImgTotal: 80 * 1024 * 1024, maxPixels: 40_000_000,
  maxFilesPdf: 20, maxPdfSize: 25 * 1024 * 1024, maxPdfTotal: 100 * 1024 * 1024
};
const IMG_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const PDF_MIME = ['application/pdf'];

const TOOLS = [
  { id: 'img-to-pdf', icon: 'image', cat: 'pdf', kind: 'image', status: 'live', accept: 'image/jpeg,image/png,image/webp', multiple: true,
    name: { vi: 'Ảnh sang PDF', en: 'Image to PDF' }, desc: { vi: 'Gom nhiều ảnh JPG, PNG, WebP thành 1 tệp PDF gọn gàng để nộp bài hoặc in ấn.', en: 'Combine JPG, PNG, and WebP images into a single clean PDF file.' },
    hint: { vi: 'Hỗ trợ: JPG, PNG, WebP • Tối đa 30 ảnh, 20 MB/ảnh, tổng 80 MB', en: 'Supports: JPG, PNG, WebP • Max 30 images, 20 MB each, 80 MB total' } },
  { id: 'merge-pdf', icon: 'merge', cat: 'pdf', kind: 'pdf', status: 'live', accept: 'application/pdf,.pdf', multiple: true,
    name: { vi: 'Ghép PDF', en: 'Merge PDF' }, desc: { vi: 'Nối nhiều tệp PDF đề thi, tài liệu thành 1 tệp duy nhất theo thứ tự tùy chọn.', en: 'Combine multiple PDF documents into one file in your preferred order.' },
    hint: { vi: 'Hỗ trợ: PDF • Tối đa 20 tệp, 25 MB/tệp, tổng 100 MB', en: 'Supports: PDF • Max 20 files, 25 MB each, 100 MB total' } },
  { id: 'split-pdf', icon: 'split', cat: 'pdf', kind: 'pdf', status: 'live', accept: 'application/pdf,.pdf', multiple: false,
    name: { vi: 'Tách PDF', en: 'Split PDF' }, desc: { vi: 'Cắt và lấy đúng những trang PDF cần in hoặc chia sẻ (VD: 1-3, 5).', en: 'Extract specific pages from a PDF file (e.g. 1-3, 5).' },
    hint: { vi: 'Hỗ trợ: PDF • Chọn 1 tệp, tối đa 25 MB', en: 'Supports: PDF • Select 1 file, max 25 MB' } },
  { id: 'compress-img', icon: 'compress', cat: 'image', kind: 'image', status: 'live', accept: 'image/jpeg,image/png,image/webp', multiple: false,
    name: { vi: 'Nén ảnh', en: 'Compress Image' }, desc: { vi: 'Giảm dung lượng ảnh và tùy chọn định dạng JPG / WebP / PNG trước khi gửi.', en: 'Reduce image file size and choose JPG, WebP, or PNG output.' },
    hint: { vi: 'Hỗ trợ: JPG, PNG, WebP • Tối đa 20 MB (chọn 1 ảnh mỗi lần)', en: 'Supports: JPG, PNG, WebP • Max 20 MB (1 image at a time)' } },
    { id: 'organize-pdf', icon: 'rotate', cat: 'pdf', kind: 'pdf', status: 'live', accept: 'application/pdf', maxFiles: 1, maxSizeMB: 25,
    name: { vi: 'Xoay & Sắp xếp PDF', en: 'Rotate & Organize PDF' },
    desc: { vi: 'Xoay trang, xóa trang thừa hoặc sắp xếp lại thứ tự trang PDF ngay trên trình duyệt.', en: 'Rotate, delete, or reorder PDF pages right in your browser.' },
    hint: { vi: 'Hỗ trợ: PDF • Chọn 1 tệp, tối đa 25 MB', en: 'Supports: PDF • Select 1 file, max 25 MB' } },

    { id: 'convert-img', icon: 'convert', cat: 'image', kind: 'image', status: 'live', accept: 'image/jpeg,image/png,image/webp', maxFiles: 1, maxSizeMB: 20,
    name: { vi: 'Đổi đuôi ảnh', en: 'Convert Image' },
    desc: { vi: 'Chuyển đổi nhanh giữa PNG, JPG và WebP ngay trên trình duyệt.', en: 'Convert quickly between PNG, JPG, and WebP right in your browser.' },
    hint: { vi: 'Hỗ trợ: JPG, PNG, WebP • Tối đa 20 MB (chọn 1 ảnh mỗi lần)', en: 'Supports: JPG, PNG, WebP • Max 20 MB (select 1 image at a time)' } },

    { id: 'zip-tool', icon: 'zip', cat: 'zip', kind: 'zip', status: 'live', accept: '*/*', multiple: true,
    name: { vi: 'Nén / Giải nén ZIP', en: 'ZIP Compress / Extract' },
    desc: { vi: 'Nén nhiều tệp thành 1 file ZIP hoặc giải nén ZIP ngay trên trình duyệt.', en: 'Compress multiple files into a ZIP or extract ZIP archives in your browser.' },
    hint: { vi: 'Hỗ trợ mọi loại tệp khi nén • Chọn 1 tệp .zip khi giải nén', en: 'Supports any files to compress • Select 1 .zip file to extract' } },

  { id: 'read-docx', icon: 'doc', cat: 'doc', kind: 'doc', status: 'soon',
    name: { vi: 'Đọc DOCX', en: 'DOCX Viewer' }, desc: { vi: 'Xem nhanh nội dung tệp Word ngay trên trình duyệt.', en: 'Preview Word documents directly in your browser.' } }
];

function safeGetStorage(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } }
function safeSetStorage(key, val) { try { localStorage.setItem(key, val); } catch { /* ignore */ } }

let currentLang = safeGetStorage('tf_lang', 'vi') === 'en' ? 'en' : 'vi';
let currentCat = 'all';
let currentTool = null;
let selectedItems = [];
let itemSeq = 0;
let isProcessing = false;
let cancelRequested = false;

const previewUrls = new Map();
let resultUrl = null;

function getPreviewUrl(item) {
  if (!previewUrls.has(item.id)) previewUrls.set(item.id, URL.createObjectURL(item.file));
  return previewUrls.get(item.id);
}
function revokePreviewUrl(id) { if (previewUrls.has(id)) { URL.revokeObjectURL(previewUrls.get(id)); previewUrls.delete(id); } }
function revokeAllPreviews() { for (const url of previewUrls.values()) URL.revokeObjectURL(url); previewUrls.clear(); }
function revokeResultUrl() { if (resultUrl) { URL.revokeObjectURL(resultUrl); resultUrl = null; } }

function initStaticIcons() {
  document.getElementById('searchIcon').innerHTML = ICONS.search;
  document.getElementById('menuToggle').innerHTML = ICONS.menu;
  document.getElementById('noticeClose').innerHTML = ICONS.close;
  document.getElementById('modalClose').innerHTML = ICONS.close;
  document.getElementById('secIcon1').innerHTML = ICONS.shield;
  document.getElementById('secIcon2').innerHTML = ICONS.globe;
  document.getElementById('secIcon3').innerHTML = ICONS.lock;
  document.getElementById('dropzoneIcon').innerHTML = ICONS.upload;
}

function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'vi';
  safeSetStorage('tf_lang', currentLang);
  document.documentElement.lang = currentLang;
  const t = I18N[currentLang];

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) el.textContent = t[key];
  });
  document.getElementById('heroBadge').innerHTML = `${ICONS.lock}<span>${t.heroBadge}</span>`;
  document.getElementById('searchInput').placeholder = t.searchPlaceholder;
  document.getElementById('backHomeBtn').innerHTML = `${ICONS.arrowLeft}<span>${t.backHome}</span>`;
  document.getElementById('downloadLink').innerHTML = `${ICONS.download}<span>${t.btnDownload}</span>`;

  renderGrid();
  if (currentTool) {
    document.getElementById('wsTitle').textContent = currentTool.name[currentLang];
    document.getElementById('wsSub').textContent = currentTool.desc[currentLang];
    document.getElementById('acceptHint').textContent = currentTool.hint[currentLang];
  }
}

document.querySelectorAll('.lang-btn').forEach(btn => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

const noticeBox = document.getElementById('noticeBox');
const noticeText = document.getElementById('noticeText');
let noticeTimer = null;
function showNotice(msg, type = 'info') {
  noticeBox.className = `notice notice-${type}`;
  noticeText.textContent = msg;
  noticeBox.classList.remove('hidden');
    noticeBox.scrollIntoView({ behavior: 'smooth', block: 'center' });

  clearTimeout(noticeTimer);
  if (type !== 'error') noticeTimer = setTimeout(() => noticeBox.classList.add('hidden'), 6000);
}
document.getElementById('noticeClose').addEventListener('click', () => noticeBox.classList.add('hidden'));

const themeToggle = document.getElementById('themeToggle');
const savedTheme = safeGetStorage('tf_theme', 'light');
document.documentElement.setAttribute('data-theme', savedTheme);
function syncThemeIcon() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  themeToggle.innerHTML = isDark ? ICONS.sun : ICONS.moon;
}
syncThemeIcon();
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  safeSetStorage('tf_theme', next);
  syncThemeIcon();
});

const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
menuToggle.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('hidden') === false;
  menuToggle.setAttribute('aria-expanded', String(open));
});
function closeMobileNav() { mobileNav.classList.add('hidden'); menuToggle.setAttribute('aria-expanded', 'false'); }

const infoModal = document.getElementById('infoModal');
document.querySelectorAll('[data-modal]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const kind = link.dataset.modal;
    const t = I18N[currentLang];
    document.getElementById('modalTitle').textContent = kind === 'privacy' ? t.ftPrivacy : t.ftTerms;
    document.getElementById('modalBody').textContent = kind === 'privacy' ? t.privacyText : t.termsText;
    infoModal.classList.remove('hidden');
  });
});
function closeModal() { infoModal.classList.add('hidden'); }
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalBackdrop').addEventListener('click', closeModal);

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}
function sanitizeBaseName(name) {
  const withoutExt = name.replace(/\.[^.]+$/, '');
  const ascii = withoutExt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  return ascii.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'file';
}
function isPdfFile(file) { return PDF_MIME.includes(file.type) || file.name.toLowerCase().endsWith('.pdf'); }

function parsePageRanges(input, totalPages) {
  const cleaned = input.trim();
  if (!cleaned) throw new Error(currentLang === 'vi' ? 'Vui lòng nhập số trang cần tách (VD: 1-3, 5).' : 'Please enter page numbers to split (e.g. 1-3, 5).');
  const result = new Set();
  for (const rawPart of cleaned.split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p < 1 || p > totalPages) throw new Error(currentLang === 'vi' ? `Trang ${p} không hợp lệ (tệp có ${totalPages} trang).` : `Page ${p} is out of range (file has ${totalPages} pages).`);
      result.add(p - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(part)) {
      const [s, e] = part.split('-').map(x => Number(x.trim()));
      if (s < 1 || e < 1 || s > totalPages || e > totalPages || s > e) {
        throw new Error(currentLang === 'vi' ? `Khoảng trang "${part}" không hợp lệ.` : `Range "${part}" is invalid.`);
      }
      for (let p = s; p <= e; p++) result.add(p - 1);
    } else {
      throw new Error(currentLang === 'vi' ? `Cú pháp "${part}" không hợp lệ. Ví dụ: 1-3, 5` : `Invalid syntax "${part}". Example: 1-3, 5`);
    }
  }
  if (!result.size) throw new Error(currentLang === 'vi' ? 'Không có trang nào được chọn.' : 'No pages selected.');
  return Array.from(result).sort((a, b) => a - b);
}

function validateIncomingFiles(files, tool, existingItems) {
  const valid = [];
  const errors = [];
  let totalSize = existingItems.reduce((sum, it) => sum + it.file.size, 0);
  const isPdf = tool.kind === 'pdf';
    const isZip = tool.kind === 'zip';

  const maxCount = tool.multiple ? (isPdf ? LIMITS.maxFilesPdf : LIMITS.maxFilesImg) : 1;
  const maxSize = isPdf ? LIMITS.maxPdfSize : LIMITS.maxImgSize;
  const maxTotal = isPdf ? LIMITS.maxPdfTotal : LIMITS.maxImgTotal;

  for (const file of files) {
    if (isPdf && !isPdfFile(file)) { errors.push(`"${file.name}": PDF only.`); continue; }
        if (!isPdf && !isZip && !IMG_MIME.includes(file.type)) { errors.push(`"${file.name}": JPG, PNG, WebP only.`); continue; }

    if (file.size === 0) { errors.push(`"${file.name}": empty file.`); continue; }
    if (file.size > maxSize) { errors.push(`"${file.name}": exceeds ${formatSize(maxSize)}.`); continue; }
    if (tool.multiple && (existingItems.length + valid.length) >= maxCount) { errors.push(`Max ${maxCount} files.`); break; }
    if (tool.multiple && (totalSize + file.size) > maxTotal) { errors.push(`Total size exceeds ${formatSize(maxTotal)}.`); break; }
    totalSize += file.size;
    valid.push(file);
  }
  return { valid, errors };
}

function renderGrid() {
  const t = I18N[currentLang];
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const grid = document.getElementById('toolGrid');
  grid.innerHTML = '';
  const filtered = TOOLS.filter(tool => {
    const matchCat = currentCat === 'all' || tool.cat === currentCat;
    const matchText = tool.name.vi.toLowerCase().includes(q) || tool.name.en.toLowerCase().includes(q) || tool.desc[currentLang].toLowerCase().includes(q);
    return matchCat && matchText;
  });

  if (!filtered.length) {
    const empty = document.createElement('p');
    empty.style.color = 'var(--muted)';
    empty.textContent = t.noToolFound;
    grid.appendChild(empty);
    return;
  }

  for (const tool of filtered) {
    const isLive = tool.status === 'live';
    const card = document.createElement(isLive ? 'button' : 'div');
    if (isLive) {
      card.type = 'button';
      card.addEventListener('click', () => openTool(tool.id));
    } else {
      card.setAttribute('aria-disabled', 'true');
    }
    card.className = `tool-card ${isLive ? 'is-live' : 'is-soon'}`;

    const top = document.createElement('div');
    top.className = 'tool-top';
    const icon = document.createElement('div');
    icon.className = 'tool-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS[tool.icon] || ICONS.doc;
    const tag = document.createElement('span');
    tag.className = `tag ${isLive ? 'tag-live' : 'tag-soon'}`;
    tag.textContent = isLive ? t.statusReady : t.statusSoon;
    top.append(icon, tag);

    const h3 = document.createElement('h3');
    h3.textContent = tool.name[currentLang];
    const p = document.createElement('p');
    p.textContent = tool.desc[currentLang];
    const cta = document.createElement('div');
    cta.className = 'tool-cta';
    cta.innerHTML = isLive ? `<span>${t.ctaOpen}</span>${ICONS.arrowRight}` : `<span>${t.ctaUnavailable}</span>`;

    card.append(top, h3, p, cta);
    grid.appendChild(card);
  }
}

document.getElementById('searchInput').addEventListener('input', renderGrid);
document.querySelectorAll('#categoryTabs .tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#categoryTabs .tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    currentCat = btn.dataset.cat;
    renderGrid();
  });
});

function goHome() {
  if (isProcessing) { showNotice(currentLang === 'vi' ? 'Vui lòng chờ hoàn tất hoặc bấm "Hủy xử lý" trước khi rời trang.' : 'Please wait or cancel processing first.', 'warn'); return; }
  revokeAllPreviews();
  revokeResultUrl();
  selectedItems = [];
  currentTool = null;
  closeMobileNav();
  document.getElementById('toolView').classList.add('hidden');
  document.getElementById('homeView').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('logoBtn').addEventListener('click', goHome);
document.getElementById('backHomeBtn').addEventListener('click', goHome);
document.querySelectorAll('[data-nav="home"]').forEach(a => {
  a.addEventListener('click', () => {
    if (!document.getElementById('toolView').classList.contains('hidden')) goHome();
    closeMobileNav();
  });
});

function openTool(id) {
  const tool = TOOLS.find(x => x.id === id);
  if (!tool || tool.status !== 'live') return;
  revokeAllPreviews();
  revokeResultUrl();
  currentTool = tool;
  selectedItems = [];
  noticeBox.classList.add('hidden');
  document.getElementById('homeView').classList.add('hidden');
  document.getElementById('toolView').classList.remove('hidden');
  document.getElementById('wsIcon').innerHTML = ICONS[tool.icon] || ICONS.doc;
  document.getElementById('wsTitle').textContent = tool.name[currentLang];
  document.getElementById('wsSub').textContent = tool.desc[currentLang];
  document.getElementById('acceptHint').textContent = tool.hint[currentLang];

  const fileInput = document.getElementById('fileInput');
  fileInput.accept = tool.accept;
  fileInput.multiple = tool.multiple;
  fileInput.value = '';
  renderOptions();
  renderFiles();
  hideResult();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderOptions() {
  const box = document.getElementById('optionsBox');
  box.innerHTML = '';
  if (currentTool.id === 'img-to-pdf') {
    box.innerHTML = `
      <div class="field"><label for="pageSize">Khổ trang / Page size</label><select id="pageSize"><option value="a4">A4</option><option value="fit">Fit to image</option></select></div>
      <div class="field"><label for="pageMargin">Căn lề / Margin</label><select id="pageMargin"><option value="20">20 pt</option><option value="0">0 pt</option><option value="40">40 pt</option></select></div>
      <div class="field"><label for="pdfQuality">Chất lượng / Quality</label><select id="pdfQuality"><option value="1240">~150 DPI</option><option value="1800" selected>~200 DPI</option><option value="2400">~300 DPI</option></select></div>
    `;
  } else if (currentTool.id === 'merge-pdf') {
    box.innerHTML = `<div class="field"><label for="mergedName">Tên tệp / Output filename</label><input type="text" id="mergedName" value="tepflow-merged" /></div>`;
  } else if (currentTool.id === 'split-pdf') {
    box.innerHTML = `
      <div class="field"><label for="pageRangeInput">Trang cần tách / Pages <span id="splitPageTotal" style="color: var(--primary);"></span></label><input type="text" id="pageRangeInput" placeholder="1-3, 5" /></div>
      <div class="field"><label for="splitOutName">Tên tệp / Output filename</label><input type="text" id="splitOutName" value="tepflow-split" /></div>
    `;
  } else if (currentTool.id === 'compress-img') {
    box.innerHTML = `
      <div class="field"><label for="outputFormat">Định dạng / Format</label><select id="outputFormat"><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div>
      <div class="field"><label for="qualityRange">Chất lượng / Quality: <span id="qualityVal">75%</span></label><input type="range" id="qualityRange" min="20" max="95" value="75" /></div>
      <div class="field"><label for="maxWidth">Max width (px)</label><input type="number" id="maxWidth" value="1600" min="300" max="4000" step="100" /></div>
    `;
    const qRange = document.getElementById('qualityRange');
    const qVal = document.getElementById('qualityVal');
    qRange.addEventListener('input', () => { qVal.textContent = qRange.value + '%'; });
    } else if (currentTool.id === 'convert-img') {
    box.innerHTML = `
      <div class="field"><label for="convertFormat">Định dạng đích / Target format</label><select id="convertFormat"><option value="image/png">PNG (.png)</option><option value="image/jpeg">JPG (.jpg)</option><option value="image/webp">WebP (.webp)</option></select></div>
      <div class="field" id="convertQualityField"><label for="convertQuality">Chất lượng / Quality: <span id="convertQualityVal">92%</span></label><input type="range" id="convertQuality" min="50" max="100" value="92" /></div>
    `;
    const fmtSel = document.getElementById('convertFormat');
    const qField = document.getElementById('convertQualityField');
    const qRange = document.getElementById('convertQuality');
    const qVal = document.getElementById('convertQualityVal');
    const syncUI = () => { qField.style.display = fmtSel.value === 'image/png' ? 'none' : ''; };
    fmtSel.addEventListener('change', syncUI);
    qRange.addEventListener('input', () => { qVal.textContent = qRange.value + '%'; });
    syncUI();
    } else if (currentTool.id === 'organize-pdf') {
    box.innerHTML = `
      <div class="field"><label for="orgPageOrder">Thứ tự trang (vd: 3,1,2) / Page order</label><input type="text" id="orgPageOrder" placeholder="Để trống = giữ nguyên thứ tự" /></div>
      <div class="field"><label for="orgRotate">Góc xoay / Rotate</label><select id="orgRotate"><option value="0">0° (Không xoay)</option><option value="90">90° (Xoay phải)</option><option value="180">180° (Lật ngược)</option><option value="270">270° (Xoay trái)</option></select></div>
      <div class="field"><label for="orgOutName">Tên tệp / Output filename</label><input type="text" id="orgOutName" placeholder="tepflow-organized" /></div>
    `;
    } else if (currentTool.id === 'zip-tool') {
    box.innerHTML = `
      <div class="field">
        <label for="zipMode">Chế độ / Mode</label>
        <select id="zipMode">
          <option value="compress">Nén nhiều tệp thành ZIP / Compress to ZIP</option>
          <option value="extract">Giải nén tệp .zip / Extract ZIP</option>
        </select>
      </div>
      <div class="field" id="zipOutNameField">
        <label for="zipOutName">Tên tệp / Output filename</label>
        <input type="text" id="zipOutName" value="tepflow-archive.zip" placeholder="tepflow-archive.zip" />
      </div>
      <div class="field" id="zipHintField" style="display:none;">
        <p style="margin:0; font-size:0.9rem; color:#64748B;">Chọn 1 tệp <strong>.zip</strong> rồi bấm xử lý để giải nén và tải từng tệp bên trong.</p>
      </div>
    `;
    const modeSel = document.getElementById('zipMode');
    const outField = document.getElementById('zipOutNameField');
    const hintField = document.getElementById('zipHintField');
    const syncZipUI = () => {
      const isExtract = modeSel.value === 'extract';
      outField.style.display = isExtract ? 'none' : '';
      hintField.style.display = isExtract ? '' : 'none';
    };
    modeSel.addEventListener('change', syncZipUI);
    syncZipUI();
  }

}

async function inspectPdfPageCount(item) {
  try {
        if (!window.PDFLib) await loadExternalScript(PDF_LIB_URL);
    const doc = await window.PDFLib.PDFDocument.load(await item.file.arrayBuffer(), { ignoreEncryption: false });
    item.pageCount = doc.getPageCount();
    if (currentTool && currentTool.id === 'split-pdf') {
      const totalEl = document.getElementById('splitPageTotal');
      if (totalEl) totalEl.textContent = `(${item.pageCount} pages)`;
    }
    renderFiles();
  } catch {
    item.pageCount = null;
    showNotice(`Cannot read "${item.file.name}".`, 'warn');
  }
}

function addFiles(fileList) {
  if (isProcessing || !currentTool) return;
  const incoming = Array.from(fileList || []);
  if (!incoming.length) return;
  const baseItems = currentTool.multiple ? selectedItems : [];
  const { valid, errors } = validateIncomingFiles(incoming, currentTool, baseItems);
  if (errors.length) showNotice(errors[0], 'error');
  if (!valid.length) return;

  const added = [];
  if (!currentTool.multiple) {
    revokeAllPreviews();
    const item = { id: ++itemSeq, file: valid[0] };
    selectedItems = [item];
    added.push(item);
  } else {
    for (const f of valid) { const item = { id: ++itemSeq, file: f }; selectedItems.push(item); added.push(item); }
  }
  document.getElementById('fileInput').value = '';
  hideResult();
  renderFiles();
  if (currentTool.kind === 'pdf') added.forEach(item => inspectPdfPageCount(item));
}

function renderFiles() {
  const list = document.getElementById('fileList');
  const opts = document.getElementById('optionsBox');
  const acts = document.getElementById('wsActions');
  list.innerHTML = '';
  if (!selectedItems.length) { opts.classList.add('hidden'); acts.classList.add('hidden'); return; }
  opts.classList.remove('hidden');
  acts.classList.remove('hidden');

  selectedItems.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'file-item';
    const meta = document.createElement('div');
    meta.className = 'file-meta';

    if (currentTool.kind === 'image') {
      const thumb = document.createElement('img');
      thumb.className = 'file-thumb';
      thumb.alt = '';
      thumb.src = getPreviewUrl(item);
      meta.appendChild(thumb);
    } else {
      const badge = document.createElement('div');
      badge.className = 'file-thumb-pdf';
      badge.textContent = 'PDF';
      meta.appendChild(badge);
    }

    const textWrap = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'file-name';
    nameEl.textContent = item.file.name;
    const sizeEl = document.createElement('div');
    sizeEl.className = 'file-size';
    sizeEl.textContent = formatSize(item.file.size) + (typeof item.pageCount === 'number' ? ` • ${item.pageCount}p` : '');
    textWrap.append(nameEl, sizeEl);
    meta.appendChild(textWrap);

    const actions = document.createElement('div');
    actions.className = 'file-actions';
    if (currentTool.multiple) {
      const upBtn = document.createElement('button');
      upBtn.type = 'button'; upBtn.className = 'btn btn-outline btn-sm'; upBtn.innerHTML = ICONS.arrowUp;
      upBtn.setAttribute('aria-label', 'Move up'); upBtn.disabled = isProcessing || i === 0;
      upBtn.addEventListener('click', () => moveFile(i, -1));

      const downBtn = document.createElement('button');
      downBtn.type = 'button'; downBtn.className = 'btn btn-outline btn-sm'; downBtn.innerHTML = ICONS.arrowDown;
      downBtn.setAttribute('aria-label', 'Move down'); downBtn.disabled = isProcessing || i === selectedItems.length - 1;
      downBtn.addEventListener('click', () => moveFile(i, 1));
      actions.append(upBtn, downBtn);
    }

    const rmBtn = document.createElement('button');
    rmBtn.type = 'button'; rmBtn.className = 'btn btn-outline btn-sm'; rmBtn.style.color = 'var(--danger)'; rmBtn.innerHTML = ICONS.close;
    rmBtn.setAttribute('aria-label', 'Remove file'); rmBtn.disabled = isProcessing;
    rmBtn.addEventListener('click', () => removeFile(i));
    actions.appendChild(rmBtn);

    row.append(meta, actions);
    list.appendChild(row);
  });
}

function moveFile(index, dir) {
  if (isProcessing) return;
  const target = index + dir;
  if (target < 0 || target >= selectedItems.length) return;
  [selectedItems[index], selectedItems[target]] = [selectedItems[target], selectedItems[index]];
  renderFiles();
}
function removeFile(index) {
  if (isProcessing) return;
  const [removed] = selectedItems.splice(index, 1);
  if (removed) revokePreviewUrl(removed.id);
  document.getElementById('fileInput').value = '';
  hideResult();
  renderFiles();
}
function hideResult() {
  revokeResultUrl();
  document.getElementById('resultBox').classList.add('hidden');
  document.getElementById('progressWrap').classList.add('hidden');
}
function setProgress(pct, text) {
  document.getElementById('progressWrap').classList.remove('hidden');
  document.getElementById('progressBar').setAttribute('aria-valuenow', String(pct));
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressText').textContent = text;
}
function setProcessingState(active) {
  isProcessing = active;
  document.getElementById('dropzone').classList.toggle('disabled', active);
  document.getElementById('processBtn').disabled = active;
  document.getElementById('clearBtn').disabled = active;
  document.getElementById('backHomeBtn').disabled = active;
  document.getElementById('cancelBtn').classList.toggle('hidden', !active);
  document.querySelectorAll('#optionsBox select, #optionsBox input').forEach(el => { el.disabled = active; });
  renderFiles();
}

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
dropzone.addEventListener('click', () => { if (!isProcessing) fileInput.click(); });
dropzone.addEventListener('dragover', e => { e.preventDefault(); if (!isProcessing) dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', e => { e.preventDefault(); dropzone.classList.remove('dragover'); if (!isProcessing) addFiles(e.dataTransfer.files); });
fileInput.addEventListener('change', e => addFiles(e.target.files));
document.getElementById('clearBtn').addEventListener('click', () => {
  if (isProcessing) return;
  revokeAllPreviews(); selectedItems = []; fileInput.value = ''; hideResult(); renderFiles();
});
document.getElementById('cancelBtn').addEventListener('click', () => {
  cancelRequested = true;
  document.getElementById('progressText').textContent = currentLang === 'vi' ? 'Đang hủy...' : 'Cancelling...';
});

function loadImageSafely(file) {
  return new Promise((resolve, reject) => {
    const tempUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(tempUrl);
      if (img.naturalWidth * img.naturalHeight > LIMITS.maxPixels) { reject(new Error(`Image "${file.name}" exceeds 40MP.`)); return; }
      resolve(img);
    };
    img.onerror = () => { URL.revokeObjectURL(tempUrl); reject(new Error(`Cannot read "${file.name}".`)); };
    img.src = tempUrl;
  });
}
function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => { if (!blob) { reject(new Error('Failed to export image.')); return; } resolve(blob); }, type, quality);
  });
}
function drawImageToCanvas(imgEl, maxDim, fillWhite) {
  let w = imgEl.naturalWidth, h = imgEl.naturalHeight;
  if (maxDim && (w > maxDim || h > maxDim)) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (fillWhite) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
  ctx.drawImage(imgEl, 0, 0, w, h);
  return canvas;
}

document.getElementById('processBtn').addEventListener('click', async () => {
  if (isProcessing || !selectedItems.length || !currentTool) return;
  const toolSnapshot = currentTool.id;
  const filesSnapshot = selectedItems.map(it => it.file);
  cancelRequested = false;
  hideResult();
  setProcessingState(true);

  try {
        if ((toolSnapshot === 'img-to-pdf' || toolSnapshot === 'merge-pdf' || toolSnapshot === 'split-pdf') && !window.PDFLib) {
      await loadExternalScript(PDF_LIB_URL);
      if (!window.PDFLib) {
        throw new Error('pdf-lib failed to load. Check your connection and reload.');
      }
    }


    if (toolSnapshot === 'img-to-pdf') {
      const { PDFDocument } = window.PDFLib;
      const pdfDoc = await PDFDocument.create();
      const pageSizeMode = document.getElementById('pageSize').value;
      const margin = Number(document.getElementById('pageMargin').value);
      const maxDim = Number(document.getElementById('pdfQuality').value) || 1800;

      for (let i = 0; i < filesSnapshot.length; i++) {
        if (cancelRequested) throw new Error('CANCELLED');
        setProgress(Math.round(((i + 0.5) / filesSnapshot.length) * 100), `${i + 1}/${filesSnapshot.length}...`);
        const imgEl = await loadImageSafely(filesSnapshot[i]);
        const canvas = drawImageToCanvas(imgEl, maxDim, true);
        const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
        const pdfImg = await pdfDoc.embedJpg(await jpgBlob.arrayBuffer());
        if (pageSizeMode === 'fit') {
          const page = pdfDoc.addPage([pdfImg.width + margin * 2, pdfImg.height + margin * 2]);
          page.drawImage(pdfImg, { x: margin, y: margin, width: pdfImg.width, height: pdfImg.height });
        } else {
          const a4W = 595.28, a4H = 841.89;
          const page = pdfDoc.addPage([a4W, a4H]);
          const scale = Math.min((a4W - margin * 2) / pdfImg.width, (a4H - margin * 2) / pdfImg.height);
          const w = pdfImg.width * scale, h = pdfImg.height * scale;
          page.drawImage(pdfImg, { x: (a4W - w) / 2, y: (a4H - h) / 2, width: w, height: h });
        }
      }
      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(100, 'Done!');
      const blob = new Blob([await pdfDoc.save()], { type: 'application/pdf' });
      resultUrl = URL.createObjectURL(blob);
      const dl = document.getElementById('downloadLink');
      dl.href = resultUrl; dl.download = 'tepflow-images.pdf';
      document.getElementById('resultTitle').textContent = currentLang === 'vi' ? 'Tạo PDF thành công!' : 'PDF created!';
      document.getElementById('resultMeta').textContent = `${filesSnapshot.length}p • ${formatSize(blob.size)}`;
      document.getElementById('resultBox').classList.remove('hidden');
    }

    if (toolSnapshot === 'merge-pdf') {
      if (filesSnapshot.length < 2) throw new Error(currentLang === 'vi' ? 'Vui lòng chọn ít nhất 2 tệp PDF.' : 'Please select at least 2 PDF files.');
      const { PDFDocument } = window.PDFLib;
      const mergedPdf = await PDFDocument.create();
      let totalPages = 0;
      for (let i = 0; i < filesSnapshot.length; i++) {
        if (cancelRequested) throw new Error('CANCELLED');
        setProgress(Math.round(((i + 0.5) / filesSnapshot.length) * 100), `${i + 1}/${filesSnapshot.length}...`);
        const srcPdf = await PDFDocument.load(await filesSnapshot[i].arrayBuffer(), { ignoreEncryption: false });
        const pages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
        pages.forEach(p => mergedPdf.addPage(p));
        totalPages += pages.length;
      }
      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(100, 'Done!');
      const blob = new Blob([await mergedPdf.save()], { type: 'application/pdf' });
      resultUrl = URL.createObjectURL(blob);
      const outName = sanitizeBaseName(document.getElementById('mergedName').value || 'tepflow-merged');
      const dl = document.getElementById('downloadLink');
      dl.href = resultUrl; dl.download = `${outName}.pdf`;
      document.getElementById('resultTitle').textContent = currentLang === 'vi' ? 'Ghép PDF thành công!' : 'PDF merged!';
      document.getElementById('resultMeta').textContent = `${filesSnapshot.length} → ${totalPages}p • ${formatSize(blob.size)}`;
      document.getElementById('resultBox').classList.remove('hidden');
    }

    if (toolSnapshot === 'split-pdf') {
      const { PDFDocument } = window.PDFLib;
      const srcPdf = await PDFDocument.load(await filesSnapshot[0].arrayBuffer(), { ignoreEncryption: false });
      const totalPages = srcPdf.getPageCount();
      const indices = parsePageRanges(document.getElementById('pageRangeInput').value, totalPages);
      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(65, `${indices.length}/${totalPages}...`);
      const outPdf = await PDFDocument.create();
      (await outPdf.copyPages(srcPdf, indices)).forEach(p => outPdf.addPage(p));
      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(100, 'Done!');
      const blob = new Blob([await outPdf.save()], { type: 'application/pdf' });
      resultUrl = URL.createObjectURL(blob);
      const outName = sanitizeBaseName(document.getElementById('splitOutName').value || 'tepflow-split');
      const dl = document.getElementById('downloadLink');
      dl.href = resultUrl; dl.download = `${outName}.pdf`;
      document.getElementById('resultTitle').textContent = currentLang === 'vi' ? 'Tách PDF thành công!' : 'PDF split!';
      document.getElementById('resultMeta').textContent = `${indices.length}/${totalPages}p • ${formatSize(blob.size)}`;
      document.getElementById('resultBox').classList.remove('hidden');
    }

    if (toolSnapshot === 'compress-img') {
      const file = filesSnapshot[0];
      const outputFormat = document.getElementById('outputFormat').value;
      const quality = Number(document.getElementById('qualityRange').value) / 100;
      const maxWidth = Math.max(300, Math.min(4000, Number(document.getElementById('maxWidth').value) || 1600));
      setProgress(35, '...');
      const imgEl = await loadImageSafely(file);
      if (cancelRequested) throw new Error('CANCELLED');
      const canvas = drawImageToCanvas(imgEl, maxWidth, outputFormat === 'image/jpeg');
      const blob = await canvasToBlob(canvas, outputFormat, outputFormat === 'image/png' ? undefined : quality);
      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(100, 'Done!');
      resultUrl = URL.createObjectURL(blob);
      const diffBytes = file.size - blob.size;
      const pct = Math.abs(Math.round((diffBytes / file.size) * 100));
      const ext = outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpg';
      const dl = document.getElementById('downloadLink');
      dl.href = resultUrl; dl.download = `${sanitizeBaseName(file.name)}-compressed.${ext}`;
      document.getElementById('resultTitle').textContent = diffBytes >= 0 ? (currentLang === 'vi' ? 'Nén ảnh thành công!' : 'Image compressed!') : (currentLang === 'vi' ? 'Ảnh đầu ra lớn hơn ảnh gốc' : 'Output is larger than original');
      document.getElementById('resultMeta').textContent = `${formatSize(file.size)} → ${formatSize(blob.size)} (${diffBytes >= 0 ? '-' : '+'}${pct}%)`;
      document.getElementById('resultBox').classList.remove('hidden');
    }
        if (toolSnapshot === 'convert-img') {
      const file = filesSnapshot[0];
      const targetFormat = document.getElementById('convertFormat').value;
      const quality = Number(document.getElementById('convertQuality').value) / 100;
      setProgress(35, '...');
      const imgEl = await loadImageSafely(file);
      if (cancelRequested) throw new Error('CANCELLED');
      const canvas = drawImageToCanvas(imgEl, imgEl.naturalWidth || imgEl.width || 4000, targetFormat === 'image/jpeg');
      const blob = await canvasToBlob(canvas, targetFormat, targetFormat === 'image/png' ? undefined : quality);
      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(100, 'Done!');
      resultUrl = URL.createObjectURL(blob);
      const ext = targetFormat === 'image/png' ? 'png' : targetFormat === 'image/webp' ? 'webp' : 'jpg';
      const dl = document.getElementById('downloadLink');
      dl.href = resultUrl;
      dl.download = `${sanitizeBaseName(file.name)}-converted.${ext}`;
      document.getElementById('resultTitle').textContent = currentLang === 'vi' ? 'Đổi đuôi ảnh thành công!' : 'Image converted successfully!';
      document.getElementById('resultMeta').textContent = `${ext.toUpperCase()} • ${(blob.size / 1024).toFixed(1)} KB`;
      document.getElementById('resultBox').classList.remove('hidden');
    }
            if (toolSnapshot === 'zip-tool') {
             if (!window.JSZip) {
     await loadExternalScript(JSZIP_URL);
     if (!window.JSZip) {
       throw new Error(currentLang === 'vi'
         ? 'Không tải được thư viện JSZip. Vui lòng kiểm tra mạng và tải lại trang.'
         : 'Could not load JSZip library. Please check your connection and reload.');
     }
   }


          const mode = (document.getElementById('zipMode')?.value || 'compress');
          const resultBox = document.getElementById('resultBox');
          const dl = document.getElementById('downloadLink');
          let oldList = document.getElementById('zipExtractList');
          if (oldList) oldList.remove();

          if (mode === 'compress') {
            setProgress(20, currentLang === 'vi' ? 'Đang nén tệp...' : 'Compressing files...');
            const zip = new window.JSZip();
            for (const f of filesSnapshot) {
              if (cancelRequested) throw new Error('CANCELLED');
              zip.file(f.name, f);
            }

            const blob = await zip.generateAsync(
              { type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
              (meta) => setProgress(Math.max(20, Math.round(meta.percent)), `${Math.round(meta.percent)}%`)
            );
            if (cancelRequested) throw new Error('CANCELLED');

            const rawName = (document.getElementById('zipOutName')?.value || 'tepflow-archive.zip').trim();
            const safeName = sanitizeBaseName(rawName.replace(/\.zip$/i, '')) || 'tepflow-archive';

            resultUrl = URL.createObjectURL(blob);
            dl.style.display = '';
            dl.href = resultUrl;
            dl.download = `${safeName}.zip`;
            document.getElementById('resultTitle').textContent = currentLang === 'vi'
              ? 'Đã nén ZIP xong!'
              : 'ZIP archive ready!';
            document.getElementById('resultMeta').textContent = `${filesSnapshot.length} files • ${(blob.size / 1024 / 1024).toFixed(2)} MB`;
            resultBox.classList.remove('hidden');
            setProgress(100, 'Done!');
          } else {
            const zipFile = filesSnapshot[0];
            if (!/\.zip$/i.test(zipFile.name)) {
              throw new Error(currentLang === 'vi'
                ? 'Vui lòng chọn đúng 1 tệp có đuôi .zip để giải nén.'
                : 'Please select a .zip file to extract.');
            }

            setProgress(30, currentLang === 'vi' ? 'Đang đọc tệp ZIP...' : 'Reading ZIP archive...');
            const zip = await window.JSZip.loadAsync(zipFile);
            const entries = Object.entries(zip.files).filter(([, entry]) => !entry.dir);
            if (!entries.length) {
              throw new Error(currentLang === 'vi'
                ? 'Tệp ZIP này đang trống.'
                : 'This ZIP archive is empty.');
            }

            const listEl = document.createElement('div');
            listEl.id = 'zipExtractList';
            listEl.style.cssText = 'margin-top:12px; display:flex; flex-direction:column; gap:8px; width:100%;';

            for (let i = 0; i < entries.length; i++) {
              if (cancelRequested) throw new Error('CANCELLED');
              const [path, entry] = entries[i];
              const blob = await entry.async('blob');
              const url = URL.createObjectURL(blob);
              const fileName = path.split('/').pop() || `file-${i + 1}`;

              const row = document.createElement('a');
              row.href = url;
              row.download = fileName;
              row.textContent = `↓ ${fileName} (${(blob.size / 1024).toFixed(1)} KB)`;
              row.style.cssText = 'display:block; padding:8px 12px; border:1px solid #CBD5E1; border-radius:8px; text-decoration:none; color:#2563EB; font-size:0.9rem;';
              listEl.appendChild(row);

              setProgress(30 + Math.round(((i + 1) / entries.length) * 70), `${i + 1}/${entries.length}`);
            }

            dl.style.display = 'none';
            document.getElementById('resultTitle').textContent = currentLang === 'vi'
              ? 'Đã giải nén xong!'
              : 'Extraction complete!';
            document.getElementById('resultMeta').textContent = `${entries.length} files • ${zipFile.name}`;
            resultBox.appendChild(listEl);
            resultBox.classList.remove('hidden');
            setProgress(100, 'Done!');
          }
        }

        if (toolSnapshot === 'organize-pdf') {
      const file = filesSnapshot[0];
      const { PDFDocument, degrees } = window.PDFLib;
      setProgress(25, '...');
      const srcPdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: false });
      const total = srcPdf.getPageCount();
      const rawOrder = (document.getElementById('orgPageOrder').value || '').trim();
      const rotateDeg = Number(document.getElementById('orgRotate').value) || 0;

      let indices = [];
      if (!rawOrder) {
        indices = Array.from({ length: total }, (_, i) => i);
      } else {
        indices = rawOrder.split(',').map(s => Number(s.trim()) - 1);
        if (!indices.length || indices.some(i => !Number.isInteger(i) || i < 0 || i >= total)) {
          throw new Error(currentLang === 'vi'
            ? `Thứ tự trang không hợp lệ (tệp có ${total} trang, ví dụ: 2,1,3).`
            : `Invalid page order (file has ${total} pages, e.g. 2,1,3).`);
        }
      }

      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(65, '...');
      const outPdf = await PDFDocument.create();
      const copied = await outPdf.copyPages(srcPdf, indices);
      copied.forEach(page => {
        if (rotateDeg !== 0) {
          const currentAngle = page.getRotation().angle || 0;
          page.setRotation(degrees((currentAngle + rotateDeg) % 360));
        }
        outPdf.addPage(page);
      });

      if (cancelRequested) throw new Error('CANCELLED');
      setProgress(100, 'Done!');
      const blob = new Blob([await outPdf.save()], { type: 'application/pdf' });
      resultUrl = URL.createObjectURL(blob);
      const outName = sanitizeBaseName(document.getElementById('orgOutName').value || 'tepflow-organized');
      const dl = document.getElementById('downloadLink');
      dl.href = resultUrl;
      dl.download = `${outName}.pdf`;
      document.getElementById('resultTitle').textContent = currentLang === 'vi' ? 'Sắp xếp PDF thành công!' : 'PDF organized successfully!';
      document.getElementById('resultMeta').textContent = `${indices.length} pages • ${(blob.size / 1024).toFixed(1)} KB`;
      document.getElementById('resultBox').classList.remove('hidden');
    }


  } catch (err) {
    if (err.message === 'CANCELLED') showNotice(currentLang === 'vi' ? 'Bạn đã hủy tác vụ.' : 'Task cancelled.', 'warn');
    else showNotice(err.message, 'error');
    document.getElementById('progressWrap').classList.add('hidden');
  } finally {
    setProcessingState(false);
  }
});

initStaticIcons();
applyLanguage(currentLang);
