import type { APIRoute } from "astro";
import { getPostPaths } from "../i18n/posts";
import { locales } from "../i18n/ui";
import { localePath } from "../i18n/utils";

export const GET: APIRoute = async ({ site }) => {
	const absolute = (path: string) => new URL(path, site).href;
	const entries: string[] = [];
	for (const locale of locales) {
		for (const path of ["", "blog"]) {
			const alternates = locales.map((language) =>
				`<xhtml:link rel="alternate" hreflang="${language}" href="${absolute(localePath(language, path))}" />`
			).join("");
			entries.push(`<url><loc>${absolute(localePath(locale, path))}</loc>${alternates}</url>`);
		}
		for (const { props } of await getPostPaths(locale)) {
			const { post, alternates } = props;
			const lastMod = (post.data.updatedDate ?? post.data.pubDate).toISOString();
			const links = Object.entries(alternates).map(([language, path]) =>
				`<xhtml:link rel="alternate" hreflang="${language}" href="${absolute(path)}" />`
			).join("");
			entries.push(`<url><loc>${absolute(alternates[locale]!)}</loc><lastmod>${lastMod}</lastmod>${links}</url>`);
		}
	}
	for (const path of ["/about/", "/resume/"]) {
		entries.push(`<url><loc>${absolute(path)}</loc></url>`);
	}
	return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>`, { headers: { "Content-Type": "application/xml" } });
};
