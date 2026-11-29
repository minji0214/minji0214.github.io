import type { APIRoute } from "astro";
import { createFeed } from "../../i18n/feed";

export const GET: APIRoute = ({ site }) => createFeed("en", site!);
