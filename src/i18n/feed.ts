import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE_TITLE } from "../consts";
import { ui, type Locale } from "./ui";
import { localePath, postPath } from "./utils";

export async function createFeed(locale: Locale, site: URL) {
	const posts = await getCollection("blog", ({ data }) => data.lang === locale);
	return rss({
		title: SITE_TITLE,
		description: ui[locale].siteDescription,
		site: new URL(localePath(locale), site),
		customData: `<language>${locale}</language>`,
		items: posts
			.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
			.map((post) => ({ ...post.data, link: postPath(locale, post.slug) })),
	});
}
