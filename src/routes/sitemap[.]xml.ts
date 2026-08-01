import { createAPIFileRoute } from "@tanstack/react-start/api";
import { generateSitemap } from "@/lib/seo";

export const APIRoute = createAPIFileRoute("/sitemap.xml")({
  GET: async ({ request }) => {
    // Get base URL from request
    const url = new URL(request.url);
    const baseUrl = `${url.protocol}//${url.host}`;

    // Generate sitemap
    const sitemap = await generateSitemap(baseUrl);

    // Return XML response
    return new Response(sitemap, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  },
});
