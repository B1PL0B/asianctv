export async function onRequest(context) {
    const url = new URL(context.request.url);
    const path = url.searchParams.get('path');

    if (!path) {
        return new Response(JSON.stringify({ error: 'Missing path parameter' }), { status: 400 });
    }

    const targetUrl = `https://asianctv.pages.dev${path}`;

    try {
        const rawRes = await fetch(targetUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            }
        });

        if (!rawRes.ok) {
            return new Response(JSON.stringify({ error: 'Failed to fetch upstream details' }), { status: rawRes.status });
        }

        const html = await rawRes.text();
        const details = {};

        // Extract basic information using simple regex as we did in home.js
        const titleMatch = html.match(/<h1>([^<]+)<\/h1>/);
        if (titleMatch) details.title = titleMatch[1].trim();

        const imgMatch = html.match(/<div class="img">\s*<img[^>]*src="([^"]+)"/i);
        if (imgMatch) details.image = imgMatch[1];

        const descMatch = html.match(/<span>Description:<\/span>\s*<\/p>\s*<p>([\s\S]*?)<\/p>/i);
        if (descMatch) details.description = descMatch[1].trim();

        // Extract info list (Country, Status, Release Year, etc.)
        const infoSection = html.match(/<div class="info">([\s\S]*?)<div class="tags">/i) || html.match(/<div class="info">([\s\S]*?)<\/div>/i);
        details.info = [];
        if (infoSection) {
            const infoMatch = infoSection[1].match(/<p>\s*<span>[^<]*<\/span>[\s\S]*?<\/p>/gi);
            if (infoMatch) {
                for (const info of infoMatch) {
                    // Strip tags and clean whitespace
                    const cleanText = info.replace(/<\/?[^>]+(>|$)/g, "").replace(/\s+/g, " ").trim();
                    if (cleanText && !cleanText.toLowerCase().includes("description:")) {
                        details.info.push(cleanText);
                    }
                }
            }
        }

        // Extract Episodes list
        const epBlockMatch = html.match(/<ul class="list-episode-item-2 all-episode">([\s\S]*?)<\/ul>/);
        details.episodes = [];
        if (epBlockMatch && epBlockMatch[1]) {
            const epMatches = epBlockMatch[1].match(/<a href="([^"]+)"[^>]*>[\s\S]*?<h3[^>]*>([^<]+)<\/h3>[\s\S]*?<\/a>/g);
            if (epMatches) {
                for (const epHtml of epMatches) {
                    const link = epHtml.match(/href="([^"]+)"/);
                    const exTitle = epHtml.match(/<h3[^>]*>([^<]+)<\/h3>/);
                    if (link && exTitle) {
                        details.episodes.push({
                            link: link[1],
                            title: exTitle[1].trim()
                        });
                    }
                }
            }
        }

        return new Response(JSON.stringify({ success: true, data: details }), {
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600'
            }
        });

    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
