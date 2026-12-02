import { INITIAL_PRODUCTS } from "@/lib/catalog";
import type { Product } from "@/types/shop";

export async function listProducts(filters?: {
  category?: string;
  occasion?: string;
  delivery?: string;
  search?: string;
  featured?: boolean;
  sort?: string;
}): Promise<Product[]> {
  let products = [...INITIAL_PRODUCTS];

  if (filters?.category && filters.category !== "all") {
    products = products.filter((p) => p.category === filters.category);
  }
  if (filters?.occasion && filters.occasion !== "all") {
    products = products.filter((p) =>
      p.occasions.includes(filters.occasion as Product["occasions"][number])
    );
  }
  if (filters?.delivery && filters.delivery !== "all") {
    products = products.filter((p) =>
      p.deliveryTags.includes(filters.delivery as Product["deliveryTags"][number])
    );
  }
  if (filters?.featured) {
    products = products.filter((p) => p.featured);
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.occasions.some((o) => o.toLowerCase().includes(q))
    );
  }

  switch (filters?.sort) {
    case "price-asc":
      products.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      products.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      products.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
      );
      break;
    default:
      products.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          b.reviewCount - a.reviewCount
      );
      break;
  }

  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return INITIAL_PRODUCTS.find((p) => p.slug === slug) ?? null;
}
