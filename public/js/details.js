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
                const dramaId = path.split('/').filter(Boolean).pop(); // Extract slug as ID

                // Add episodes grid
                let episodesHtml = '';
                if (data.episodes && data.episodes.length > 0) {
                    episodesHtml = data.episodes.map((ep, idx) => `
                        <a href="${ep.link.replace(/^\//, '/')}?v=1" 
                           style="animation-delay: ${idx * 20}ms;"
                           class="flex items-center p-4 rounded-xl glass-panel card-hover opacity-0 animate-[fade-in_0.5s_ease-out_forwards]">
                            <div class="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold mr-4 shrink-0 transition-colors group-hover:bg-primary group-hover:text-white">
                                <svg class="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4l12 6-12 6z"></path></svg>
                            </div>
                            <h3 class="font-bold text-sm text-text transition-colors group-hover:text-primary">${ep.title}</h3>
                        </a>
                    `).join('');
                } else {
                    episodesHtml = '<p class="text-text-dim/60 font-medium">No episodes available at the moment.</p>';
                }

                // Add info details
                let infoHtml = '';
                if (data.info && data.info.length > 0) {
                    infoHtml = data.info.map(i => `<span class="inline-block px-2 py-0.5 bg-white/5 border border-white/10 rounded-md text-[10px] font-bold text-text-dim uppercase tracking-wider mr-1.5 mb-1.5">${i}</span>`).join('');
                }

                container.innerHTML = `
                    <div class="relative w-full min-h-[500px] md:h-auto md:min-h-[600px] overflow-hidden flex flex-col justify-end pt-32 pb-12 md:pb-20">
                        <img src="${data.image}" class="absolute inset-0 w-full h-full object-cover scale-150 blur-[100px] opacity-40 object-top" alt="Backdrop">
                        <div class="absolute inset-0 bg-gradient-to-t from-background via-background/90 to-transparent z-10"></div>
                        <div class="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-transparent z-10"></div>
                        
                        <div class="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                            <div class="flex flex-col md:flex-row gap-8 md:gap-12 items-center md:items-end">
                                <div class="w-40 md:w-64 shrink-0 rounded-2xl overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.8)] border border-white/10 animate-[scale-up_0.6s_ease-out]">
                                    <img src="${data.image}" alt="${data.title}" class="w-full h-auto object-cover">
                                </div>
                                <div class="flex-1 text-center md:text-left animate-[fade-in_0.8s_ease-out] delay-200">
                                    <h1 class="text-3xl md:text-7xl font-black text-text mb-4 tracking-tighter drop-shadow-2xl leading-[1.1] md:leading-[0.9] uppercase italic">${data.title}</h1>
                                    <div class="flex flex-wrap justify-center md:justify-start mb-8 max-w-2xl mx-auto md:mx-0">
                                        ${infoHtml}
                                    </div>
                                    <div class="flex items-center justify-center md:justify-start gap-3">
                                        <a href="#episodes" class="btn-primary flex items-center gap-3 group text-xs md:text-sm">
                                            <svg class="w-4 h-4 md:w-5 md:h-5 fill-current" viewBox="0 0 20 20"><path d="M4 4l12 6-12 6z"></path></svg>
                                            WATCH NOW
                                        </a>
                                        <button id="watchlist-toggle" class="btn-secondary flex items-center gap-2 text-xs md:text-sm">
                                            <svg class="w-4 h-4 md:w-5 md:h-5" id="watchlist-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                                            </svg>
                                            <span id="watchlist-text">MY LIST</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>

                    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-12 md:gap-16">
                        <div class="lg:w-2/3 order-2 lg:order-1">
                            <h2 id="episodes" class="text-xl md:text-3xl font-black text-text mb-8 flex items-center gap-4 uppercase tracking-tighter">
                                <span class="w-1.5 h-6 md:h-8 bg-primary rounded-full"></span>
                                EPISODES
                            </h2>
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                                ${episodesHtml}
                            </div>
                        </div>
                        <div class="lg:w-1/3 space-y-8 md:space-y-10 order-1 lg:order-2">
                            <div class="glass-panel p-6 md:p-8 rounded-2xl border border-white/5">
                                <h3 class="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">SYNOPSIS</h3>
                                <p class="text-text-dim leading-relaxed text-xs md:text-sm mb-8">${data.description || 'No description available for this series.'}</p>
                                
                                <h3 class="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">DETAILS</h3>
                                <div class="space-y-3 text-[10px] md:text-xs font-medium uppercase tracking-wider">
                                    <p class="text-text-dim"><span class="text-text font-bold mr-2 text-primary">TITLE:</span> ${data.title}</p>
                                    <p class="text-text-dim"><span class="text-text font-bold mr-2 text-primary">TYPE:</span> Asian Drama</p>
                                    ${data.info && data.info.length > 0 ? `<p class="text-text-dim leading-relaxed"><span class="text-text font-bold mr-2 text-primary">GENRES:</span> ${data.info.slice(0, 5).join(', ')}</p>` : ''}
                                    <p class="text-text-dim border-t border-white/5 pt-4 mt-6 leading-relaxed normal-case">
                                        Watch <span class="text-text font-bold">${data.title}</span> online free with English subtitles in premium quality on AsianCTV.
                                    </p>
                                </div>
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

                // Watchlist Toggle Logic
                const watchlistToggle = document.getElementById('watchlist-toggle');
                const watchlistText = document.getElementById('watchlist-text');
                const watchlistIcon = document.getElementById('watchlist-icon');

                const getWatchlist = () => JSON.parse(localStorage.getItem('asianctv_watchlist') || '[]');
                const saveWatchlist = (list) => localStorage.setItem('asianctv_watchlist', JSON.stringify(list));

                const updateWatchlistBtn = () => {
                    const list = getWatchlist();
                    const isAdded = list.some(item => item.id === dramaId);
                    if (isAdded) {
                        watchlistText.textContent = 'IN MY LIST';
                        watchlistIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>';
                        watchlistToggle.classList.add('text-primary', 'border-primary/20');
                    } else {
                        watchlistText.textContent = 'MY LIST';
                        watchlistIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>';
                        watchlistToggle.classList.remove('text-primary', 'border-primary/20');
                    }
                };

                updateWatchlistBtn();

                watchlistToggle.addEventListener('click', () => {
                    let list = getWatchlist();
                    const index = list.findIndex(item => item.id === dramaId);

                    if (index > -1) {
                        list.splice(index, 1);
                    } else {
                        list.push({
                            id: dramaId,
                            title: data.title,
                            image: data.image,
                            link: window.location.pathname
                        });
                    }

                    saveWatchlist(list);
                    updateWatchlistBtn();
                    
                    // Trigger custom event for nav update
                    window.dispatchEvent(new Event('storage'));
                });
            } else {
                container.innerHTML = '<div class="text-center pt-32 text-red-500 font-semibold bg-red-900/10 rounded-xl max-w-2xl mx-auto p-12 border border-red-500/20">Failed to load details. The proxy returned an error.</div>';
            }
        })
        .catch(err => {
            console.error(err);
            container.innerHTML = '<div class="text-center pt-32 text-red-500 font-semibold bg-red-900/10 rounded-xl max-w-2xl mx-auto p-12 border border-red-500/20">Error connecting to the proxy API.</div>';
        });

});
