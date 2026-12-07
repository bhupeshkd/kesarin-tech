import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "BhuvTek Admin Dashboard",
  description: "Manage BhuvTek Technologies website content and leads.",
  robots: { index: false, follow: false },
};

/**
 * Server-side authorization gate for every /admin route.
 * The Proxy redirects signed-out users first; this layout re-verifies the
 * session with getUser() so a stale/forged cookie can never reach the UI.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return <AdminShell userEmail={user.email ?? "Admin"}>{children}</AdminShell>;
}
