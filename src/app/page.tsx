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
    sort?: string;
    search?: string;
    wishlist?: string;
    shared?: string;
  }>;
}) {
  const sp = await searchParams;
  const hasFilter = Boolean(
    sp.category || sp.occasion || sp.delivery || sp.sort || sp.search
  );
  const [products, allProducts] = await Promise.all([
    listProducts({
      category: sp.category,
      occasion: sp.occasion,
      delivery: sp.delivery,
      sort: sp.sort,
      search: sp.search,
    }),
    hasFilter ? listProducts() : Promise.resolve(null),
  ]);

  const sharedSlugs = sp.shared
    ? sp.shared
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <HomeClient
      initialProducts={products}
      catalogProducts={allProducts ?? products}
      initialCategory={sp.category || "all"}
      initialOccasion={sp.occasion || "all"}
      initialDelivery={sp.delivery || "all"}
      initialSort={sp.sort || "featured"}
      initialSearch={sp.search || ""}
      initialWishlistOnly={sp.wishlist === "1"}
      initialSharedSlugs={sharedSlugs}
    />
  );
}
