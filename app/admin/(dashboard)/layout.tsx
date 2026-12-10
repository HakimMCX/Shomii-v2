import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth";
import { getNewMessageCount } from "@/lib/data/admin";

// Admin pages depend on the signed-in user and must never be cached.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdminPage();
  const newMessages = await getNewMessageCount().catch(() => 0);

  return (
    <AdminShell email={session.email} name={session.fullName} newMessages={newMessages}>
      {children}
    </AdminShell>
  );
}
