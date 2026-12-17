import type { Product } from "@/db/schema";

/** Rút gọn sản phẩm trước khi gửi xuống client (danh sách chỉ cần tên, mã, giá và hai ảnh đầu: ảnh chính + ảnh khi rê chuột). */
export function slimProduct(p: Product): Product {
  let imgs = "[]";
  try { imgs = JSON.stringify(JSON.parse(p.imagesJson || "[]").slice(0, 2)); } catch {}
  // Không lộ dữ liệu thương mại nội bộ ra API/listing công khai: giá sỉ, số lượng sỉ tối thiểu, tồn kho.
  return { ...p, b2bPrice: 0, b2bMinQty: 0, stock: 0, description: "", tldr: "", specsJson: "{}", faqsJson: "[]", comparisonJson: "[]", metaTitle: "", metaDescription: "", imagesJson: imgs };
}
