
type Lead = {
  id: number;
  type: string;
  name: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  note?: string | null;
  items: unknown;
  total: number;
  source?: string | null;
  campaign?: string | null;
  createdAt: string;
};

/**
 * Chuyển đơn / form liên hệ về hệ thống của ASAMA (đơn vị xử lý đơn).
 * Cấu hình: ASAMA_LEAD_WEBHOOK_URL (bắt buộc để chuyển), ASAMA_LEAD_WEBHOOK_TOKEN (tùy chọn, gửi dạng Bearer).
 * Không bao giờ làm hỏng việc đặt hàng nếu webhook lỗi: đơn vẫn được lưu trong DB và hiện ở trang admin.
 */
export async function forwardLeadToSupplier(lead: Lead): Promise<void> {
  const url = process.env.ASAMA_LEAD_WEBHOOK_URL?.trim();
  if (!url || !/^https:\/\//i.test(url)) return;
  const token = process.env.ASAMA_LEAD_WEBHOOK_TOKEN?.trim();
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ site: "nonbaohiemdongnai", ...lead }),
      signal: ctrl.signal,
    });
    clearTimeout(t);
  } catch {
    // bỏ qua: đơn đã được lưu cục bộ
  }
}
