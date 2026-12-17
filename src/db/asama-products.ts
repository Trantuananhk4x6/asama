import { eq } from "drizzle-orm";
import { db } from "./index";
import { categories, products } from "./schema";
import catalog from "./asama-catalog.json";

type Item = {
  slug: string; title: string; category: string; model: string; images: string[];
  specs: Record<string, string>; article: string;
};

const TYPE: Record<string, string> = {
  "kinh-am": "mũ bảo hiểm kính âm", "nua-dau": "mũ bảo hiểm nửa đầu", "ba-phan-tu": "mũ bảo hiểm 3/4 đầu",
  fullface: "mũ bảo hiểm Fullface", "tre-em": "mũ bảo hiểm trẻ em", "xe-dap": "mũ bảo hiểm xe đạp", "phu-kien": "kính mũ bảo hiểm",
};
const SIZE: Record<string, string> = {
  "kinh-am": "Dòng mũ nửa đầu có kính âm giấu gọn trong vỏ, kéo xuống khi đi nắng hoặc bụi.",
  "nua-dau": "Mũ nửa đầu gọn nhẹ, thoáng, hợp đi phố và di chuyển hằng ngày.",
  "ba-phan-tu": "Mũ 3/4 che tai và gáy kín hơn mũ nửa đầu, hợp đi đường dài.",
  fullface: "Mũ Fullface che trọn đầu và cằm, kiểu dáng thể thao, hợp đi đường trường.",
  "tre-em": "Mũ nhỏ gọn cho bé, quai mềm, họa tiết dễ thương.",
  "xe-dap": "Mũ xe đạp nhẹ, thông gió tốt cho đạp xe và đi dạo.",
  "phu-kien": "Kính thay thế hoặc nâng cấp cho mũ bảo hiểm.",
};
const ABBR: Record<string, string> = { "kinh-am": "KA", "nua-dau": "ND", "ba-phan-tu": "34", fullface: "FF", "tre-em": "TE", "xe-dap": "XD", "phu-kien": "KINH" };
const COMMON_SPECS: Record<string, string> = {
  "Vỏ mũ": "Nhựa ABS nguyên sinh",
  "Lõi xốp": "EPS mật độ dày, hấp thụ xung động",
  "Quai": "Quai có khóa cài, điều chỉnh được",
  "Tiêu chuẩn": "QCVN 02:2021/BKHCN",
};

/** Ảnh sản phẩm lưu trên ImageKit (đặt IMAGE_BASE_URL để đổi nơi lưu). */
const IMAGE_BASE = process.env.IMAGE_BASE_URL || "https://ik.imagekit.io/nxtc5znuv";
const cdn = (p: string) => (p.startsWith("/images/products/") ? IMAGE_BASE + p.replace("/images", "") : p);

const tidy = (s: string) =>
  s.replace(/\bASAMA\s+(?=\d)/gi, "").replace(/\s*ASAMA\s*Helmet/gi, "").replace(/\bASAMA\b/gi, "").replace(/[ \t]+/g, " ").replace(/ +([,.;:!?])/g, "$1").trim();

