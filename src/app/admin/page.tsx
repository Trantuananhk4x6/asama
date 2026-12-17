import type { Metadata } from "next";
import { cookies } from "next/headers";
import { desc } from "drizzle-orm";
import { db, ensureDatabaseReady } from "@/db";
import { posts, orders } from "@/db/schema";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import {
  ADMIN_SESSION_COOKIE,
  getAdminApiKey,
  verifyAdminSessionToken,
} from "@/lib/security";
import { AdminLoginForm, AdminLogoutButton } from "./admin-login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản trị nội dung & đơn hàng",
  description: "Trang quản trị nội bộ của Nón Bảo Hiểm Đồng Nai.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const isAuthenticated = await verifyAdminSessionToken(sessionToken);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <AdminLoginForm configured={Boolean(getAdminApiKey())} />
      </div>
    );
  }

  await ensureDatabaseReady();

  const [allPosts, allOrders] = await Promise.all([
    db.select().from(posts).orderBy(desc(posts.id)),
    db.select().from(orders).orderBy(desc(orders.id)).limit(50),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">
            Headless CMS (Turso) + AI Draft Gate + UTM Attribution
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-zinc-950">
            Trung tâm Quản trị Nội dung & Đo lường Tăng trưởng
          </h1>
        </div>
        <AdminLogoutButton />
      </header>
      <AdminDashboard initialPosts={allPosts} initialOrders={allOrders} />
    </div>
  );
}
