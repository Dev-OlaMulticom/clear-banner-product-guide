import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHero } from "@/components/site/PageHero";
import { Social } from "@/components/site/Social";
import { WhatsappIcon } from "@/components/site/icons";
import { CONTACT, waLink } from "@/lib/catalog";
import { getContactChallenge, sendContactMessage } from "@/lib/contact.functions";
import { contactSubmissionSchema } from "@/lib/contact-schema";
import { seoMeta } from "@/lib/seo";

export const Route = createFileRoute("/contato")({
  loader: () => getContactChallenge(),
  head: () =>
    seoMeta({
      title: "Contato – Effer Comércio em Içara/SC",
      description:
        "Fale com a Effer Comercio Ltda Me. Endereço: SC-443 - Pres. Vargas, Içara - SC, 88820-000. Atendimento por WhatsApp, telefone e e-mail.",
      path: "/contato",
    }),
  component: Contact,
});
function Contact() {
  const loaderChallenge = Route.useLoaderData();
  const [challenge, setChallenge] = useState(loaderChallenge);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [answer, setAnswer] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setChallenge(loaderChallenge);
  }, [loaderChallenge]);

  async function refreshChallenge() {
    try {
      setChallenge(await getContactChallenge());
      setAnswer("");
    } catch {
      toast.error("Não foi possível gerar uma nova verificação. Recarregue a página.");
    }
  }

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = contactSubmissionSchema.safeParse({
      email,
      message: msg,
      challengeToken: challenge.token,
      challengeAnswer: answer,
      honeypot,
    });

    if (!parsed.success) {
      toast.error("Revise o e-mail, a mensagem e a verificação anti-spam.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await sendContactMessage({ data: parsed.data });

      if (result.ok) {
        toast.success("Mensagem enviada com sucesso!");
        setEmail("");
        setMsg("");
        setHoneypot("");
      } else {
        toast.error(result.message);
      }

      await refreshChallenge();
    } catch {
      toast.error("Não foi possível enviar sua mensagem. Tente novamente ou use o WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <PageHero title="Entre em contato" crumb="Contato" />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-md border p-5">
          <MapPin className="size-6 text-primary" />
          <h2 className="mt-2 font-bold">Endereço</h2>
          <p className="mt-1">{CONTACT.address}</p>
        </div>
        <div className="rounded-md border p-5">
          <Phone className="size-6 text-primary" />
          <h2 className="mt-2 font-bold">Telefone</h2>
          <p className="mt-1">Fixo {CONTACT.phoneDisplay}</p>
          <a
            className="font-semibold text-primary"
            href={waLink("Olá!")}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp {CONTACT.phoneDisplay}
          </a>
        </div>
        <div className="rounded-md border p-5">
          <Mail className="size-6 text-primary" />
          <h2 className="mt-2 font-bold">E-mail</h2>
          <a className="block break-all" href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
          <a className="block break-all" href={`mailto:${CONTACT.emailComercial}`}>
            {CONTACT.emailComercial}
          </a>
        </div>
        <div className="rounded-md border p-5">
          <h2 className="font-bold">Social</h2>
          <Social className="-ml-2 mt-2" />
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-2">
        <iframe
          title="Mapa Effer Comércio"
          loading="lazy"
          className="h-72 w-full rounded-md border sm:h-96"
          src="https://maps.google.com/maps?q=Effer%20Comercio%20Ltda%20Me%20Icara%20SC&z=15&output=embed"
        />
        <form className="space-y-4" onSubmit={submitForm}>
          <h2 className="text-2xl font-bold">Deixe uma mensagem para nós</h2>
          <label className="block">
            <span className="font-semibold">Mensagem</span>
            <textarea
              value={msg}
              onChange={(event) => setMsg(event.target.value)}
              rows={6}
              maxLength={4000}
              required
              disabled={isSubmitting}
              className="mt-1 w-full rounded-md border p-3 text-base"
            />
          </label>
          <label className="block">
            <span className="font-semibold">E-mail</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              required
              disabled={isSubmitting}
              className="mt-1 w-full rounded-md border p-3 text-base"
            />
          </label>
          <div
            aria-hidden="true"
            className="absolute -left-[10000px] h-px w-px overflow-hidden opacity-0"
          >
            <label>
              <span>Empresa</span>
              <input
                type="text"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
                autoComplete="off"
                tabIndex={-1}
              />
            </label>
          </div>
          <label className="block">
            <span className="font-semibold">
              Verificação anti-spam: quanto é {challenge.a} {challenge.operation} {challenge.b}?
            </span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={answer}
              onChange={(event) => setAnswer(event.target.value.replace(/\D/g, "").slice(0, 3))}
              required
              disabled={isSubmitting}
              className="mt-1 w-full max-w-40 rounded-md border p-3 text-base"
            />
          </label>
          <p className="text-sm text-muted-foreground">
            Esta verificação ajuda a reduzir envios automáticos. Se preferir, você também pode
            continuar pelo WhatsApp.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold uppercase tracking-wider text-primary-foreground hover:bg-navy disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
            >
              <Mail className="size-5" />
              {isSubmitting ? "Enviando..." : "Enviar e-mail"}
            </button>
            <a
              href={waLink(`${msg || "Olá!"}\n\nE-mail: ${email || "não informado"}`)}
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-md border border-primary px-6 py-3 font-semibold uppercase tracking-wider text-primary hover:bg-primary hover:text-primary-foreground sm:w-auto"
            >
              <WhatsappIcon className="size-5" />
              Usar WhatsApp
            </a>
          </div>
        </form>
      </section>
    </>
  );
}
