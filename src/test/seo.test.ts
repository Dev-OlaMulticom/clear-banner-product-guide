import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { BUSINESS, SITE_URL } from "@/lib/business";
import { DEFAULT_DESCRIPTION, businessJsonLd, seoMeta } from "@/lib/seo";

describe("SEO and local business metadata", () => {
  it("uses the provided business description, legal name, address and coordinates", () => {
    expect(BUSINESS.description).toBe(
      "A Effer Comércio é especializada na comercialização de uma ampla variedade de produtos indispensáveis para diversas aplicações.",
    );
    expect(BUSINESS.legalName).toBe("Effer Comercio Ltda Me");
    expect(BUSINESS.address).toBe("SC-443 - Pres. Vargas, Içara - SC, 88820-000");
    expect(BUSINESS.latitude).toBeCloseTo(-28.680279);
    expect(BUSINESS.longitude).toBeCloseTo(-49.318269);
    expect(DEFAULT_DESCRIPTION).toContain(BUSINESS.description);
  });

  it("builds canonical, Open Graph and Twitter metadata", () => {
    const head = seoMeta({
      title: "Produtos – Effer Comércio",
      description: "Catálogo completo da Effer Comércio.",
      path: "/produtos",
    });

    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/produtos` });
    expect(head.meta).toContainEqual({
      property: "og:url",
      content: `${SITE_URL}/produtos`,
    });
    expect(head.meta).toContainEqual({
      name: "twitter:card",
      content: "summary_large_image",
    });
    expect(head.meta.some((tag) => tag.property === "og:image")).toBe(true);
  });

  it("exposes local business and website structured data", () => {
    const json = JSON.stringify(businessJsonLd);
    expect(json).toContain(BUSINESS.legalName);
    expect(json).toContain("GeoCoordinates");
    expect(json).toContain("SearchAction");
    expect(json).toContain(BUSINESS.postalCode);
  });

  it("ships robots.txt and a generated sitemap", () => {
    expect(readFileSync("public/robots.txt", "utf8")).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(existsSync("public/sitemap.xml")).toBe(true);
    expect(readFileSync("public/sitemap.xml", "utf8")).toContain(`${SITE_URL}/produtos`);
  });
});
