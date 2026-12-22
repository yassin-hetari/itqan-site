import { getAdminSession } from "@/lib/auth";
import { getSettings, listRequests } from "@/lib/data";
import { RequestsManager } from "@/components/admin/RequestsManager";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const session = await getAdminSession();
  const [settings, requests] = await Promise.all([
    getSettings(),
    listRequests(session?.accessToken),
  ]);

  return (
    <RequestsManager
      initialRequests={requests}
      businessName={settings.businessName}
      businessWhatsapp={settings.whatsapp}
    />
  );
}
