// Đọc các trang đã cào (Markdown) -> làm sạch nội dung -> tải ảnh sản phẩm (bỏ ảnh infographic có logo/hotline)
// -> ghi src/db/asama-catalog.json. Dùng: node scripts/import-asama.mjs <thư mục pages>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2];
const OUT = path.resolve("public/images/products");
const MAX_IMG = 12;
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".txt") && f !== "san-pham.txt");

const catOf = (s) =>
  /^kinh-mu/.test(s) ? "phu-kien" :
  /fullface/.test(s) ? "fullface" :
  /kinh-am/.test(s) ? "kinh-am" :
  /3-4/.test(s) ? "ba-phan-tu" :
  /tre-em/.test(s) ? "tre-em" :
  /xe-dap/.test(s) ? "xe-dap" :
  /phoi/.test(s) ? "skip" : "nua-dau";

const BAD = /asama|hotline|zalo|liên hệ|báo giá|địa chỉ|website|email|0782|0888|\.vn|in logo|đặt (mũ|hàng)|đơn hàng|sản xuất tại|công ty|xưởng|đối tác chiến lược|quà tặng doanh nghiệp|marketing/i;
const SKIPSEC = /người dùng|phản hồi|đánh giá|khách hàng/i;
const JUNK = /^(gửi yêu cầu|thông tin chi tiết|nội dung chính|đánh giá bài viết|sản phẩm nổi bật|\d+\.\s)/i;
const STOP = /hướng dẫn|cách sử dụng|bảo quản|vì sao|doanh nghiệp chọn|lựa chọn mũ|giải pháp|liên hệ|sản phẩm (liên quan|nổi bật)|tại sao|đánh giá/i;
const unmd = (l) => l.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_]{1,3}/g, " ").replace(/\s+/g, " ").replace(/\s+([,.;:!?)”])/g, "$1").replace(/([(“])\s+/g, "$1").trim();

const parse = (f) => {
  const t = fs.readFileSync(path.join(dir, f), "utf8");
  const title = (t.match(/^Title:\s*(.+)$/m) || [])[1]?.trim() || f;
  const imgs = [];
  for (const m of t.matchAll(/!\[[^\]]*\]\((https:\/\/asamahelmet\.vn\/wp-content\/uploads\/[^)\s]+)\)/g)) {
    const u = m[1];
    const sz = u.match(/-(\d+)x\d+\.(jpg|png|webp)$/i);
    if ((sz && +sz[1] < 600) || /asama-helmet\.png|logo|icon/i.test(u)) continue;
    if (!imgs.includes(u)) imgs.push(u);
  }
  const lines = t.split("\n");
  // thông số (mẫu mới): "Nhãn**Giá trị**"
  const specs = {};
  for (const l of lines) {
    const m = l.match(/^([A-Za-zÀ-ỹ ,/]{2,24})\*\*(.+?)\*\*\s*$/);
    if (!m) continue;
    const k = m[1].trim(), v = unmd(m[2]).replace(/\s*\/\s*CR\s*\d+/i, "");
    if (/quy chuẩn/i.test(k)) specs["Tiêu chuẩn"] = v;
    else if (/^giá$/i.test(k)) continue;
    else specs[k] = v;
  }
  // thông số (dạng "**Nhãn:** giá trị")
  for (const l of lines) {
    const m = l.match(/^\*\*([^*:]{2,30}):\*\*\s*(.+)$/);
    if (!m) continue;
    const k = m[1].trim(), v = unmd(m[2]);
    if (!v || /liên hệ|địa chỉ|hotline|website|email|^giá$/i.test(k) || /asama|hotline|zalo|0782|0888|http/i.test(v)) continue;
    specs[k] ??= v;
  }
  // bài mô tả (mẫu cũ): từ đoạn mở đầu tới trước mục hướng dẫn / liên hệ
  const start = lines.findIndex((l) => /^Markdown Content:/.test(l));
  const body = [];
  let seenHead = false, skipSec = false;
  for (const raw of lines.slice(start + 1)) {
    if (/^[A-Za-zÀ-ỹ ,/]{2,24}\*\*.+\*\*\s*$/.test(raw) || /^\*\*[^*:]{2,30}:\*\*/.test(raw)) continue;
    if (/^\s*\*\s+\[|^\s{2,}\*/.test(raw) || /^#{4,}/.test(raw)) { if (seenHead) break; continue; }
    const h = raw.match(/^(#{1,3})\s+(.*)/);
    if (h) {
      const txt = unmd(h[2]);
      if (STOP.test(txt)) break;
      seenHead = true;
      skipSec = SKIPSEC.test(txt);
      if (skipSec) continue;
      if (h[1] === "#" || BAD.test(txt)) continue;
      const clean = txt.replace(/^\d+\.\s*/, "");
      const cut = clean.length > 60 ? clean.indexOf(": ") : -1;
      body.push(`${h[1] === "###" ? "###" : "##"} ${cut > 0 ? clean.slice(0, cut) : clean}`);
      if (cut > 0 && !BAD.test(clean.slice(cut + 2))) body.push(clean.slice(cut + 2));
      continue;
    }
    if (/^---|^———/.test(raw)) break;
    const bullet = /^\s*[*-]\s+/.test(raw);
    const txt = unmd(raw.replace(/^\s*[*-]\s+/, ""));
    if (!txt || BAD.test(txt) || txt.length < 4 || skipSec || JUNK.test(txt)) continue;
    if (!bullet && txt.length < 90 && !/[.!?:”"]$/.test(txt)) continue; // chú thích ảnh
    if (!seenHead && !/^_/.test(raw.trim()) && !bullet && body.length === 0 && txt.length < 60) continue;
    body.push(bullet ? `- ${txt}` : txt);
  }
  let article = body.join("\n");
  if (Object.keys(specs).length && article.length < 300) article = "";
  return { slug: f.replace(/\.txt$/, "").replace(/asama-/g, ""), title, imgs, specs, article };
};

// ảnh infographic của xưởng (có logo + hotline + nút đỏ "MẶT TRƯỚC...") => loại
async function isInfographic(buf) {
  const { data, info } = await sharp(buf).resize(200, 200, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const i = (y * info.width + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  let red = 0, n = 0, topInk = 0, topN = 0;
  for (let y = 150; y < 200; y++) for (let x = 0; x < 200; x++) { const [r, g, b] = px(x, y); n++; if (r > 170 && g < 70 && b < 80) red++; }
  for (let y = 0; y < 24; y++) for (let x = 60; x < 140; x++) { const [r, g, b] = px(x, y); topN++; if (r + g + b < 600) topInk++; }
  return red / n > 0.05 || (topInk / topN > 0.08 && red / n > 0.02);
}

const fetchImg = async (u0) => {
  const variants = /-\d+x\d+\.\w+$/.test(u0) ? [u0] : [u0, u0.replace(/(\.\w+)$/, "-1024x1024$1"), u0.replace(/(\.\w+)$/, "-768x768$1")];
  for (const u of variants) { const b = await fetchOne(u); if (b) return b; }
  return null;
};
const fetchOne = async (u) => {
  const url = `https://images.weserv.nl/?url=${encodeURIComponent(u.replace("https://", ""))}&w=1100&output=jpg&q=84`;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (r.ok) return Buffer.from(await r.arrayBuffer());
    } catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  return null;
};

if (process.env.DRY) { for (const f of files.filter((x) => process.env.DRY.split(",").some((k) => x.includes(k)))) { const p = parse(f); console.log("=====", p.slug, p.imgs.length, JSON.stringify(p.specs)); console.log(p.article); } process.exit(0); }
const pages = files.map(parse).filter((p) => catOf(p.slug) !== "skip" && p.imgs.length);
const queue = [...pages];
const out = [];
async function worker() {
  while (queue.length) {
    const p = queue.shift();
    const dest = path.join(OUT, p.slug);
    fs.mkdirSync(dest, { recursive: true });
    const meta = path.join(dest, "meta.json");
    const mk = (images) => ({ slug: p.slug, title: p.title, category: catOf(p.slug), model: (p.title.match(/\b(A\d{3})\b/i) || [])[1]?.toUpperCase() || "", images, specs: p.specs, article: p.article });
    if (fs.existsSync(meta) && JSON.parse(fs.readFileSync(meta, "utf8")).length) { const im = JSON.parse(fs.readFileSync(meta, "utf8")); out.push(mk(im)); console.log(p.slug, "cached", im.length); continue; }
    const keep = [];
    const cand = p.imgs.slice(0, 16);
    const bufs = await Promise.all(cand.map((u) => fetchImg(u)));
    for (const buf of bufs) {
      if (keep.length >= MAX_IMG) break;
      if (!buf) continue;
      if (await isInfographic(buf)) continue;
      const fp = path.join(dest, `${keep.length + 1}.jpg`);
      await sharp(buf).jpeg({ quality: 82 }).toFile(fp);
      keep.push(`/images/products/${p.slug}/${keep.length + 1}.jpg`);
    }
    for (const f of fs.readdirSync(dest)) if (f.startsWith("raw-")) fs.unlinkSync(path.join(dest, f));
    console.log(p.slug, keep.length, p.imgs.length);
    fs.writeFileSync(meta, JSON.stringify(keep));
    if (keep.length) out.push(mk(keep));
  }
}
await Promise.all(Array.from({ length: 12 }, worker));
out.sort((a, b) => a.slug.localeCompare(b.slug));
fs.writeFileSync("src/db/asama-catalog.json", JSON.stringify(out, null, 1));
console.log("DONE", out.length);
