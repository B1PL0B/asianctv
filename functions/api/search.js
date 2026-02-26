export async function onRequest(context) {
    const url = new URL(context.request.url);
    const keyword = url.searchParams.get('keyword');

    if (!keyword) {
        return new Response(JSON.stringify({ error: 'Missing keyword parameter' }), { status: 400 });
    }

    const targetUrl = `https://asianctv.pages.dev/search?type=movies&keyword=${encodeURIComponent(keyword)}`;

    try {
        const rawRes = await fetch(targetUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            }
        });

        if (!rawRes.ok) {
            return new Response(JSON.stringify({ error: 'Failed to fetch upstream search' }), { status: rawRes.status });
        }

        const html = await rawRes.text();
        const results = [];

        const blockMatch = html.match(/<ul[^>]*class="[^"]*list-episode-item[^"]*"[^>]*>([\s\S]*?)<\/ul>/);
        if (blockMatch && blockMatch[1]) {
            const itemsHtml = blockMatch[1];
            const liMatches = itemsHtml.match(/<li[\s\S]*?<\/li>/g);
            if (liMatches) {
                for (const li of liMatches) {
                    const lRef = li.match(/href="([^"]+)"/);
                    const iRef = li.match(/data-original="([^"]+)"/);
                    const tRef = li.match(/<h3 class="title"[^>]*>([^<]+)<\/h3>/);
                    const timeRef = li.match(/<span class="time">([^<]+)<\/span>/);

                    if (lRef && tRef) {
                        let linkSlug = lRef[1].replace(/-episode-\d+\.html$/, '').replace(/^\//, '');
                        if (linkSlug.startsWith('drama-detail/')) {
                            linkSlug = linkSlug.replace('drama-detail/', '');
                        }

                        results.push({
                            link: `/drama-detail/${linkSlug}?v=1`,
                            title: tRef[1],
                            image: iRef ? iRef[1] : null,
                            time: timeRef ? timeRef[1] : null
                        });
                    }
                }
            }
        }

        return new Response(JSON.stringify({ success: true, data: results }), {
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
