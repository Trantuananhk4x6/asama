// Quét ảnh sản phẩm đã tải, loại ảnh còn logo xưởng ở góc trên (đỏ/đen đặc trưng), đánh số lại, cập nhật catalog.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export async function cornerLogoScore(file) {
  const { data, info } = await sharp(file).resize(240, 240, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let red = 0;
  const reg = (x0, x1, y0, y1) => {
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * info.width + x) * 3; const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 170 && g < 80 && b < 90) n++;
    }
    return n;
  };
  red = Math.max(reg(0, 70, 0, 36), reg(85, 155, 0, 36), reg(170, 240, 0, 36));
  return red;
}

if (process.argv[1].endsWith("clean-logo.mjs")) {
  const TH = +process.env.TH || 40;
  if (process.env.SCORE) { console.log(await cornerLogoScore(process.env.SCORE)); process.exit(0); }
  const cat = JSON.parse(fs.readFileSync("src/db/asama-catalog.json", "utf8"));
  const out = [];
  let dropped = 0;
  for (const it of cat) {
    const dir = path.join("public", path.dirname(it.images[0]));
    const keep = [];
    for (const im of it.images) {
      const f = path.join("public", im);
      if (!fs.existsSync(f)) continue;
      if ((await cornerLogoScore(f)) >= TH) { dropped++; fs.unlinkSync(f); continue; }
      keep.push(f);
    }
    const names = [];
    keep.forEach((f, i) => { const nf = path.join(dir, `n${i + 1}.jpg`); fs.renameSync(f, nf); names.push(nf); });
    const final = names.map((nf, i) => { const t = path.join(dir, `${i + 1}.jpg`); fs.renameSync(nf, t); return "/" + path.relative("public", t); });
    fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(final));
    if (final.length) out.push({ ...it, images: final });
  }
  fs.writeFileSync("src/db/asama-catalog.json", JSON.stringify(out, null, 1));
  console.log("dropped images", dropped, "products", out.length, "of", cat.length);
}
