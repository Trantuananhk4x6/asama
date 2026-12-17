export const SITE_CONFIG = {
  name: "Nón Bảo Hiểm Đồng Nai",
  shortName: "Nón Bảo Hiểm Đồng Nai",
  /** Đơn vị sản xuất & nhận đơn: mọi liên hệ, form và đơn hàng chuyển về xưởng này. */
  supplier: { name: "Nón Bảo Hiểm Đồng Nai", url: process.env.NEXT_PUBLIC_SITE_URL || "https://nonbaohiemdongnai.vn" },
  legalName: "Nón Bảo Hiểm Đồng Nai",
  // TODO: đổi sang tên miền thật khi có (hoặc đặt NEXT_PUBLIC_SITE_URL)
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://nonbaohiemdongnai.vn",
  tagline: "Mũ Bảo Hiểm Chuẩn QCVN, Giao Toàn Quốc",
  description:
    "Nón bảo hiểm Đồng Nai: mũ bảo hiểm nhựa ABS nguyên sinh, tem CR chuẩn QCVN 2:2021, giao toàn quốc. Đồng hành cùng doanh nghiệp, nhận in theo yêu cầu.",
  hotlinePrimary: "0782.088.333",
  hotlineSecondary: "0888.000.336",
  zalo: "https://zalo.me/0782088333",
  email: "",
  /** Bật khi đã có giá thật: xuất giá (Offer) trong schema Product. */
  showPriceInSchema: false,
  /** Khu vực phục vụ chính của website vệ tinh. */
  region: { name: "Đồng Nai", country: "VN" },
  /** Xưởng sản xuất , nơi nhận hàng hoặc hẹn xem mẫu. */
  address: {
    street: "Số 4/11A, Đường Lê Thị Kim, Ấp 4, Xã Xuân Thới Sơn",
    district: "Huyện Hóc Môn",
    city: "TP. Hồ Chí Minh",
    country: "VN",
    full: "Số 4/11A, Đường Lê Thị Kim, Ấp 4, Xã Xuân Thới Sơn, Huyện Hóc Môn, TP. Hồ Chí Minh",
  },
  sameAs: ["https://zalo.me/0782088333"],
  certifications: ["QCVN 2:2021/BKHCN", "Tem hợp quy CR", "Nhựa ABS nguyên sinh", "Xốp EPS bên trong"],
};

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}
