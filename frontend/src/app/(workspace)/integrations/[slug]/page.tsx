import Link from "next/link";
import { getIntegrationBySlug, INTEGRATIONS_CATALOG } from "@/lib/integrations-catalog";
import { IntegrationDetailView } from "@/components/workspace/IntegrationDetailView";

export function generateStaticParams() {
  return INTEGRATIONS_CATALOG.map((item) => ({ slug: item.slug }));
}

export default async function IntegrationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const integration = getIntegrationBySlug(slug);

  if (!integration) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <h1 className="text-xl font-semibold text-white">Connector not found</h1>
        <p className="mt-2 text-sm text-[#9CA3AF]">
          The requested integration slug does not exist in the demo catalog.
        </p>
        <Link
          href="/integrations"
          className="mt-5 inline-block rounded-lg bg-[#7C4DFF] px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Connectors
        </Link>
      </div>
    );
  }

  return <IntegrationDetailView integration={integration} />;
}
