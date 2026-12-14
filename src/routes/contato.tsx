import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/site/PageHero";
import { Social } from "@/components/site/Social";
import { WhatsappIcon } from "@/components/site/icons";
import { CONTACT, waLink } from "@/lib/catalog";

export const Route = createFileRoute("/contato")({
  head: () => ({ meta: [{ title: "Contato – Effer Comércio" }, { name: "description", content: "Fale com a Effer Comércio por WhatsApp, telefone ou e-mail. SC-443, Içara/SC." }, { property: "og:title", content: "Contato – Effer Comércio" }, { property: "og:description", content: "Fale com a Effer Comércio por WhatsApp, telefone ou e-mail. SC-443, Içara/SC." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Contact,
});
function Contact() {
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  return (
    <>
      <PageHero title="Entre em contato" crumb="Contato" />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border p-5"><MapPin className="size-6 text-primary" /><h2 className="mt-2 font-bold">Endereço</h2><p className="mt-1">{CONTACT.address}</p></div>
        <div className="rounded-md border p-5"><Phone className="size-6 text-primary" /><h2 className="mt-2 font-bold">Telefone</h2><p className="mt-1">Fixo {CONTACT.phoneDisplay}</p><a className="font-semibold text-primary" href={waLink("Olá!")} target="_blank" rel="noreferrer">WhatsApp {CONTACT.phoneDisplay}</a></div>
        <div className="rounded-md border p-5"><Mail className="size-6 text-primary" /><h2 className="mt-2 font-bold">E-mail</h2><a className="block break-all" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a className="block break-all" href={`mailto:${CONTACT.emailComercial}`}>{CONTACT.emailComercial}</a></div>
        <div className="rounded-md border p-5"><h2 className="font-bold">Social</h2><Social className="-ml-2 mt-2" /></div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-2">
        <iframe title="Mapa Effer Comércio" loading="lazy" className="h-96 w-full rounded-md border" src="https://maps.google.com/maps?q=Effer%20Comercio%20Ltda%20Me%20Icara%20SC&z=15&output=embed" />
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email) || msg.trim().length < 5) { toast.error("Informe um e-mail válido e sua mensagem."); return; } window.open(waLink(`${msg}\n\nE-mail: ${email}`), "_blank"); toast.success("Mensagem pronta para envio!"); setMsg(""); }}>
          <h2 className="text-2xl font-bold">Deixe uma mensagem para nós</h2>
          <label className="block"><span className="font-semibold">Mensagem</span><textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={6} className="mt-1 w-full rounded-md border p-3 text-base" /></label>
          <label className="block"><span className="font-semibold">E-mail</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border p-3 text-base" /></label>
          <button className="flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold uppercase tracking-wider text-primary-foreground hover:bg-navy"><WhatsappIcon className="size-5" />Enviar mensagem</button>
        </form>
      </section>
    </>
  );
}
