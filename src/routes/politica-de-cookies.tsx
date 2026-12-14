import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
export const Route = createFileRoute("/politica-de-cookies")({
  head: () => ({ meta: [{ title: "Política de cookies – Effer Comércio" }, { name: "description", content: "Política de cookies da Effer Comércio." }, { property: "og:title", content: "Política de cookies – Effer Comércio" }, { property: "og:description", content: "Política de cookies da Effer Comércio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: () => (<><PageHero title="Política de cookies" crumb="Política de cookies" /><div className="mx-auto max-w-3xl px-4 py-10 text-lg leading-relaxed"><p>Utilizamos cookies estritamente necessários para o funcionamento do site e para lembrar os itens do seu pedido. Você pode gerenciar os cookies nas configurações do seu navegador.</p><p className="mt-6 text-sm text-muted-foreground">Data da última atualização: 14/08/2023</p></div></>),
});
