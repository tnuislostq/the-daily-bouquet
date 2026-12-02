import { HomeClient } from "@/components/HomeClient";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    occasion?: string;
    delivery?: string;
    search?: string;
  }>;
}) {
  const sp = await searchParams;
  const products = await listProducts({
    category: sp.category,
    occasion: sp.occasion,
    delivery: sp.delivery,
    search: sp.search,
  });

  return (
    <HomeClient
      initialProducts={products}
      initialCategory={sp.category || "all"}
      initialOccasion={sp.occasion || "all"}
      initialDelivery={sp.delivery || "all"}
      initialSearch={sp.search || ""}
    />
  );
}
