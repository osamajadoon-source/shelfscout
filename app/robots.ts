import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/config";

export const dynamic = "force-static";

/**
 * Allow all search and AI-answer crawlers (being cited by ChatGPT, Perplexity, Claude and
 * Google AI Overviews is a goal). Only /api/ and parameterised search results are disallowed. Never block /_next/ (Google needs
 * the JS/CSS to render).
 * To opt out of AI *training* while keeping AI search, add Disallow rules for GPTBot,
 * Google-Extended, CCBot and ClaudeBot here; OAI-SearchBot, PerplexityBot and Claude-SearchBot stay allowed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/search?"] },
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "Google-Extended", "Applebot-Extended", "Bingbot"],
        allow: "/",
        disallow: ["/api/", "/search?"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
