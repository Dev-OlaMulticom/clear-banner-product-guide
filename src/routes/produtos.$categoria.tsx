import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { findCategoryOrSub } from "@/lib/catalog";

export const Route = createFileRoute("/produtos/$categoria")({
  validateSearch: z.object({ page: z.number().optional(), sort: z.string().optional() }),
  loader: ({ params }) => { const f = findCategoryOrSub(params.categoria); if (!f) throw notFound(); return { name: f.sub?.name ?? f.category.name }; },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.name ?? "Categoria"} – Effer Comércio` }, { name: "description", content: `Produtos de ${loaderData?.name ?? "categoria"} na Effer Comércio.` }, { property: "og:title", content: `${loaderData?.name ?? "Categoria"} – Effer Comércio` }, { property: "og:description", content: "Catálogo Effer Comércio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  errorComponent: () => <p className="p-10 text-center">Erro ao carregar.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Categoria não encontrada.</p>,
  component: () => { const s = Route.useSearch(); const { categoria } = Route.useParams(); return <Catalog slug={categoria} {...s} />; },
});
