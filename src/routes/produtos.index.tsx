import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { seoMeta } from "@/lib/seo";

export const Route = createFileRoute("/produtos/")({
  validateSearch: z.object({
    q: z.string().optional(),
    page: z.number().optional(),
    sort: z.string().optional(),
  }),
  head: () =>
    seoMeta({
      title: "Produtos – Effer Comércio",
      description:
        "Catálogo completo da Effer Comércio em Içara/SC: abrasivos, adesivos, fitas, químicos, EPIs e insumos industriais para diversas aplicações.",
      path: "/produtos",
    }),
  component: ProductsIndexPage,
});

function ProductsIndexPage() {
  const s = Route.useSearch();
  return <Catalog {...s} />;
}
