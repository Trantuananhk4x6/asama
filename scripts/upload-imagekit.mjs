// Tải public/images/products lên ImageKit. Key đọc từ biến môi trường IK_PRIVATE (không lưu vào repo).
import fs from "node:fs";
import path from "node:path";
const KEY = process.env.IK_PRIVATE;
if (!KEY) throw new Error("Thiếu IK_PRIVATE");
const root = "public/images/products";
const files = [];
for (const d of fs.readdirSync(root)) for (const f of fs.readdirSync(path.join(root, d))) if (f.endsWith(".jpg")) files.push([d, f]);
let ok = 0, fail = [];
const auth = "Basic " + Buffer.from(KEY + ":").toString("base64");
async function up([d, f]) {
  for (let t = 0; t < 3; t++) {
    try {
      const fd = new FormData();
      fd.append("file", new Blob([fs.readFileSync(path.join(root, d, f))]), f);
      fd.append("fileName", f); fd.append("folder", `/products/${d}`); fd.append("useUniqueFileName", "false"); fd.append("overwriteFile", "true");
      const r = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", headers: { Authorization: auth }, body: fd });
      if (r.ok) { ok++; return; }
      if (r.status === 429) await new Promise((r) => setTimeout(r, 3000));
    } catch {}
  }
  fail.push(`${d}/${f}`);
}
const q = [...files];
await Promise.all(Array.from({ length: 8 }, async () => { while (q.length) { await up(q.shift()); if (ok % 100 === 0) process.stdout.write(`${ok} `); } }));
console.log("\nOK", ok, "FAIL", fail.length, fail.slice(0, 5));
