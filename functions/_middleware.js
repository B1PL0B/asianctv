export async function onRequest(context) {
    const url = new URL(context.request.url);
    const pathname = url.pathname;

    // Route: /drama-detail/{slug} -> /details
    if (pathname.startsWith('/drama-detail/')) {
        return context.env.ASSETS.fetch(new Request(new URL('/details', context.request.url), context.request));
    }

    // Route: /{slug}-episode-{num}.html -> /watch
    if (pathname.match(/-episode-\d+\.html$/)) {
        return context.env.ASSETS.fetch(new Request(new URL('/watch', context.request.url), context.request));
    }

    // Pass through all other requests, including /search which is handled by Pages clean URLs
    return context.next();
}
