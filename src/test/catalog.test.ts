import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { categories, filterProducts, products } from "@/lib/catalog";

describe("imported WooCommerce catalog", () => {
  it("contains all published products with unique slugs and local images", () => {
    expect(products).toHaveLength(298);
    expect(new Set(products.map((product) => product.slug)).size).toBe(products.length);
    expect(products.some((product) => product.slug.includes("%"))).toBe(false);

    for (const product of products) {
      expect(product.image, `${product.slug} image`).toMatch(/^\/products\//);
      expect(product.description.length, `${product.slug} description`).toBeGreaterThan(0);
      expect(
        existsSync(path.join(process.cwd(), "public", product.image!)),
        `${product.slug} local image`,
      ).toBe(true);
    }
  });

  it("keeps every product category reference valid", () => {
    const categorySlugs = new Set(categories.map((category) => category.slug));
    const subcategorySlugs = new Set(
      categories.flatMap((category) => category.subs.map((sub) => sub.slug)),
    );

    for (const product of products) {
      expect(categorySlugs.has(product.category), `${product.slug} category`).toBe(true);
      if (product.sub)
        expect(subcategorySlugs.has(product.sub), `${product.slug} subcategory`).toBe(true);
    }
  });

  it("filters by category and search terms", () => {
    expect(filterProducts({ slug: "abracadeiras" }).length).toBeGreaterThan(0);
    expect(
      filterProducts({ q: "filme stretch" }).some((product) => product.slug === "filme-stretch"),
    ).toBe(true);
    expect(
      filterProducts({ q: "Lâmpada Avant" }).some((product) => product.slug === "lampada-led"),
    ).toBe(true);
  });
});
