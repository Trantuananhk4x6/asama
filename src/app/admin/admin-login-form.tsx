"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogOut } from "lucide-react";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }
      setKey("");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ xác thực.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border-2 border-ink bg-white p-8 shadow-hard-sm">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950 text-white">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-zinc-950">Đăng nhập Quản trị</h1>
          <p className="text-xs text-zinc-600">Khu vực quản trị nội bộ — Nón Bảo Hiểm Đồng Nai</p>
        </div>
      </div>

      {!configured ? (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          Máy chủ chưa cấu hình biến môi trường <code className="font-mono">ADMIN_API_KEY</code> hoặc{" "}
          <code className="font-mono">CMS_API_KEY</code>. Quyền truy cập quản trị đang tạm khóa.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-key-input" className="mb-1.5 block text-xs font-bold text-zinc-700">
              Khóa quản trị (Admin / CMS API Key)
            </label>
            <input
              id="admin-key-input"
              type="password"
              required
              autoComplete="current-password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Nhập khóa xác thực..."
              className="w-full rounded-xl border-2 border-ink px-3.5 py-2.5 text-sm text-zinc-950 focus:border-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            />
          </div>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-xl border-2 border-ink bg-zinc-950 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:opacity-60"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập vào CMS"}
          </button>
        </form>
      )}
    </div>
  );
}

export function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-ink bg-white px-3.5 py-2 text-xs font-bold text-zinc-950 transition-colors hover:bg-zinc-950 hover:text-white disabled:opacity-60"
    >
      <LogOut className="h-3.5 w-3.5" />
      {loading ? "Đang đăng xuất..." : "Đăng xuất"}
    </button>
  );
}
