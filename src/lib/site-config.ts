export const SITE_CONFIG = {
  name: "Mũ Bảo Hiểm Đồng Nai",
  shortName: "Mũ Bảo Hiểm Đồng Nai",
  /** Đơn vị sản xuất & nhận đơn: mọi liên hệ, form và đơn hàng chuyển về xưởng này. */
  supplier: { name: "Mũ Bảo Hiểm Đồng Nai", url: process.env.NEXT_PUBLIC_SITE_URL || "https://xuongsanxuatmubaohiem.vn" },
  legalName: "Mũ Bảo Hiểm Đồng Nai",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://xuongsanxuatmubaohiem.vn",
  tagline: "Mũ Bảo Hiểm Chuẩn QCVN, Giao Toàn Quốc",
  description:
    "Mũ bảo hiểm Đồng Nai: mũ bảo hiểm nhựa ABS nguyên sinh, tem CR chuẩn QCVN 2:2021, giao toàn quốc. Đồng hành cùng doanh nghiệp, nhận in theo yêu cầu.",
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
    street: "D2A-35 Khu Mahattan, Vinhomes Grand Park",
    district: "Phường Long Bình",
    city: "TP. Hồ Chí Minh",
    country: "VN",
    full: "D2A-35 Khu Mahattan, Vinhomes Grand Park, phường Long Bình, TP. HCM",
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
