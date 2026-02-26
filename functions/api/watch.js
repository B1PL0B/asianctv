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
            // 404 or other errors might just mean we couldn't proxy
            return new Response(JSON.stringify({ error: 'Failed to fetch upstream watch page' }), { status: rawRes.status });
        }

        const html = await rawRes.text();
        const data = {};

        // Use external embed api
        const slug = path.replace(/^\//, '').replace(/\.html$/, '');
        data.embedUrl = `https://stream.shion.workers.dev/${slug}`;

        // Download links
        const dlBlockMatch = html.match(/<div class="block download">([\s\S]*?)<\/div>/);
        data.downloads = [];
        if (dlBlockMatch && dlBlockMatch[1]) {
            const dlMatches = dlBlockMatch[1].match(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g);
            if (dlMatches) {
                for (const dlHtml of dlMatches) {
                    const lRef = dlHtml.match(/href="([^"]+)"/);
                    const tRef = dlHtml.match(/<a[^>]*>([\s\S]*?)<\/a>/);
                    if (lRef && tRef) {
                        data.downloads.push({
                            link: lRef[1],
                            title: tRef[1].replace(/<\/?[^>]+(>|$)/g, "").trim()
                        });
                    }
                }
            }
        }

        // Title
        const titleMatch = html.match(/<h1>([^<]+)<\/h1>/);
        if (titleMatch) data.title = titleMatch[1].trim();

        // List of other episodes
        const epsBlockMatch = html.match(/<ul class="list-episode-item-2 all-episode">([\s\S]*?)<\/ul>/);
        data.episodes = [];
        if (epsBlockMatch && epsBlockMatch[1]) {
            const epMatches = epsBlockMatch[1].match(/<a href="([^"]+)"[^>]*>[\s\S]*?<h3[^>]*>([^<]+)<\/h3>[\s\S]*?<\/a>/g);
            if (epMatches) {
                for (const epHtml of epMatches) {
                    const link = epHtml.match(/href="([^"]+)"/);
                    const exTitle = epHtml.match(/<h3[^>]*>([^<]+)<\/h3>/);
                    if (link && exTitle) {
                        data.episodes.push({
                            link: link[1],
                            title: exTitle[1].trim()
                        });
                    }
                }
            }
        }


        return new Response(JSON.stringify({ success: true, data }), {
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
