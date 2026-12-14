import {
  generatedCategories,
  generatedProducts,
  type GeneratedCategory,
  type GeneratedProduct,
} from "./catalog.generated";
import { BUSINESS } from "./business";

export const CONTACT = {
  email: BUSINESS.email,
  emailComercial: BUSINESS.emailComercial,
  phoneDisplay: BUSINESS.phoneDisplay,
  whatsapp: BUSINESS.whatsapp,
  address: BUSINESS.address,
  hours: BUSINESS.hours,
  facebook: BUSINESS.facebook,
  instagram: BUSINESS.instagram,
  googleReviewUrl: BUSINESS.googleReviewUrl,
};

export const waLink = (text: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export type Category = GeneratedCategory;
export type Product = GeneratedProduct;

export const categories: Category[] = generatedCategories;
export const products: Product[] = generatedProducts;

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug) ?? null;

export const findCategoryOrSub = (slug: string) => {
  for (const c of categories) {
    if (c.slug === slug) return { category: c, sub: null };
    const sub = c.subs.find((s) => s.slug === slug);
    if (sub) return { category: c, sub };
  }
  return null;
};

export const getProduct = (slug: string) => products.find((x) => x.slug === slug) ?? null;

export type Sort = "padrao" | "nome" | "recentes";

export function filterProducts(opts: { slug?: string; q?: string; sort?: Sort }) {
  let list = products;
  if (opts.slug) {
    const found = findCategoryOrSub(opts.slug);
    list = found?.sub
      ? list.filter((x) => x.sub === found.sub.slug)
      : list.filter((x) => x.category === opts.slug);
  }
  if (opts.q) {
    const q = slugify(opts.q);
    list = list.filter((x) => x.slug.includes(q) || slugify(x.name).includes(q));
  }
  const sorted = [...list];
  if (opts.sort === "nome") sorted.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  else if (opts.sort === "recentes") sorted.sort((a, b) => b.order - a.order);
  else sorted.sort((a, b) => a.order - b.order);
  return sorted;
}

export const PAGE_SIZE = 9;
