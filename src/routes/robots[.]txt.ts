import { createAPIFileRoute } from "@tanstack/react-start/api";
import { generateRobotsTxt } from "@/lib/seo";

export const APIRoute = createAPIFileRoute("/robots.txt")({
  GET: async ({ request }) => {
    // Get base URL from request
    const url = new URL(request.url);
    const baseUrl = `${url.protocol}//${url.host}`;

    // Generate robots.txt
    const robotsTxt = generateRobotsTxt(baseUrl);

    // Return text response
    return new Response(robotsTxt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  },
});
