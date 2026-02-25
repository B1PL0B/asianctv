document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('movies-grid');
    const loadMoreBtn = document.getElementById('load-more-btn');

    if (!grid) return;

    const LIMIT = 20;
    let currentOffset = 0;
    let isLoading = false;
    let reachedEnd = false;

    function renderCards(items, isFirst) {
        items.forEach((item, i) => {
            const card = document.createElement('a');
            card.href = item.link;
            card.className = "group relative rounded-2xl overflow-hidden glass-panel hover:border-accent-from/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent-from/30 opacity-0 animate-[fade-in_0.5s_ease-out_forwards]";
            const delayIndex = isFirst ? i : (i % LIMIT);
            card.style.animationDelay = `${delayIndex * 50}ms`;

            card.innerHTML = `
                <div class="aspect-[2/3] relative overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                    <div class="absolute inset-0 bg-linear-to-t from-primary via-primary/30 to-transparent opacity-90 group-hover:opacity-70 transition-opacity duration-300"></div>
                    
                    <div class="absolute top-3 right-3 flex flex-col gap-2 items-end">
                        ${item.ep ? `<span class="px-2 py-1 bg-accent-to/90 backdrop-blur-md rounded-md text-xs font-bold text-white shadow-lg pointer-events-none">${item.ep}</span>` : ''}
                        ${item.type ? `<span class="px-2 py-1 bg-purple-500/90 backdrop-blur-md rounded-md text-xs font-bold text-white shadow-lg pointer-events-none">${item.type}</span>` : ''}
                    </div>
                    
                    <div class="absolute bottom-0 left-0 w-full p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                        <h3 class="text-lg font-bold text-white leading-snug mb-1 line-clamp-2">${item.title}</h3>
                        ${item.time ? `<p class="flex items-center gap-1 text-xs text-gray-300 font-medium"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>${item.time}</p>` : ''}
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    function setLoadMoreState(state) {
        if (!loadMoreBtn) return;
        if (state === 'loading') {
            loadMoreBtn.classList.remove('hidden');
            loadMoreBtn.classList.add('opacity-50', 'pointer-events-none');
            loadMoreBtn.innerHTML = '<div class="w-5 h-5 border-2 border-t-accent-to border-white/20 rounded-full animate-spin"></div><span class="ml-2 relative z-10 font-bold">LOADING...</span>';
        } else if (state === 'ready') {
            loadMoreBtn.classList.remove('hidden', 'opacity-50', 'pointer-events-none');
            loadMoreBtn.innerHTML = `
                <span class="group-hover:-translate-y-px transition-transform duration-300 inline-block relative z-10">LOAD MORE</span>
                <div class="absolute inset-0 bg-linear-to-r from-accent-from/0 via-accent-from/10 to-accent-from/0 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
            `;
        } else if (state === 'hidden') {
            loadMoreBtn.classList.add('hidden');
        } else if (state === 'error') {
            loadMoreBtn.classList.remove('opacity-50', 'pointer-events-none');
            loadMoreBtn.innerHTML = `<span class="relative z-10 text-red-400 font-bold">RETRY</span>`;
        }
    }

    function loadMore(offset) {
        if (isLoading || reachedEnd) return;
        isLoading = true;

        const isFirst = offset === 0;

        if (isFirst) {
            grid.innerHTML = '<div class="col-span-full flex flex-col items-center justify-center py-20"><div class="w-12 h-12 border-4 border-t-accent-to border-accent-from/20 rounded-full animate-spin"></div><p class="mt-4 text-gray-400 font-medium">Loading latest premium content...</p></div>';
            setLoadMoreState('hidden');
        } else {
            setLoadMoreState('loading');
        }

        fetch(`/api/home?offset=${offset}&limit=${LIMIT}`, { cache: 'no-store' })
            .then(res => res.json())
            .then(res => {
                isLoading = false;

                if (isFirst) grid.innerHTML = '';

                if (res.success && res.data && res.data.length > 0) {
                    renderCards(res.data, isFirst);
                    currentOffset = offset + res.data.length;

                    // Hide button if we've shown everything
                    const isDone = currentOffset >= res.total || res.data.length < LIMIT;
                    reachedEnd = isDone;

                    if (isDone) {
                        setLoadMoreState('hidden');
                        if (!isFirst) {
                            const endMsg = document.createElement('div');
                            endMsg.className = "col-span-full py-12 text-center text-gray-500 font-bold tracking-widest text-sm";
                            endMsg.textContent = "— ALL RELEASES LOADED —";
                            grid.appendChild(endMsg);
                        }
                    } else {
                        setLoadMoreState('ready');
                    }
                } else {
                    if (isFirst) {
                        grid.innerHTML = '<div class="col-span-full text-center py-20 text-red-500 font-semibold bg-red-900/10 rounded-xl border border-red-500/20 glass-panel">No releases found.</div>';
                    } else {
                        reachedEnd = true;
                        setLoadMoreState('hidden');
                        const endMsg = document.createElement('div');
                        endMsg.className = "col-span-full py-12 text-center text-gray-500 font-bold tracking-widest text-sm";
                        endMsg.textContent = "— NO MORE RELEASES —";
                        grid.appendChild(endMsg);
                    }
                }
            })
            .catch(err => {
                console.error(err);
                isLoading = false;
                if (isFirst) {
                    grid.innerHTML = '<div class="col-span-full text-center py-20 text-red-500 font-semibold bg-red-900/10 rounded-xl border border-red-500/20">Error connecting to the proxy API.</div>';
                }
                setLoadMoreState('error');
            });
    }

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            loadMore(currentOffset);
        });
    }

    // Initial load
    loadMore(0);
});
