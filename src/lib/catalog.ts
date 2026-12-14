import toolbox from "@/assets/p-toolbox.jpg.asset.json";
import zip from "@/assets/p-zip.jpg.asset.json";
import glue from "@/assets/p-glue.jpg.asset.json";
import stretch from "@/assets/p-stretch.jpg.asset.json";
import tape from "@/assets/p-tape.jpg.asset.json";
import glove from "@/assets/p-glove.jpg.asset.json";
import disc from "@/assets/p-disc.jpg.asset.json";

export const CONTACT = {
  email: "contato@effercomercio.com.br",
  emailComercial: "comercial@effercomercio.com.br",
  phoneDisplay: "(48) 99204.1379",
  whatsapp: "5548992041379",
  address: "SC-443 – Pres. Vargas, Içara – SC, 88820-000",
  hours: "Segunda a sexta, 08h–12h e 13h–18h",
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
  linkedin: "https://www.linkedin.com/",
};

export const waLink = (text: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

export type Category = { name: string; slug: string; subs: { name: string; slug: string }[] };

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const raw: [string, string[]][] = [
  ["Abraçadeiras", ["Abraçadeira de aço", "Abraçadeira nylon"]],
  ["Aplicadores", ["Aplicador de fita", "Aplicador de filme strech", "Aplicador de PU sachê", "Aplicador de espuma expansiva", "Aplicador de cola quente", "Aplicador de silicone"]],
  ["Químicos", ["Álcool 70", "Álcool isopropílico", "Querosene", "Aguarras", "Thinner"]],
  ["Espuma", ["Espuma expansiva para pistola", "Espuma manual", "Limpador de espuma"]],
  ["Cinta e Selos", ["Cinta phoenix azul", "Cinta pet 16 mm", "Cinta pet 13 mm", "Esticador", "Selador", "Fivelas plásticas", "Selo 16 mm", "Selo 13 mm"]],
  ["Fitilho", ["Fitilho F-20", "Fitilho F-10", "Fitilho torcido"]],
  ["Cremes", ["Creme luvex especial", "Sabonete esfoliante", "Protetor solar fator 30", "Protetor solar fator 70"]],
  ["Adesivos", ["Adesivo instantâneo gel", "Adesivo araldite", "Adesivo instantaneo ultrarapido", "Kit mdf"]],
  ["Cordas", ["Corda pet"]],
  ["Massas", ["Massa acrílica para madeira"]],
  ["Abrasivos", ["Correias", "Disco hookit", "Lixa metro", "Lixa ferro", "Disco flap", "Lixa esponja", "Lima", "Escova de aço", "Disco segmentado", "Disco turbo", "Disco contínuo"]],
  ["Embalagem", ["Filme stretch", "Fitas adesivas"]],
  ["Segurança do trabalho", ["Abafadores", "Luvas", "Calçados"]],
  ["Ferramentas", ["Caixas de ferramentas"]],
];

export const categories: Category[] = raw.map(([name, subs]) => ({
  name,
  slug: slugify(name),
  subs: subs.map((s) => ({ name: s, slug: slugify(s) })),
}));

export type Product = {
  slug: string;
  name: string;
  category: string; // category slug
  sub: string; // subcategory slug
  image: string | null;
  description: string;
  featured?: boolean;
  order: number;
};

const p = (order: number, name: string, category: string, sub: string, image: string | null, description: string, featured = false): Product => ({
  order, name, slug: slugify(name), category, sub, image, description, featured,
});

export const products: Product[] = [
  p(1, 'Caixa de ferramentas 19" c/ trava', "ferramentas", "caixas-de-ferramentas", toolbox.url, "Caixa organizadora com bandeja removível, travas metálicas e alça reforçada. Ideal para oficinas e manutenção.", true),
  p(2, "Abafador ARK 17db CA 37918", "seguranca-do-trabalho", "abafadores", null, "Protetor auricular tipo concha com atenuação de 17 dB. Possui CA 37918."),
  p(3, "Abafador Plasticor super max 24DB", "seguranca-do-trabalho", "abafadores", null, "Protetor auricular tipo concha com alta atenuação, 24 dB, haste ajustável."),
  p(4, "Abafador pompe muffler 21DB", "seguranca-do-trabalho", "abafadores", null, "Abafador confortável com almofadas macias e atenuação de 21 dB."),
  p(5, "Abraçadeira com rosca sem fim", "abracadeiras", "abracadeira-de-aco", null, "Abraçadeira metálica com rosca sem fim para fixação de mangueiras e tubos."),
  ...["2,5 x 100", "2,5 x 150", "2,5 x 200", "3,6 x 200", "4,8 x 280", "4,8 x 300"].map((m, i) =>
    p(6 + i, `Abraçadeira de nylon ${m} mm`, "abracadeiras", "abracadeira-nylon", zip.url, `Abraçadeira de nylon ${m} mm, alta resistência à tração. Pacote com 100 unidades.`, i === 0)),
  p(12, "Adesivo instantâneo gel", "adesivos", "adesivo-instantaneo-gel", glue.url, "Adesivo instantâneo em gel, não escorre. Ideal para superfícies verticais.", true),
  p(13, "Adesivo instantâneo ultrarrápido 100g", "adesivos", "adesivo-instantaneo-ultrarapido", glue.url, "Cola instantânea de secagem ultrarrápida, embalagem de 100 g."),
  p(14, "Adesivo instantâneo ultrarrápido 20g", "adesivos", "adesivo-instantaneo-ultrarapido", glue.url, "Cola instantânea de secagem ultrarrápida, embalagem de 20 g."),
  p(15, "Adesivo kit mdf", "adesivos", "kit-mdf", glue.url, "Kit com adesivo e ativador para colagem rápida de MDF e madeira."),
  p(16, "Botina de elástico c/ bico", "seguranca-do-trabalho", "calcados", null, "Botina de segurança em couro com elástico lateral e biqueira."),
  p(17, "Filme Stretch 50cm", "embalagem", "filme-stretch", stretch.url, "Filme stretch transparente de 50 cm para paletização e proteção de cargas.", true),
  p(18, "Fitas adesivas", "embalagem", "fitas-adesivas", tape.url, "Fitas adesivas transparentes para fechamento de caixas e uso geral.", true),
  p(19, "Fixa Espelho", "adesivos", "adesivo-araldite", null, "Adesivo selante para fixação de espelhos sem danificar o verso."),
  p(20, "Luva neoprex CA 15685", "seguranca-do-trabalho", "luvas", glove.url, "Luva de neoprene e látex resistente a produtos químicos. CA 15685.", true),
  p(21, "Disco hookit 125mm", "abrasivos", "disco-hookit", disc.url, "Disco de lixa com sistema hookit (velcro), diversas granulações.", true),
];

export const getCategory = (slug: string) =>
  categories.find((c) => c.slug === slug) ?? null;

export const findCategoryOrSub = (slug: string) => {
  for (const c of categories) {
    if (c.slug === slug) return { category: c, sub: null };
    const sub = c.subs.find((s) => s.slug === slug);
    if (sub) return { category: c, sub };
  }
  return null;
};

export const getProduct = (slug: string) => products.find((x) => x.slug === slug) ?? null;

export type Sort = "padrao" | "nome" | "recentes";

export function filterProducts(opts: { slug?: string; q?: string; sort?: Sort }) {
  let list = products;
  if (opts.slug) {
    const found = findCategoryOrSub(opts.slug);
    list = found?.sub ? list.filter((x) => x.sub === found.sub.slug) : list.filter((x) => x.category === opts.slug);
  }
  if (opts.q) {
    const q = slugify(opts.q);
    list = list.filter((x) => x.slug.includes(q));
  }
  const sorted = [...list];
  if (opts.sort === "nome") sorted.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  else if (opts.sort === "recentes") sorted.sort((a, b) => b.order - a.order);
  else sorted.sort((a, b) => a.order - b.order);
  return sorted;
}

export const PAGE_SIZE = 9;
