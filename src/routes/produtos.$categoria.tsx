import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { Catalog } from "@/components/site/Catalog";
import { findCategoryOrSub } from "@/lib/catalog";
import { seoMeta } from "@/lib/seo";

export const Route = createFileRoute("/produtos/$categoria")({
  validateSearch: z.object({ page: z.number().optional(), sort: z.string().optional() }),
  loader: ({ params }) => {
    const f = findCategoryOrSub(params.categoria);
    if (!f) throw notFound();
    return {
      name: f.sub?.name ?? f.category.name,
      path: `/produtos/${params.categoria}`,
    };
  },
  head: ({ loaderData }) =>
    seoMeta({
      title: `${loaderData?.name ?? "Categoria"} – Effer Comércio`,
      description: `Produtos de ${loaderData?.name ?? "categoria"} na Effer Comércio em Içara/SC. Consulte disponibilidade e solicite uma cotação.`,
      path: loaderData?.path ?? "/produtos",
    }),
  errorComponent: () => <p className="p-10 text-center">Erro ao carregar.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Categoria não encontrada.</p>,
  component: CategoryProductsPage,
});

function CategoryProductsPage() {
  const s = Route.useSearch();
  const { categoria } = Route.useParams();
  return <Catalog slug={categoria} {...s} />;
}
