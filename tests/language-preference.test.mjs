import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const component = readFileSync(
	new URL("../src/components/LanguagePreference.astro", import.meta.url),
	"utf8",
);
const script = component.match(/<script\b[^>]*>([\s\S]*?)<\/script>/)[1];

function visit({
	path = "/",
	languages = ["en-US"],
	language = "en-US",
	saved = null,
	storageBlocked = false,
	alternates = { ko: "/", en: "/en/" },
} = {}) {
	const result = { redirect: null, cleanedUrl: null, saved };
	const href = new URL(path, "https://minji0214.github.io").href;
	runInNewContext(script, {
		URL,
		languageUrls: alternates,
		navigator: { languages, language },
		window: {
			location: { href, replace: (target) => { result.redirect = target; } },
			localStorage: {
				getItem() {
					if (storageBlocked) throw new Error("Storage blocked");
					return result.saved;
				},
				setItem(key, value) {
					if (storageBlocked) throw new Error("Storage blocked");
					result.saved = value;
				},
			},
			history: {
				state: null,
				replaceState: (_state, _title, target) => { result.cleanedUrl = target; },
			},
		},
	});
	return result;
}

test("first English-language visit opens the English homepage", () => {
	assert.equal(visit().redirect, "https://minji0214.github.io/en/");
});

test("first Korean-language visit stays on the Korean homepage", () => {
	assert.equal(visit({ languages: ["ko-KR", "en-US"] }).redirect, null);
});

test("uses the first supported browser language, with English as fallback", () => {
	assert.equal(visit({ languages: ["de-DE", "ko-KR", "en-US"] }).redirect, null);
	assert.equal(visit({ languages: ["fr-FR"] }).redirect, "https://minji0214.github.io/en/");
	assert.equal(visit({ languages: [], language: "ko-KR" }).redirect, null);
});

test("an explicitly English URL stays English without a saved choice", () => {
	assert.equal(visit({ path: "/en/", languages: ["ko-KR"] }).redirect, null);
});

test("manual choice is saved and its query parameter is cleaned up", () => {
	const result = visit({ path: "/?lang=ko&utm_source=test#section" });
	assert.equal(result.saved, "ko");
	assert.equal(result.redirect, null);
	assert.equal(result.cleanedUrl, "https://minji0214.github.io/?utm_source=test#section");
});

test("a new manual choice overrides the saved choice", () => {
	const result = visit({ path: "/en/?lang=en", saved: "ko", languages: ["ko-KR"] });
	assert.equal(result.saved, "en");
	assert.equal(result.redirect, null);
});

test("saved Korean choice overrides an English browser and URL", () => {
	assert.equal(visit({ path: "/en/", saved: "ko" }).redirect, "https://minji0214.github.io/");
});

test("saved English choice opens the matching article and keeps query and hash", () => {
	const result = visit({
		path: "/blog/example/?utm_source=test#heading-2",
		saved: "en",
		alternates: { ko: "/blog/example/", en: "/en/blog/example/" },
	});
	assert.equal(result.redirect, "https://minji0214.github.io/en/blog/example/?utm_source=test#heading-2");
	assert.equal(visit({
		path: "/en/blog/example/?utm_source=test#heading-2",
		saved: "en",
		alternates: { ko: "/blog/example/", en: "/en/blog/example/" },
	}).redirect, null);
});

test("unavailable translations do not send the reader to a missing page", () => {
	assert.equal(visit({ alternates: { ko: "/" } }).redirect, null);
});

test("blocked storage allows browser detection and manual Korean selection", () => {
	assert.equal(visit({ storageBlocked: true }).redirect, "https://minji0214.github.io/en/");
	const result = visit({ path: "/?lang=ko", storageBlocked: true });
	assert.equal(result.redirect, null);
	assert.equal(result.cleanedUrl, "https://minji0214.github.io/");
});

test("invalid stored and requested languages are ignored", () => {
	assert.equal(visit({ saved: "invalid", path: "/?lang=invalid" }).redirect,
		"https://minji0214.github.io/en/?lang=invalid");
});

test("alternate metadata cannot redirect to another origin", () => {
	assert.equal(visit({ alternates: { en: "https://example.com/en/" } }).redirect, null);
});
