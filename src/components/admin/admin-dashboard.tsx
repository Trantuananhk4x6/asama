"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Sparkles,
  Link2,
  Copy,
  Send,
  BarChart3,
  FileText,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import type { Post, Order } from "@/db/schema";
import { SITE_CONFIG, formatVND } from "@/lib/site-config";
import { ShimmerButton } from "@/components/ui/motion-kit";

export function AdminDashboard({
  initialPosts,
  initialOrders,
}: {
  initialPosts: Post[];
  initialOrders: Order[];
}) {
  const [postList, setPostList] = useState<Post[]>(initialPosts);
  const [creating, setCreating] = useState(false);

  // AI Draft Composer State
  const [title, setTitle] = useState(
    ""
  );
  const [slug, setSlug] = useState("");
  const [tldr, setTldr] = useState("");
  const [content, setContent] = useState("");

  // UTM Builder State
  const [utmPath, setUtmPath] = useState("/mu-bao-hiem/kinh-am");
  const [utmSource, setUtmSource] = useState("tiktok");
  const [utmMedium, setUtmMedium] = useState("social");
  const [utmCampaign, setUtmCampaign] = useState("thang12-mu-kinh-am");
  const [utmContent, setUtmContent] = useState("video-test-tem-cr");

  const generatedUtmUrl = `${SITE_CONFIG.url}${utmPath}?utm_source=${encodeURIComponent(
    utmSource
  )}&utm_medium=${encodeURIComponent(utmMedium)}&utm_campaign=${encodeURIComponent(
    utmCampaign
  )}&utm_content=${encodeURIComponent(utmContent)}`;

  // Compute Referral Chart Data from Turso orders
  const sourceMap: Record<string, { source: string; orders: number; revenue: number }> = {
    facebook: { source: "Facebook", orders: 0, revenue: 0 },
    tiktok: { source: "TikTok", orders: 0, revenue: 0 },
    shopee: { source: "Shopee", orders: 0, revenue: 0 },
    zalo: { source: "Zalo", orders: 0, revenue: 0 },
    direct: { source: "Direct/Organic", orders: 0, revenue: 0 },
  };
  for (const o of initialOrders) {
    const key = (o.utmSource || "direct").toLowerCase();
    if (!sourceMap[key]) sourceMap[key] = { source: key, orders: 0, revenue: 0 };
    sourceMap[key].orders += 1;
    sourceMap[key].revenue += o.totalAmount;
  }
  const chartData = Object.values(sourceMap);

  async function handleCreateAiDraft(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/cms/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          slug,
          category: "So sánh sản phẩm",
          tldr,
          content,
          faqs: [
            {
              q: "Mũ kính âm có nặng hơn mũ nửa đầu thường không?",
              a: "Mũ kính âm có thêm bộ kính nên nặng hơn mũ nửa đầu không kính một chút, đổi lại che nắng và bụi tiện hơn.",
            },
          ],
          itemList: [
            { name: "Mũ bảo hiểm kính âm", url: "/mu-bao-hiem/kinh-am" },
            { name: "Mũ bảo hiểm 3/4 đầu", url: "/mu-bao-hiem/ba-phan-tu" },
          ],
          internalLinks: [
            "/mu-bao-hiem/kinh-am",
            "/mu-bao-hiem/ba-phan-tu",
            "/blog/cam-nang-mu-bao-hiem",
          ],
          metaTitle: title.slice(0, 110),
          metaDescription: tldr.slice(0, 160),
          createdBy: "ai_agent",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Tạo bản nháp thất bại");
        return;
      }
      setPostList((prev) => [data.post, ...prev]);
      toast.success(data.message);
    } catch {
      toast.error("Lỗi kết nối API CMS");
    } finally {
      setCreating(false);
    }
  }

  async function updatePostStatus(id: number, status: "draft" | "pending_review" | "published") {
    try {
      const res = await fetch("/api/cms/posts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error();
      const { post } = await res.json();
      setPostList((prev) => prev.map((p) => (p.id === id ? post : p)));
      toast.success(
        status === "published"
          ? `Đã xuất bản bài viết (v${post.version})!`
          : `Đã chuyển về trạng thái ${status}`
      );
    } catch {
      toast.error("Không thể cập nhật trạng thái");
    }
  }

  return (
    <div className="space-y-10">
      {/* 1. AI DRAFT SUBMISSION & QUALITY GATE */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-red-600" />
            <h2 className="text-lg font-extrabold text-zinc-950">
              AI Agent Draft API Simulator (POST /api/cms/posts)
            </h2>
          </div>
          <p className="mb-4 text-xs text-zinc-500">
            AI Agent chỉ được phép tạo trạng thái <strong>draft</strong> hoặc{" "}
            <strong>pending_review</strong> sau khi vượt qua bộ kiểm tra tự động (độ dài, TL;DR, ≥2
            internal link, chống trùng lặp). Con người duyệt mới lên <strong>published</strong>.
          </p>

          <form onSubmit={handleCreateAiDraft} className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tiêu đề bài viết"
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-red-500"
            />
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="slug-url-khong-dau"
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 font-mono text-xs outline-none focus:border-red-500"
            />
            <textarea
              rows={2}
              value={tldr}
              onChange={(e) => setTldr(e.target.value)}
              placeholder="Đoạn tóm tắt TL;DR chuẩn GEO/AIO"
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-xs outline-none focus:border-red-500"
            />
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nội dung Markdown có ≥ 2 internal links"
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 font-mono text-xs outline-none focus:border-red-500"
            />
            <ShimmerButton type="submit" disabled={creating} className="w-full py-2.5 text-xs">
              <Send className="h-3.5 w-3.5" />
              {creating ? "Đang chấm điểm chất lượng..." : "Gửi AI Draft vào hàng chờ duyệt"}
            </ShimmerButton>
          </form>
        </div>

        {/* 2. UTM REFERRAL LINK BUILDER */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="mb-4 flex items-center gap-2">
            <Link2 className="h-5 w-5 text-red-600" />
            <h2 className="text-lg font-extrabold text-zinc-950">
              Trình tạo Link UTM (Facebook / TikTok / Shopee / Zalo)
            </h2>
          </div>
          <p className="mb-4 text-xs text-zinc-500">
            Chuẩn hóa tham số UTM cho toàn bộ link bio TikTok, bài đăng Facebook và mô tả video để
            đo chính xác chuyển đổi đơn hàng theo từng kênh.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-zinc-600">
                Trang đích (Landing / PDP)
              </label>
              <select
                value={utmPath}
                onChange={(e) => setUtmPath(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
              >
                <option value="/mu-bao-hiem/kinh-am">Danh mục: Kính âm</option>
                <option value="/mu-bao-hiem/ba-phan-tu">Danh mục: 3/4 đầu</option>
                <option value="/mu-bao-hiem/fullface">Danh mục: Fullface</option>
                <option value="/khu-vuc/bien-hoa">Local: Biên Hòa</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-zinc-600">utm_source</label>
              <select
                value={utmSource}
                onChange={(e) => setUtmSource(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
              >
                <option value="tiktok">tiktok</option>
                <option value="facebook">facebook</option>
                <option value="shopee">shopee</option>
                <option value="zalo">zalo</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-zinc-600">utm_medium</label>
              <select
                value={utmMedium}
                onChange={(e) => setUtmMedium(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
              >
                <option value="social">social</option>
                <option value="organic">organic</option>
                <option value="referral">referral</option>
                <option value="cpc">cpc</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-zinc-600">utm_campaign</label>
              <input
                type="text"
                value={utmCampaign}
                onChange={(e) => setUtmCampaign(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-zinc-600">utm_content</label>
              <input
                type="text"
                value={utmContent}
                onChange={(e) => setUtmContent(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-zinc-950 p-3.5 text-xs text-zinc-200">
            <p className="break-all font-mono text-[11px] text-emerald-400">{generatedUtmUrl}</p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(generatedUtmUrl);
                toast.success("Đã sao chép link UTM!");
              }}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-red-600 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Sao chép link gắn UTM
            </button>
          </div>
        </div>
      </section>

      {/* 3. HUMAN REVIEW QUEUE (CMS Posts Table) */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-red-600" />
          <h2 className="text-lg font-extrabold text-zinc-950">
            Hàng chờ duyệt bài & Quản lý phiên bản (Turso DB)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="py-2.5 pr-4">Bài viết</th>
                <th className="py-2.5 pr-4">Nguồn</th>
                <th className="py-2.5 pr-4">Điểm QC</th>
                <th className="py-2.5 pr-4">Trạng thái</th>
                <th className="py-2.5">Hành động biên tập</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {postList.map((post) => (
                <tr key={post.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-zinc-950">{post.title}</p>
                    <p className="font-mono text-[11px] text-zinc-400">
                      /blog/{post.slug} • v{post.version}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        post.createdBy === "ai_agent"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {post.createdBy === "ai_agent" ? "AI Agent" : "Biên tập viên"}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-bold text-zinc-900">{post.qualityScore}/100</td>
                  <td className="py-3 pr-4">
                    {post.status === "published" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" /> Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                        <Clock className="h-3 w-3" /> {post.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.status !== "published" ? (
                        <button
                          type="button"
                          onClick={() => updatePostStatus(post.id, "published")}
                          className="rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          Duyệt & Xuất bản
                        </button>
                      ) : (
                        <>
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 font-semibold text-zinc-700 hover:border-red-500"
                          >
                            Xem bài <ExternalLink className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => updatePostStatus(post.id, "draft")}
                            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                          >
                            Gỡ về Draft
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. UTM REFERRAL ANALYTICS CHART */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-red-600" />
            <h2 className="text-lg font-extrabold text-zinc-950">
              Đơn hàng & Báo giá theo nguồn Referral (UTM)
            </h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="source" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orders" name="Số đơn / Báo giá" fill="#dc2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-6">
          <h2 className="mb-4 text-lg font-extrabold text-zinc-950">
            Đơn hàng & Yêu cầu B2B gần nhất ({initialOrders.length})
          </h2>
          {initialOrders.length === 0 ? (
            <p className="py-12 text-center text-xs text-zinc-500">
              Chưa có đơn hàng nào. Thử thêm sản phẩm vào giỏ hoặc gửi báo giá B2B ngoài trang chủ
              kèm tham số <code className="rounded bg-zinc-100 px-1">?utm_source=tiktok</code> để
              thấy dữ liệu đổ về đây ngay lập tức!
            </p>
          ) : (
            <div className="space-y-2.5">
              {initialOrders.slice(0, 20).map((o) => (
                <div
                  key={o.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-zinc-950">
                      #{o.id} {o.customerName} — {o.phone}
                    </p>
                    <p className="text-zinc-500">
                      Loại: <strong>{o.orderType}</strong> • Nguồn:{" "}
                      <strong className="text-red-600">{o.utmSource || "direct"}</strong>
                    </p>
                    <ul className="mt-1.5 space-y-0.5 text-zinc-800">
                      {orderItems(o.itemsJson).map((it, i) => (
                        <li key={i}>{it.qty} × {it.name} <span className="text-zinc-500">({it.sku})</span></li>
                      ))}
                    </ul>
                    {o.address && <p className="mt-1 text-zinc-600">Giao: {o.address}</p>}
                    {o.note && <p className="mt-1 text-zinc-600">Ghi chú: {o.note}</p>}
                  </div>
                  <span className="font-extrabold text-zinc-950">{o.totalAmount > 0 ? formatVND(o.totalAmount) : "Chờ báo giá"}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function orderItems(json: string): { sku: string; name: string; qty: number }[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
