import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";

export const Route = createFileRoute("/produtos/")({
  validateSearch: z.object({ q: z.string().optional(), page: z.number().optional(), sort: z.string().optional() }),
  head: () => ({ meta: [{ title: "Produtos – Effer Comércio" }, { name: "description", content: "Catálogo completo de insumos industriais: abrasivos, adesivos, fitas, químicos e EPIs." }, { property: "og:title", content: "Produtos – Effer Comércio" }, { property: "og:description", content: "Catálogo completo de insumos industriais: abrasivos, adesivos, fitas, químicos e EPIs." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => { const s = Route.useSearch(); return <Catalog {...s} />; },
});
