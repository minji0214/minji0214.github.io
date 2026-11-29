import { getRelativeLocaleUrl } from "astro:i18n";
import type { Locale } from "./ui";

export function localeFromPath(pathname: string): Locale {
	return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ko";
}

export function localePath(locale: Locale, path = ""): string {
	return getRelativeLocaleUrl(locale, `${path.replace(/^\/+|\/+$/g, "")}/`);
}

export function postSlug(slug: string): string {
	return slug.replace(/^en\//, "");
}

export function postPath(locale: Locale, slug: string): string {
	return localePath(locale, `blog/${postSlug(slug)}`);
}

export function formatDate(date: Date, locale: Locale): string {
	return date.toLocaleDateString(locale === "en" ? "en-US" : "ko-KR", {
		year: "numeric",
		month: "long",
		day: "numeric",
		timeZone: "Asia/Seoul",
	});
}

export type LanguageUrls = Partial<Record<Locale, string>>;
