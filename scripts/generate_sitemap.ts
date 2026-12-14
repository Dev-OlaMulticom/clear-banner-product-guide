import { writeFileSync } from "node:fs";
import { SITE_URL } from "../src/lib/business";
import { categories, products } from "../src/lib/catalog";

const staticPaths = [
  "/",
  "/sobre-nos",
  "/produtos",
  "/contato",
  "/politica-de-privacidade",
  "/politica-de-cookies",
];

const categoryPaths = categories.flatMap((category) => [
  `/produtos/${category.slug}`,
  ...category.subs.map((sub) => `/produtos/${sub.slug}`),
]);
const productPaths = products.map((product) => `/produto/${product.slug}`);
const paths = [...new Set([...staticPaths, ...categoryPaths, ...productPaths])];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map((path) => {
    const url = encodeURI(`${SITE_URL}${path}`);
    return `  <url><loc>${url}</loc></url>`;
  })
  .join("\n")}
</urlset>
`;

writeFileSync("public/sitemap.xml", xml);
console.log(`sitemap.xml generated with ${paths.length} URLs`);
