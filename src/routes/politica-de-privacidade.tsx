import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { seoMeta } from "@/lib/seo";
export const Route = createFileRoute("/politica-de-privacidade")({
  head: () =>
    seoMeta({
      title: "Política de privacidade – Effer Comércio",
      description:
        "Política de privacidade da Effer Comércio: uso de dados pessoais, atendimento comercial e proteção conforme a LGPD.",
      path: "/politica-de-privacidade",
    }),
  component: () => (
    <>
      <PageHero title="Política de privacidade" crumb="Política de privacidade" />
      <div className="mx-auto max-w-3xl px-4 py-10 text-lg leading-relaxed">
        <p>
          Esta política descreve como a Effer Comércio coleta, utiliza e protege os dados pessoais
          de seus clientes, em conformidade com a Lei Geral de Proteção de Dados (LGPD – Lei nº
          13.709/2018). Os dados informados em formulários e pedidos são usados exclusivamente para
          atendimento comercial e não são vendidos a terceiros. Fica eleito o foro da Comarca de
          Criciúma-SC.
        </p>
        <p className="mt-6 text-sm text-muted-foreground">Data da última atualização: 14/08/2023</p>
      </div>
    </>
  ),
});
