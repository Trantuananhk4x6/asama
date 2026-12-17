// Đồng bộ chữ trong database với mã nguồn: "nón" -> "mũ", địa chỉ xưởng mới. DRY=1 chỉ đếm, không ghi.
import { createClient } from "@libsql/client";
import fs from "node:fs";
const env = Object.fromEntries(fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, "")]; }));
const db = createClient({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });
const pat = [[/(?<![\p{L}\p{N}_])NÓN(?![\p{L}\p{N}_])/gu, "MŨ"], [/(?<![\p{L}\p{N}_])Nón(?![\p{L}\p{N}_])/gu, "Mũ"], [/(?<![\p{L}\p{N}_])nón(?![\p{L}\p{N}_])/gu, "mũ"]];
const addr = [["xưởng ở Xuân Thới Sơn, Hóc Môn, TP.HCM", "xưởng tại Vinhomes Grand Park, phường Long Bình, TP.HCM"], ["xưởng Xuân Thới Sơn, Hóc Môn", "xưởng Vinhomes Grand Park, Long Bình"], ["Xưởng sản xuất tại Xuân Thới Sơn, Hóc Môn, TP.HCM", "Xưởng sản xuất tại Vinhomes Grand Park, phường Long Bình, TP.HCM"], ["Giao từ xưởng (Xuân Thới Sơn, Hóc Môn, TP.HCM)", "Giao từ xưởng (Vinhomes Grand Park, Long Bình, TP.HCM)"], ["xưởng Hóc Môn", "xưởng Long Bình"], ["xưởng ở Hóc Môn", "xưởng ở Long Bình"]];
const fix = (s) => { for (const [a, b] of addr) s = s.split(a).join(b); for (const [r, t] of pat) s = s.replace(r, t); return s; };
let total = 0;
for (const t of ["products", "categories", "posts", "local_pages"]) {
  const cols = (await db.execute(`PRAGMA table_info(${t})`)).rows.filter((c) => /TEXT|VARCHAR/i.test(String(c.type))).map((c) => String(c.name));
  const rows = (await db.execute(`SELECT rowid AS _r, ${cols.map((c) => `"${c}"`).join(",")} FROM ${t}`)).rows;
  let n = 0;
  for (const row of rows) {
    const set = {};
    for (const c of cols) { const v = row[c]; if (typeof v === "string") { const f = fix(v); if (f !== v) set[c] = f; } }
    const keys = Object.keys(set);
    if (!keys.length) continue;
    n++;
    if (!process.env.DRY) await db.execute({ sql: `UPDATE ${t} SET ${keys.map((k) => `"${k}"=?`).join(",")} WHERE rowid=?`, args: [...keys.map((k) => set[k]), row._r] });
  }
  console.log(t, "rows changed:", n, "/", rows.length); total += n;
}
console.log(process.env.DRY ? "DRY RUN" : "DONE", total);