/** Thay danh mục/sản phẩm mẫu bằng toàn bộ sản phẩm lấy từ trang nguồn (không có giá: liên hệ báo giá). */
export async function applyAsamaCatalog() {
  const items = catalog as Item[];
  await db.delete(products);
  await db.delete(categories).where(eq(categories.slug, "in-logo"));
  await db.insert(categories).values({
    slug: "xe-dap", name: "Mũ Bảo Hiểm Xe Đạp", shortName: "Xe Đạp",
    description: "Mũ bảo hiểm xe đạp nhẹ, thông gió tốt.",
    tldr: "Mũ bảo hiểm xe đạp: kiểu dáng khí động học, thông gió tốt, đạt tiêu chuẩn. Liên hệ để được tư vấn.",
    image: "/images/helmet-34.jpg", sortOrder: 6,
  }).onConflictDoNothing();
  const now = new Date().toISOString().slice(0, 10);

  let order = 0;
  for (const it of items) {
    const name = tidy(it.title);
    const specs = Object.keys(it.specs).length ? it.specs : COMMON_SPECS;
    const intro = it.article.split("\n").find((l) => l && !l.startsWith("#") && !l.startsWith("- ") && l.length > 60);
    const tldr = `${name}: ${SIZE[it.category]} Vỏ nhựa ABS nguyên sinh, lõi xốp EPS, đạt QCVN 02:2021/BKHCN. Liên hệ để nhận báo giá và tư vấn.`;
    const md = [
      intro ? tidy(intro) : SIZE[it.category],
      it.article && !intro ? "" : "",
      it.article ? tidy(it.article.split("\n").filter((l) => l !== intro).join("\n")) : "",
      "## Chất liệu và an toàn\n- Vỏ mũ nhựa ABS nguyên sinh, chịu va đập tốt.\n- Lõi xốp EPS hấp thụ xung động khi va chạm.\n- Quai có khóa cài, điều chỉnh được cho vừa cằm.\n- Đạt quy chuẩn QCVN 02:2021/BKHCN, dán tem hợp quy CR.",
      "## Đặt mũ cho cá nhân hoặc doanh nghiệp\nBạn muốn mua lẻ, đặt số lượng cho công ty hoặc làm theo logo, màu riêng: gửi form hoặc nhắn Zalo, chúng tôi tư vấn kiểu mũ và báo giá theo số lượng.",
    ].filter(Boolean).join("\n\n");

    await db.insert(products).values({
      slug: it.slug,
      sku: `${it.model || ABBR[it.category]}-${order + 1}`,
      name, categorySlug: it.category, brand: "Nón Bảo Hiểm Đồng Nai",
      price: 0, compareAtPrice: null, b2bPrice: 0, b2bMinQty: 1, stock: 0, availability: "InStock",
      ratingValue: 0, reviewCount: 0, tldr, description: md,
      imagesJson: JSON.stringify(it.images.map(cdn)),
      variantsJson: "[]",
      specsJson: JSON.stringify(specs),
      faqsJson: JSON.stringify([
        { q: `${name} giá bao nhiêu?`, a: "Giá phụ thuộc số lượng và yêu cầu in. Bạn gửi form hoặc gọi hotline, chúng tôi báo giá trong thời gian sớm nhất." },
        { q: "Mũ có đạt tiêu chuẩn không?", a: "Mũ đạt QCVN 02:2021/BKHCN và dán tem hợp quy CR. Bạn nên kiểm tra tem trước khi nhận hàng." },
        { q: "Có nhận làm theo logo, màu riêng cho doanh nghiệp không?", a: "Có. Bạn gửi logo, màu và số lượng, chúng tôi tư vấn kiểu mũ và báo thời gian làm cụ thể." },
        { q: "Có giao hàng toàn quốc không?", a: "Có. Xưởng giao mũ toàn quốc, thời gian và phí giao được xác nhận khi đặt hàng." },
      ]),
      comparisonJson: "[]", status: "published", featured: order < 12,
      metaTitle: `${name} | Giao toàn quốc`.slice(0, 70),
      metaDescription: `${name}: vỏ ABS nguyên sinh, lõi xốp EPS, đạt QCVN 02:2021/BKHCN. Giao toàn quốc, liên hệ để được báo giá.`.slice(0, 158),
      createdAt: now, updatedAt: now,
    }).onConflictDoNothing();
    order++;
  }

  // ảnh đại diện cho từng danh mục = ảnh sản phẩm thật đầu tiên của danh mục đó
  const seenCat = new Set<string>();
  for (const it of items) {
    if (seenCat.has(it.category) || !it.images[0]) continue;
    seenCat.add(it.category);
    await db.update(categories).set({ image: cdn(it.images[0]) }).where(eq(categories.slug, it.category));
  }
}
