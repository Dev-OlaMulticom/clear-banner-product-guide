import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/site/PageHero";
import { ProductCard, ProductImage } from "@/components/site/ProductCard";
import { WhatsappIcon } from "@/components/site/icons";
import { useCart } from "@/lib/cart";
import { getCategory, getProduct, products, waLink } from "@/lib/catalog";
import { seoMeta } from "@/lib/seo";

export const Route = createFileRoute("/produto/$slug")({
  loader: ({ params }) => {
    const p = getProduct(params.slug);
    if (!p) throw notFound();
    return {
      name: p.name,
      description: p.description,
      image: p.image,
      path: `/produto/${params.slug}`,
    };
  },
  head: ({ loaderData }) =>
    seoMeta({
      title: `${loaderData?.name ?? "Produto"} – Effer Comércio`,
      description: `${loaderData?.description ?? "Produto Effer"} Consulte disponibilidade na Effer Comércio em Içara/SC.`,
      path: loaderData?.path ?? "/produtos",
      type: "product",
      image: loaderData?.image,
    }),
  errorComponent: () => <p className="p-10 text-center">Erro ao carregar.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Produto não encontrado.</p>,
  component: ProductPage,
});
function ProductPage() {
  const { slug } = Route.useParams();
  const p = getProduct(slug);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  if (!p) return null;
  const cat = getCategory(p.category);
  const related = products
    .filter((x) => x.category === p.category && x.slug !== p.slug)
    .slice(0, 4);
  return (
    <>
      <PageHero title={p.name} crumb="Produto" />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:grid-cols-2">
        <div className="rounded-md border p-4">
          <ProductImage product={p} />
        </div>
        <div>
          {cat && (
            <Link
              to="/produtos/$categoria"
              params={{ categoria: cat.slug }}
              className="text-sm font-semibold uppercase tracking-wider text-primary"
            >
              {cat.name}
            </Link>
          )}
          <h2 className="mt-2 text-3xl font-bold">{p.name}</h2>
          <p className="mt-4 text-lg leading-relaxed">{p.description}</p>
          <div className="mt-6 flex items-center gap-2">
            <span className="font-semibold">Quantidade</span>
            <button
              aria-label="Diminuir"
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="grid size-10 place-items-center rounded border"
            >
              <Minus className="size-4" />
            </button>
            <span className="w-10 text-center text-lg font-semibold">{qty}</span>
            <button
              aria-label="Aumentar"
              onClick={() => setQty(qty + 1)}
              className="grid size-10 place-items-center rounded border"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => {
                add(p, qty);
                toast.success("Adicionado ao pedido");
              }}
              className="rounded-md bg-primary px-6 py-3 font-semibold uppercase tracking-wider text-primary-foreground hover:bg-navy"
            >
              Adicionar ao carrinho
            </button>
            <a
              href={waLink(`Olá! Gostaria de uma cotação de ${qty}x ${p.name}.`)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-md bg-whatsapp px-6 py-3 font-semibold uppercase tracking-wider text-whatsapp-foreground"
            >
              <WhatsappIcon className="size-5" />
              Pedir cotação
            </a>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-bold">Produtos relacionados</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.slug} product={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
