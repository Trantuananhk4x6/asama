export interface QualityCheckResult {
  score: number;
  passed: boolean;
  report: string[];
}

export function evaluatePostQuality(input: {
  title: string;
  tldr: string;
  content: string;
  internalLinks: string[];
  faqs: Array<{ q: string; a: string }>;
  existingTitles: string[];
}): QualityCheckResult {
  const report: string[] = [];
  let score = 0;

  // 1. Content length check
  if (input.content.trim().length >= 400) {
    score += 25;
    report.push("PASS: Độ dài nội dung đạt chuẩn (≥ 400 ký tự).");
  } else {
    report.push("FAIL: Nội dung quá ngắn (< 400 ký tự), cần bổ sung dữ liệu thực tế.");
  }

  // 2. TL;DR check (GEO / AIO citation-worthiness)
  if (input.tldr.trim().length >= 60) {
    score += 20;
    report.push("PASS: Có đoạn tóm tắt TL;DR chuẩn GEO/AIO.");
  } else {
    report.push("WARN: Thiếu đoạn TL;DR đủ ý (≥ 60 ký tự) ở đầu bài.");
  }

  // 3. Internal links check (>= 2 valid internal links)
  const validLinks = input.internalLinks.filter(
    (l) => l.startsWith("/mu-bao-hiem/") || l.startsWith("/blog/") || l.startsWith("/khu-vuc/")
  );
  if (validLinks.length >= 2) {
    score += 25;
    report.push(`PASS: Có ${validLinks.length} internal link hợp lệ trong hệ thống.`);
  } else {
    report.push("FAIL: Cần ít nhất 2 internal link trỏ về sản phẩm hoặc bài viết pillar/cluster.");
  }

  // 4. FAQ Schema check
  if (input.faqs.length >= 1) {
    score += 15;
    report.push(`PASS: Có ${input.faqs.length} câu hỏi FAQPage chuẩn Schema.`);
  } else {
    report.push("WARN: Nên bổ sung ít nhất 1 câu hỏi FAQ để kích hoạt Triple-Stack Schema.");
  }

  // 5. Simple duplicate title check (Jaccard token similarity)
  const norm = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );
  const targetTokens = norm(input.title);
  let maxSim = 0;
  for (const existing of input.existingTitles) {
    const eTokens = norm(existing);
    if (eTokens.size === 0) continue;
    let inter = 0;
    targetTokens.forEach((t) => {
      if (eTokens.has(t)) inter++;
    });
    const union = new Set([...targetTokens, ...eTokens]).size;
    const sim = union > 0 ? inter / union : 0;
    if (sim > maxSim) maxSim = sim;
  }

  if (maxSim < 0.75) {
    score += 15;
    report.push("PASS: Không trùng lặp tiêu đề với bài viết hiện có.");
  } else {
    report.push(`FAIL: Tiêu đề trùng lặp cao (${Math.round(maxSim * 100)}%) với bài viết đã tồn tại.`);
  }

  return {
    score,
    passed: score >= 70,
    report,
  };
}
