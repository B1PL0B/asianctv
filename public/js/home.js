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
            card.className = "group relative rounded-xl overflow-hidden glass-panel card-hover opacity-0 animate-[fade-in_0.5s_ease-out_forwards]";
            const delayIndex = isFirst ? i : (i % LIMIT);
            card.style.animationDelay = `${delayIndex * 50}ms`;

            card.innerHTML = `
                <div class="aspect-[2/3] relative overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
                    <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 transition-opacity duration-300"></div>
                    
                    <div class="absolute top-2 right-2 flex flex-col gap-1 items-end">
                        ${item.ep ? `<span class="px-1.5 py-0.5 bg-primary/90 backdrop-blur-md rounded text-[9px] font-black text-white shadow-xl uppercase tracking-tighter">${item.ep}</span>` : ''}
                        ${item.type ? `<span class="px-1.5 py-0.5 bg-white/10 backdrop-blur-md border border-white/10 rounded text-[9px] font-black text-white shadow-xl uppercase tracking-tighter">${item.type}</span>` : ''}
                    </div>
                    
                    <div class="absolute bottom-0 left-0 w-full p-3 md:p-4">
                        <h3 class="text-xs md:text-sm font-black text-text mb-1 line-clamp-2 group-hover:text-primary transition-colors uppercase tracking-tighter leading-tight">${item.title}</h3>
                        ${item.time ? `<p class="flex items-center gap-1 text-[9px] md:text-[10px] text-text-dim font-bold uppercase tracking-widest">${item.time}</p>` : ''}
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
            loadMoreBtn.innerHTML = '<div class="w-4 h-4 border-2 border-t-primary border-white/20 rounded-full animate-spin"></div><span class="ml-2 font-black uppercase tracking-[0.2em] text-[10px]">SYNCING RELEASES...</span>';
        } else if (state === 'ready') {
            loadMoreBtn.classList.remove('hidden', 'opacity-50', 'pointer-events-none');
            loadMoreBtn.className = "btn-secondary text-xs px-12";
            loadMoreBtn.innerHTML = 'LOAD MORE Content';
        } else if (state === 'hidden') {
            loadMoreBtn.classList.add('hidden');
        } else if (state === 'error') {
            loadMoreBtn.classList.remove('opacity-50', 'pointer-events-none');
            loadMoreBtn.innerHTML = `<span class="text-red-500 font-bold uppercase tracking-widest text-xs">Retry</span>`;
        }
    }

    function loadMore(offset) {
        if (isLoading || reachedEnd) return;
        isLoading = true;

        const isFirst = offset === 0;

        if (isFirst) {
            grid.innerHTML = '<div class="col-span-full flex flex-col items-center justify-center py-40 animate-[fade-in_0.5s_ease-out]"><div class="w-10 h-10 border-2 border-t-primary border-white/5 rounded-full animate-spin"></div><p class="mt-8 text-text-dim font-black uppercase tracking-[0.3em] text-[10px]">PARSING LATEST RELEASES...</p></div>';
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
