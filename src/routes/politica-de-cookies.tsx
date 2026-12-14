import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { seoMeta } from "@/lib/seo";
export const Route = createFileRoute("/politica-de-cookies")({
  head: () =>
    seoMeta({
      title: "Política de cookies – Effer Comércio",
      description:
        "Política de cookies da Effer Comércio: cookies necessários para funcionamento do site e gerenciamento do pedido.",
      path: "/politica-de-cookies",
    }),
  component: () => (
    <>
      <PageHero title="Política de cookies" crumb="Política de cookies" />
      <div className="mx-auto max-w-3xl px-4 py-10 text-lg leading-relaxed">
        <p>
          Utilizamos cookies estritamente necessários para o funcionamento do site e para lembrar os
          itens do seu pedido. Você pode gerenciar os cookies nas configurações do seu navegador.
        </p>
        <p className="mt-6 text-sm text-muted-foreground">Data da última atualização: 14/08/2023</p>
      </div>
    </>
  ),
});
