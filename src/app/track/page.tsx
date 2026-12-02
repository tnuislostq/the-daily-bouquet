import { TrackClient } from "@/components/TrackClient";

export const dynamic = "force-dynamic";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const sp = await searchParams;
  return <TrackClient initialOrderNumber={sp.order || "EP-2026-1042"} />;
}
