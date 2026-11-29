export const locales = ["ko", "en"] as const;
export type Locale = (typeof locales)[number];

export const ui = {
	ko: {
		siteDescription: "MingBlog - FE개발자의 블로그",
		recentPosts: "최근 글",
		viewAll: "전체보기 →",
		allTags: "전체",
		articles: "기술과 경험을 기록합니다",
		contents: "목차",
		noHeadings: "목차가 없습니다",
		language: "언어 선택",
	},
	en: {
		siteDescription: "MingBlog — frontend engineering, product development, and personal reflections",
		recentPosts: "Recent posts",
		viewAll: "View all →",
		allTags: "All",
		articles: "Articles & stories",
		contents: "On this page",
		noHeadings: "No headings found",
		language: "Choose language",
	},
} as const;

const englishTags: Record<string, string> = {
	"주간회고": "Weekly reflections",
	"스타트업": "Startup",
	"로그인": "Authentication",
	"카카오": "Kakao",
};

export function tagLabel(tag: string, locale: Locale): string {
	return locale === "en" ? englishTags[tag] ?? tag : tag;
}
