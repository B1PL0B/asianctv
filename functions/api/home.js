export async function onRequest(context) {
    const parsedUrl = new URL(context.request.url);
    const offset = parseInt(parsedUrl.searchParams.get('offset') || '0', 10);
    const limit = parseInt(parsedUrl.searchParams.get('limit') || '20', 10);
    const url = 'https://asianctv.pages.dev/recently-added';

    const HEADERS = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Upgrade-Insecure-Requests': '1',
        'Cache-Control': 'max-age=0',
    };

    try {
        let cookies = '';

        // For page 2+, we need a real session cookie from the site.
        // Fetch page 1 first to harvest whatever cookies are set, then replay them.
        if (offset > 0) {
            const seedRes = await fetch('https://asianctv.pages.dev/recently-added', {
                redirect: 'follow',
                headers: HEADERS,
            });
            const setCookie = seedRes.headers.get('set-cookie');
            if (setCookie) {
                // Extract name=value pairs from the Set-Cookie header(s)
                cookies = setCookie.split(',').map(c => c.split(';')[0].trim()).join('; ');
            }
        }

        const bustUrl = `${url}?_t=${Date.now()}`;
        const rawRes = await fetch(bustUrl, {
            redirect: 'follow',
            headers: {
                ...HEADERS,
                ...(offset > 0 ? {
                    'Referer': 'https://asianctv.pages.dev/recently-added',
                    'Cookie': cookies,
                } : {}),
            }
        });

        if (!rawRes.ok) {
            return new Response(JSON.stringify({ error: 'Failed to fetch upstream', status: rawRes.status, url }), { status: rawRes.status });
        }


        // Since we're in a Cloudflare Worker, we can use HTMLRewriter
        const results = [];
        let currentItem = {};

        class ListEpisodeItemHandler {
            element(element) {
                // Just acknowledging we hit an element in the target list
            }
        }

        class LinkHandler {
            element(element) {
                const href = element.getAttribute('href');
                if (href && href.startsWith('/')) {
                    currentItem.link = href;
                }
            }
        }

        class ImageHandler {
            element(element) {
                currentItem.image = element.getAttribute('data-original') || element.getAttribute('src');
                currentItem.title = element.getAttribute('alt');
            }
        }

        class TitleHandler {
            text(text) {
                if (text.text.trim()) {
                    currentItem.title = text.text.trim();
                }
            }
        }

        class TypeHandler {
            text(text) {
                if (text.text.trim()) {
                    currentItem.type = text.text.trim();
                }
            }
        }

        class TimeHandler {
            text(text) {
                if (text.text.trim()) {
                    currentItem.time = text.text.trim();
                }
            }
        }

        class EpHandler {
            text(text) {
                if (text.text.trim()) {
                    currentItem.ep = text.text.trim();
                }
            }
        }

        class ItemEndHandler {
            element(element) {
                if (currentItem.link && currentItem.title) {
                    results.push({ ...currentItem });
                }
                currentItem = {}; // reset for next list item
            }
        }

        // The raw stream gets passed through HTMLRewriter
        const rewriter = new HTMLRewriter()
            .on('.list-episode-item li', new ItemEndHandler()) // Triggers on every completely parsed li. Wait, HTMLRewriter element() triggers on OPEN tag.
            // We must hook into specific selectors inside the li relative to the root stream
            .on('.list-episode-item li a', new LinkHandler())
            .on('.list-episode-item li img', new ImageHandler())
            .on('.list-episode-item li h3.title', new TitleHandler())
            .on('.list-episode-item li .type', new TypeHandler())
            .on('.list-episode-item li .time', new TimeHandler())
            .on('.list-episode-item li .ep', new EpHandler());

        // Because HTMLRewriter requires a Response object to consume, and we want to return JSON, 
        // we have to consume it and intercept the structured data.
        // However, HTMLRewriter stream consumption is asynchronous and complex to buffer into an array.
        // simpler approach for JSON API: Just fetch text() and extract using regex or lightweight parser.

        const html = await rawRes.text();

        // Fallback simple parsing using RegExp (since we don't have cheerio natively in Workers without a bundler, 
        // and we want avoid complicated HTMLRewriter state machines for simple scraping).

        // We can find the block: <ul class="switch-block list-episode-item">...</ul>
        const blockMatch = html.match(/<ul class="switch-block list-episode-item">([\s\S]*?)<\/ul>/);
        const apiResults = [];

        if (blockMatch && blockMatch[1]) {
            const itemsHtml = blockMatch[1];
            // Match each <li>...</li>
            const liMatches = itemsHtml.match(/<li[\s\S]*?<\/li>/g);
            if (liMatches) {
                for (const li of liMatches) {
                    const lRef = li.match(/href="([^"]+)"/);
                    const iRef = li.match(/data-original="([^"]+)"/);
                    const tRef = li.match(/<h3 class="title"[^>]*>([^<]+)<\/h3>/);
                    const timeRef = li.match(/<span class="time">([^<]+)<\/span>/);
                    const epRef = li.match(/<span class="ep[^>]*>([^<]+)<\/span>/);
                    const typeRef = li.match(/<span class="type[^>]*>([^<]+)<\/span>/);

                    if (lRef && tRef) {
                        let linkSlug = lRef[1].replace(/-episode-\d+\.html$/, '').replace(/^\//, '');
                        if (linkSlug.startsWith('drama-detail/')) {
                            linkSlug = linkSlug.replace('drama-detail/', '');
                        }

                        apiResults.push({
                            link: `/drama-detail/${linkSlug}?v=1`,
                            title: tRef[1],
                            image: iRef ? iRef[1] : null,
                            time: timeRef ? timeRef[1] : null,
                            ep: epRef ? epRef[1] : null,
                            type: typeRef ? typeRef[1] : null
                        });
                    }
                }
            }
        }

        // Slice based on offset/limit
        const total = apiResults.length;
        const slice = apiResults.slice(offset, offset + limit);

        return new Response(JSON.stringify({ success: true, data: slice, total, offset, limit }), {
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
