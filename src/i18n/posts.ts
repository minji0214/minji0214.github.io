import { getCollection, type CollectionEntry } from "astro:content";
import { locales, type Locale } from "./ui";
import { postPath, postSlug, type LanguageUrls } from "./utils";

export interface PostPageProps {
	post: CollectionEntry<"blog">;
	alternates: LanguageUrls;
}

export async function getPostPaths(locale: Locale) {
	const posts = await getCollection("blog");
	const available = new Set(posts.map((post) => `${post.data.lang}:${postSlug(post.slug)}`));
	return posts.filter((post) => post.data.lang === locale).map((post) => {
		const slug = postSlug(post.slug);
		const alternates: LanguageUrls = Object.fromEntries(
			locales
				.filter((language) => available.has(`${language}:${slug}`))
				.map((language) => [language, postPath(language, slug)])
		);
		return { params: { slug }, props: { post, alternates } };
	});
}
