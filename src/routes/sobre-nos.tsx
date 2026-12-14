import { createFileRoute } from "@tanstack/react-router";
import facade from "@/assets/facade.jpg.asset.json";
import { PageHero } from "@/components/site/PageHero";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CONTACT } from "@/lib/catalog";

export const Route = createFileRoute("/sobre-nos")({
  head: () => ({ meta: [{ title: "Sobre nós – Effer Comércio" }, { name: "description", content: "Desde 2008 a Effer Comércio oferece mais de mil itens essenciais para indústrias e empresas." }, { property: "og:title", content: "Sobre nós – Effer Comércio" }, { property: "og:description", content: "Desde 2008 a Effer Comércio oferece mais de mil itens essenciais para indústrias e empresas." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: About,
});
const items = [
  ["Fitas adesivas e fitas crepe", "Utilizadas para fixação e proteção em diversas situações, tanto em ambientes domésticos como industriais."],
  ["Plástico bolha", "Empregado como material de proteção e embalagem para evitar danos em produtos sensíveis."],
  ["Silicones e selantes PU", "Essenciais em trabalhos de vedação e fixação em construção civil e indústria."],
  ["Discos de lixa hookit e lixas folha e cinta", "Utilizados em trabalhos de lixamento em diversos materiais."],
  ["Materiais de segurança do trabalho", "Produtos como luvas, óculos de proteção, capacetes e outros equipamentos para garantir a segurança dos trabalhadores."],
] as const;
function About() {
  return (
    <>
      <PageHero title="Sobre nós" crumb="Sobre nós" />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold">Uma gama de produtos para sua Empresa</h2>
          <p className="mt-4 text-lg leading-relaxed">A empresa Effer Comércio iniciou suas atividades em 2008, fabricando estopa. Desde então, sua linha de produtos cresceu exponencialmente, contando atualmente com mais de mil itens essenciais para diversas aplicações. Seu catálogo diversificado inclui fitas adesivas, fitas-crepe, plástico bolha, silicones, selantes PU, discos de lixa hookit, lixas folha e cintas para madeira e vidro, além de materiais de segurança do trabalho.</p>
        </div>
        <img src={facade.url} alt="Fachada da Effer Comércio em Içara/SC" className="w-full rounded-md object-cover" />
      </section>
      <section className="bg-surface"><div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[2fr_1fr]">
        <div>
          <h2 className="text-2xl font-bold">O que nós fazemos</h2>
          <p className="mt-2 text-muted-foreground">Entre os produtos oferecidos pela Effer, destacam-se:</p>
          <Accordion type="single" collapsible defaultValue="0" className="mt-4 rounded-md border bg-card px-4">
            {items.map(([t, d], i) => (<AccordionItem key={t} value={String(i)}><AccordionTrigger className="text-base font-semibold text-navy">{t}</AccordionTrigger><AccordionContent className="text-base">{d}</AccordionContent></AccordionItem>))}
          </Accordion>
        </div>
        <div className="rounded-md border bg-card p-6">
          <h2 className="text-xl font-bold">Nosso atendimento</h2>
          <dl className="mt-4 space-y-3"><div><dt className="font-semibold">Horário</dt><dd>{CONTACT.hours}</dd></div><div><dt className="font-semibold">Endereço</dt><dd>{CONTACT.address}</dd></div><div><dt className="font-semibold">Telefone</dt><dd>{CONTACT.phoneDisplay}</dd></div></dl>
        </div>
      </div></section>
    </>
  );
}
