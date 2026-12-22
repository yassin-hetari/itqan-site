import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getActiveDataProvider, getSettings, listRequests } from "@/lib/data";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [settings, requests] = await Promise.all([
    getSettings(),
    listRequests(session.accessToken),
  ]);
  const newRequestsCount = requests.filter((r) => r.status === "جديد").length;

  return (
    <AdminShell
      businessName={settings.businessName}
      adminEmail={session.email}
      dataProvider={getActiveDataProvider()}
      newRequestsCount={newRequestsCount}
    >
      {children}
    </AdminShell>
  );
}
