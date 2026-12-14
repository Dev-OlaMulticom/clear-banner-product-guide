import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone, Star } from "lucide-react";
import { CONTACT, waLink } from "@/lib/catalog";
import { Social } from "./Social";
import { WhatsappIcon } from "./icons";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <img
            src="/images/logo-effer.png"
            alt="Effer Comércio"
            loading="lazy"
            className="h-16 w-auto"
          />
          <p className="mt-4 text-sm text-muted-foreground">
            Distribuidora de insumos industriais desde 2008.
          </p>
        </div>
        <nav aria-label="Rodapé">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Navegação</h2>
          <ul className="space-y-2 text-sm font-medium">
            <li>
              <Link to="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li>
              <Link to="/sobre-nos" className="hover:text-primary">
                Sobre nós
              </Link>
            </li>
            <li>
              <Link to="/produtos" className="hover:text-primary">
                Produtos
              </Link>
            </li>
            <li>
              <Link to="/contato" className="hover:text-primary">
                Contato
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Fale conosco</h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a
                href={waLink("Olá! Vim pelo site da Effer.")}
                target="_blank"
                rel="noreferrer"
                className="flex gap-2 font-semibold hover:text-primary"
              >
                <WhatsappIcon className="size-4 shrink-0" />
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-2">
              <Phone className="size-4 shrink-0" />
              {CONTACT.phoneDisplay}
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex gap-2 hover:text-primary">
                <Mail className="size-4 shrink-0" />
                {CONTACT.email}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider">Atendimento</h2>
          <ul className="space-y-2.5 text-sm">
            <li className="flex gap-2">
              <Clock className="size-4 shrink-0" />
              {CONTACT.hours}
            </li>
            <li className="flex gap-2">
              <MapPin className="size-4 shrink-0" />
              {CONTACT.address}
            </li>
          </ul>
          <p className="mt-4 text-sm font-semibold">Confira nossas redes sociais</p>
          <Social className="-ml-2 mt-1" />
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Sua opinião ajuda a Effer Comércio a melhorar.
          </p>
          <a
            href={CONTACT.googleReviewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-navy"
          >
            <Star className="size-4" aria-hidden />
            Deixe um comentário
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-4 border-t px-4 py-4 text-xs font-semibold uppercase tracking-wider text-primary md:justify-end">
        <Link to="/politica-de-privacidade" className="hover:underline">
          Política de privacidade
        </Link>
        <span aria-hidden>|</span>
        <Link to="/politica-de-cookies" className="hover:underline">
          Política de cookies
        </Link>
      </div>
      <div className="bg-navy py-4 text-center text-xs font-semibold uppercase tracking-widest text-navy-foreground">
        Todos os direitos reservados a Effer Comércio
      </div>
    </footer>
  );
}

export function WhatsappFab() {
  return (
    <a
      href={waLink("Olá! Vim pelo site da Effer e gostaria de um orçamento.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Fale conosco no WhatsApp"
      className="fixed bottom-4 right-4 z-50 grid size-12 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg transition-transform hover:scale-105 sm:bottom-5 sm:right-5 sm:size-14"
    >
      <WhatsappIcon className="size-6 sm:size-7" />
    </a>
  );
}
