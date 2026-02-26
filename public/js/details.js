document.addEventListener('DOMContentLoaded', () => {
    // URL format: /drama-detail/slug -> Extract path for API
    const path = window.location.pathname;
    const container = document.getElementById('details-container');

    if (!path || path === '/' || !path.includes('/drama-detail/')) {
        container.innerHTML = '<div class="text-center pt-32 text-red-500 text-2xl">No drama selected</div>';
        return;
    }

    fetch(`/api/details?path=${encodeURIComponent(path)}`)
        .then(res => res.json())
        .then(res => {
            if (res.success && res.data) {
                const data = res.data;

                // Add episodes grid
                let episodesHtml = '';
                if (data.episodes && data.episodes.length > 0) {
                    episodesHtml = data.episodes.map((ep, idx) => `
                        <a href="${ep.link.replace(/^\//, '/')}?v=1" 
                           style="animation-delay: ${idx * 20}ms;"
                           class="flex items-center p-4 rounded-xl glass-panel hover:border-accent-to hover:-translate-y-1 transition-all opacity-0 animate-[fade-in_0.5s_ease-out_forwards]">
                            <div class="w-10 h-10 rounded-full bg-accent-from/20 text-accent-from flex items-center justify-center font-bold mr-4 shrink-0">
                                <svg class="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4l12 6-12 6z"></path></svg>
                            </div>
                            <h3 class="font-semibold text-white">${ep.title}</h3>
                        </a>
                    `).join('');
                } else {
                    episodesHtml = '<p class="text-gray-500">No episodes available at the moment.</p>';
                }

                // Add info details
                let infoHtml = '';
                if (data.info && data.info.length > 0) {
                    infoHtml = data.info.map(i => `<span class="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm text-gray-300 mr-2 mb-2">${i}</span>`).join('');
                }

                container.innerHTML = `
                    <div class="relative w-full h-[60vh] md:h-[70vh] overflow-hidden">
                        <div class="absolute inset-0 bg-primary/20 backdrop-blur-3xl z-0"></div>
                        <img src="${data.image}" class="absolute inset-0 w-full h-full object-cover blur-md opacity-30 object-top" alt="Backdrop">
                        <div class="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent z-10"></div>
                        
                        <div class="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-12">
                            <div class="flex flex-col md:flex-row gap-8 items-end">
                                <div class="w-48 md:w-64 shrink-0 rounded-2xl overflow-hidden shadow-2xl shadow-accent-from/20 border border-white/10 animate-[fade-in_0.5s_ease-out_forwards]">
                                    <img src="${data.image}" alt="${data.title}" class="w-full h-auto object-cover">
                                </div>
                                <div class="flex-1 pb-4 animate-[fade-in_0.5s_ease-out_forwards] delay-100">
                                    <h1 class="text-4xl md:text-6xl font-extrabold text-white mb-4 tracking-tight drop-shadow-md">${data.title}</h1>
                                    <div class="flex flex-wrap mb-6">
                                        ${infoHtml}
                                    </div>
                                    <a href="#episodes" class="btn-primary inline-flex items-center gap-2">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        Start Watching
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col lg:flex-row gap-12">
                        <div class="lg:w-2/3">
                            <h2 id="episodes" class="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                                <span class="w-8 h-1 bg-gradient-to-r from-accent-from to-accent-to rounded-full"></span>
                                Episodes
                            </h2>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                ${episodesHtml}
                            </div>
                        </div>
                        <div class="lg:w-1/3 space-y-6">
                            <div class="glass-panel p-6 rounded-2xl sticky top-28 mb-6">
                                <h3 class="text-xl font-bold text-white mb-4 border-b border-white/10 pb-2">Synopsis</h3>
                                <p class="text-gray-400 leading-relaxed text-sm mb-4">${data.description || 'No description available for this series.'}</p>
                                
                                <h3 class="text-lg font-bold text-white mb-2 border-b border-white/10 pb-2">About ${data.title}</h3>
                                <p class="text-gray-400 leading-relaxed text-sm">
                                    <strong>${data.title}</strong> is an Asian drama available for free streaming online. 
                                    ${data.info && data.info.length > 0 ? `This series features elements such as ${data.info.slice(0, 3).join(', ')}.` : ''}
                                    ${data.episodes && data.episodes.length > 0 ? `Currently, there are ${data.episodes.length} episodes available to watch.` : ''} 
                                    Enjoy watching the latest episodes with English subtitles in high quality on AsianCTV.
                                </p>
                            </div>
                        </div>
                    </div>
                `;
                // ── seo-meta-optimizer + seo-structure-architect ──────────────
                const pageTitle = `${data.title} – Watch Free Online | AsianCTV`;
                const pageDesc = `Watch ${data.title} online free with English subtitles on AsianCTV. Stream all episodes of this Asian drama in HD. Updated daily.`;
                const pageUrl = `https://asianctv.pages.dev${window.location.pathname}`;

                document.title = pageTitle;

                // Meta description
                document.querySelector('#meta-description')?.setAttribute('content', pageDesc);

                // Canonical
                document.querySelector('#canonical-tag')?.setAttribute('href', pageUrl);

                // OG tags
                document.querySelector('#og-title')?.setAttribute('content', pageTitle);
                document.querySelector('#og-description')?.setAttribute('content', pageDesc);
                document.querySelector('#og-url')?.setAttribute('content', pageUrl);
                if (data.image) document.querySelector('#og-image')?.setAttribute('content', data.image);

                // Twitter Card
                document.querySelector('#tw-title')?.setAttribute('content', pageTitle);
                document.querySelector('#tw-description')?.setAttribute('content', pageDesc);
                if (data.image) document.querySelector('#tw-image')?.setAttribute('content', data.image);

                // BreadcrumbList schema
                const breadcrumb = {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://asianctv.pages.dev/" },
                        { "@type": "ListItem", "position": 2, "name": data.title, "item": pageUrl }
                    ]
                };
                const bcScript = document.getElementById('schema-breadcrumb');
                if (bcScript) bcScript.textContent = JSON.stringify(breadcrumb);

                // TVSeries schema
                const tvSeries = {
                    "@context": "https://schema.org",
                    "@type": "TVSeries",
                    "name": data.title,
                    "url": pageUrl,
                    "image": data.image || '',
                    "description": data.description || `Watch ${data.title} online free with English subtitles on AsianCTV.`,
                    "inLanguage": "en",
                    "numberOfEpisodes": data.episodes ? data.episodes.length : undefined,
                    "publisher": { "@type": "Organization", "name": "AsianCTV", "url": "https://asianctv.pages.dev" }
                };
                const tvScript = document.getElementById('schema-tvseries');
                if (tvScript) tvScript.textContent = JSON.stringify(tvSeries);
                // ─────────────────────────────────────────────────────────────
            } else {
                container.innerHTML = '<div class="text-center pt-32 text-red-500 font-semibold bg-red-900/10 rounded-xl max-w-2xl mx-auto p-12 border border-red-500/20">Failed to load details. The proxy returned an error.</div>';
            }
        })
        .catch(err => {
            console.error(err);
            container.innerHTML = '<div class="text-center pt-32 text-red-500 font-semibold bg-red-900/10 rounded-xl max-w-2xl mx-auto p-12 border border-red-500/20">Error connecting to the proxy API.</div>';
        });

});
