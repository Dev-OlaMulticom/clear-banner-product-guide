import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Clock, ShieldCheck, Truck } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { WhatsappIcon } from "@/components/site/icons";
import { categories, products, waLink } from "@/lib/catalog";
import { seoMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    seoMeta({
      title: "Effer Comércio – Insumos industriais em Içara/SC",
      description:
        "A Effer Comércio é especializada na comercialização de uma ampla variedade de produtos indispensáveis para diversas aplicações. Distribuidora em Içara/SC desde 2008.",
      path: "/",
    }),
  component: Index,
});

function Index() {
  const featured = products.slice(0, 8);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy">
        <img
          src="/images/banner-effercomercio.jpg"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35"
        />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-widest text-navy-foreground/80">
            Distribuidora desde 2008
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight text-navy-foreground sm:text-5xl">
            Uma gama de produtos para sua Empresa
          </h1>
          <p className="mt-4 max-w-xl text-base text-navy-foreground/90 sm:text-lg">
            Mais de mil itens: fitas adesivas, abrasivos, adesivos, químicos e materiais de
            segurança do trabalho.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/produtos"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary-foreground px-6 py-3 text-sm font-semibold uppercase tracking-wider text-navy hover:bg-accent sm:w-auto"
            >
              Ver catálogo <ArrowRight className="size-4" />
            </Link>
            <a
              href={waLink("Olá! Gostaria de um orçamento.")}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-whatsapp px-6 py-3 text-sm font-semibold uppercase tracking-wider text-whatsapp-foreground sm:w-auto"
            >
              <WhatsappIcon className="size-5" /> Orçamento no WhatsApp
            </a>
          </div>
        </div>
      </section>
      <section className="border-b bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-3">
          {[
            { I: Truck, t: "Pronta entrega", d: "Estoque amplo em Içara/SC" },
            { I: ShieldCheck, t: "Qualidade", d: "Produtos de marcas reconhecidas" },
            { I: Clock, t: "Atendimento rápido", d: "Seg. a sex., 08h–18h" },
          ].map(({ I, t, d }) => (
            <div key={t} className="flex items-center gap-3">
              <I className="size-8 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-navy">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">Categorias em destaque</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.slice(0, 12).map((c) => (
            <Link
              key={c.slug}
              to="/produtos/$categoria"
              params={{ categoria: c.slug }}
              className="rounded-md border bg-card p-4 font-semibold text-navy transition-colors hover:border-primary hover:bg-accent"
            >
              {c.name}
              <span className="mt-1 block text-sm font-normal text-muted-foreground">
                {c.subs.length} subcategorias
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold sm:text-3xl">Produtos recomendados</h2>
          <Link to="/produtos" className="text-sm font-semibold text-primary hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
      <section className="mx-auto mt-10 max-w-7xl px-4">
        <div className="flex flex-col items-start justify-between gap-4 rounded-md bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-2xl font-bold text-primary-foreground">Precisa de uma cotação?</h2>
            <p className="mt-1 opacity-90">Fale direto com nossa equipe comercial pelo WhatsApp.</p>
          </div>
          <a
            href={waLink("Olá! Gostaria de uma cotação.")}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-md bg-whatsapp px-6 py-3 font-semibold uppercase tracking-wider text-whatsapp-foreground"
          >
            <WhatsappIcon className="size-5" /> (48) 99204.1379
          </a>
        </div>
      </section>
    </>
  );
}
