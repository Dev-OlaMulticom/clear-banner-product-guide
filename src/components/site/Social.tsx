import { CONTACT } from "@/lib/catalog";
import { FacebookIcon, InstagramIcon, LinkedinIcon } from "./icons";

export function Social({ className = "" }: { className?: string }) {
  const items = [
    { href: CONTACT.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: CONTACT.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: CONTACT.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  ];
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {items.map(({ href, label, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
          className="grid size-9 place-items-center rounded-md text-primary transition-colors hover:bg-accent">
          <Icon className="size-4" />
        </a>
      ))}
    </div>
  );
}
