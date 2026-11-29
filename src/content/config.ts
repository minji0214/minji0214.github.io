import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
	type: "content",
	// Type-check frontmatter using a schema
	schema: z.object({
		title: z.string(),
		lang: z.enum(["ko", "en"]).default("ko"),
		description: z.string(),
		// Transform string to Date object
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		tags: z.array(z.string()).optional().default([]),
	}),
});

export const collections = { blog };
