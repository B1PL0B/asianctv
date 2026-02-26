document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    const container = document.getElementById('watch-container');

    if (!path || !path.match(/-episode-\d+\.html$/)) {
        container.innerHTML = '<div class="text-center pt-32 text-red-500 font-bold text-2xl">No episode specified</div>';
        return;
    }

    fetch(`/api/watch?path=${encodeURIComponent(path)}`)
        .then(res => res.json())
        .then(res => {
            if (res.success && res.data) {
                const data = res.data;
                // ── seo-meta-optimizer + seo-structure-architect ──────────────
                const pageTitle = data.title
                    ? `Watch ${data.title} Online Free | AsianCTV`
                    : 'Watch Episode Online Free – AsianCTV';
                const pageDesc = data.title
                    ? `Watch ${data.title} online free with English subtitles on AsianCTV. Stream this Asian drama episode in HD. No registration needed.`
                    : 'Watch Asian drama episodes free with English subtitles on AsianCTV.';
                const pageUrl = `https://asianctv.pages.dev${window.location.pathname}`;

                document.title = pageTitle;
                document.querySelector('#meta-description')?.setAttribute('content', pageDesc);
                document.querySelector('#canonical-tag')?.setAttribute('href', pageUrl);

                document.querySelector('#og-title')?.setAttribute('content', pageTitle);
                document.querySelector('#og-description')?.setAttribute('content', pageDesc);
                document.querySelector('#og-url')?.setAttribute('content', pageUrl);

                document.querySelector('#tw-title')?.setAttribute('content', pageTitle);
                document.querySelector('#tw-description')?.setAttribute('content', pageDesc);

                // BreadcrumbList
                const dramaPath = window.location.pathname.replace(/-episode-\d+\.html$/, '');
                const breadcrumb = {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://asianctv.pages.dev/" },
                        { "@type": "ListItem", "position": 2, "name": (data.title || 'Drama').replace(/\s*Episode\s*\d+.*/i, ''), "item": `https://asianctv.pages.dev${dramaPath}` },
                        { "@type": "ListItem", "position": 3, "name": data.title || 'Episode', "item": pageUrl }
                    ]
                };
                const bcScript = document.getElementById('schema-breadcrumb');
                if (bcScript) bcScript.textContent = JSON.stringify(breadcrumb);

                // TVEpisode schema
                const tvEpisode = {
                    "@context": "https://schema.org",
                    "@type": "TVEpisode",
                    "name": data.title || 'Episode',
                    "url": pageUrl,
                    "description": `Watch ${data.title} online free with English subtitles on AsianCTV.`,
                    "inLanguage": "en",
                    "partOfSeries": {
                        "@type": "TVSeries",
                        "name": (data.title || '').replace(/\s*Episode\s*\d+.*/i, '').trim(),
                        "url": `https://asianctv.pages.dev${dramaPath}`
                    },
                    "publisher": { "@type": "Organization", "name": "AsianCTV", "url": "https://asianctv.pages.dev" }
                };
                const tvScript = document.getElementById('schema-tvepisode');
                if (tvScript) tvScript.textContent = JSON.stringify(tvEpisode);
                // ─────────────────────────────────────────────────────────────

                let videoHtml = '';
                if (data.embedUrl) {
                    videoHtml = `
                    <div class="aspect-video w-full rounded-2xl overflow-hidden glass-panel shadow-2xl mb-8 border border-white/10 relative z-10 animate-fade-in group">
                        <!-- Loading skeleton underneath -->
                        <div class="absolute inset-0 flex items-center justify-center bg-black -z-10">
                             <div class="w-8 h-8 border-4 border-t-accent-to border-white/10 rounded-full animate-spin"></div>
                        </div>
                        <iframe src="${data.embedUrl}" class="w-full h-full" frameborder="0" allowfullscreen></iframe>
                    </div>`;
                } else if (data.videoUrl) {
                    videoHtml = `
                    <div class="aspect-video w-full rounded-2xl overflow-hidden glass-panel shadow-2xl mb-8 border border-white/10 relative z-10 animate-fade-in">
                        <video src="${data.videoUrl}" controls class="w-full h-full bg-black"></video>
                    </div>`;
                } else {
                    videoHtml = '<div class="aspect-video w-full rounded-2xl glass-panel flex items-center justify-center bg-black/40 border border-white/10 mb-8"><p class="text-gray-400">Stream missing or broken from source provider.</p></div>';
                }

                let downloadsHtml = '';
                if (data.downloads && data.downloads.length > 0) {
                    downloadsHtml = data.downloads.map(dl => `
                        <a href="${dl.link}" target="_blank" class="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 hover:border-accent-from/50 hover:bg-white/10 rounded-xl transition-all shadow-md">
                            <svg class="w-5 h-5 text-accent-from" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            <span class="text-sm font-semibold text-gray-200">${dl.title}</span>
                        </a>
                    `).join('');
                }

                let episodesHtml = '';
                if (data.episodes && data.episodes.length > 0) {
                    episodesHtml = data.episodes.map(ep => `
                        <a href="${ep.link.replace(/^\//, '/')}?v=1" class="block p-4 rounded-xl border border-white/5 glass-panel hover:border-accent-to transition-colors mb-2">
                           <h4 class="text-sm font-semibold text-gray-300 group-hover:text-white line-clamp-1">${ep.title}</h4>
                        </a>
                    `).join('');
                }

                container.innerHTML = `
                    <div class="mb-4">
                        <h1 class="text-2xl md:text-4xl font-extrabold text-white mb-2 drop-shadow-md animate-fade-in">${data.title}</h1>
                        <p class="text-accent-cyan text-sm tracking-wide uppercase font-bold">Now Playing</p>
                    </div>
                    
                    ${videoHtml}

                    <div class="flex flex-col lg:flex-row gap-12 animate-[fade-in_0.5s_ease-out_forwards] delay-200 opacity-0">
                        <div class="lg:w-2/3">
                            <h3 class="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <span class="w-1.5 h-6 bg-accent-from rounded-full"></span>
                                Mirrors & Downloads
                            </h3>
                            <div class="flex flex-wrap gap-4 mb-8" id="downloads-container">
                                ${downloadsHtml || '<p class="text-gray-500 italic" id="no-downloads-msg">Fetching alternative links...</p>'}
                            </div>

                            <div class="glass-panel p-6 rounded-2xl animate-fade-in delay-300">
                                <h3 class="text-lg font-bold text-white mb-3">About ${data.title}</h3>
                                <p class="text-gray-400 leading-relaxed text-sm">
                                    You are watching <strong>${data.title}</strong>, free online with English subtitles. 
                                    ${data.episodes && data.episodes.length > 0 ? `This drama currently has ${data.episodes.length} episodes available for streaming.` : ''} 
                                    Bookmark AsianCTV to stay updated with the latest episodes and enjoy uninterrupted HD streaming.
                                </p>
                            </div>
                        </div>
                        <div class="lg:w-1/3">
                            <div class="glass-panel p-6 rounded-2xl h-[500px] flex flex-col">
                                <h3 class="text-xl font-bold text-white mb-4 border-b border-light/10 pb-2">More Episodes</h3>
                                <div class="overflow-y-auto pr-2 custom-scrollbar flex-1 space-y-2">
                                    ${episodesHtml || '<p class="text-gray-500">No other episodes linked.</p>'}
                                </div>
                            </div>
                        </div>
                    </div>
                `;

                // Fetch additional download links
                const cleanTitle = data.title.replace(/\(\d{4}\)/, '').trim();
                const titleMatch = cleanTitle.match(/^(.*?)\s+Episode\s+(\d+)/i);
                if (titleMatch && document.getElementById('downloads-container')) {
                    const dramaName = titleMatch[1].trim();
                    const epNum = titleMatch[2];
                    const linksContainer = document.getElementById('downloads-container');

                    const apiSources = [
                        { name: 'DramaKey', url: `https://dramakey.hiki.workers.dev/?name=${encodeURIComponent(dramaName)}` },
                        { name: 'Nkiri', url: `https://nkiri.hiki.workers.dev/?name=${encodeURIComponent(dramaName)}` }
                    ];

                    apiSources.forEach(source => {
                        fetch(source.url)
                            .then(r => r.json())
                            .then(json => {
                                if (json.download_links) {
                                    const epRegex = new RegExp(`Episode\\s*${epNum}\\b`, 'i');
                                    const matchingLinks = json.download_links.filter(dl => epRegex.test(dl.text));

                                    if (matchingLinks.length > 0) {
                                        const noDlMsg = document.getElementById('no-downloads-msg');
                                        if (noDlMsg) noDlMsg.remove();

                                        matchingLinks.forEach(dl => {
                                            const a = document.createElement('a');
                                            a.href = dl.link;
                                            a.target = "_blank";
                                            a.className = "inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 hover:border-accent-from/50 hover:bg-white/10 rounded-xl transition-all shadow-md group animate-fade-in";
                                            a.innerHTML = `
                                                <svg class="w-5 h-5 text-accent-from group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11v7m0 0l-3-3m3 3l3-3"></path></svg>
                                                <span class="text-sm font-semibold text-gray-200">${source.name} - DL</span>
                                            `;
                                            linksContainer.appendChild(a);
                                        });
                                    }
                                }
                            })
                            .catch(e => console.error("Error fetching", source.name, "links", e));
                    });
                }
            } else {
                container.innerHTML = '<div class="text-center pt-32 text-red-500 font-semibold glass-panel p-12 max-w-xl mx-auto rounded-xl">Failed to load video data.</div>';
            }
        })
        .catch(err => {
            console.error(err);
            container.innerHTML = '<div class="text-center pt-32 text-red-500 font-semibold glass-panel p-12 max-w-xl mx-auto rounded-xl">Error connecting to API.</div>';
        });
});
