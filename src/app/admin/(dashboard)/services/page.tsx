import { getAdminSession } from "@/lib/auth";
import { listServices } from "@/lib/data";
import { ServicesManager } from "@/components/admin/ServicesManager";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const session = await getAdminSession();
  const services = await listServices({
    onlyActive: false,
    accessToken: session?.accessToken,
  });
  return <ServicesManager initialServices={services} />;
}
