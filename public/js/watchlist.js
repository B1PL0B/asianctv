document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('watchlist-grid');
    const emptyState = document.getElementById('empty-state');
    const clearBtn = document.getElementById('clear-list-btn');

    function renderWatchlist() {
        const list = JSON.parse(localStorage.getItem('asianctv_watchlist') || '[]');
        
        if (list.length === 0) {
            grid.innerHTML = '';
            emptyState.classList.remove('hidden');
            if (clearBtn) clearBtn.classList.add('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        if (clearBtn) clearBtn.classList.remove('hidden');
        grid.innerHTML = list.map((item, i) => `
            <div class="group relative rounded-xl overflow-hidden glass-panel card-hover opacity-0 animate-[fade-in_0.5s_ease-out_forwards]" style="animation-delay: ${i * 50}ms">
                <div class="aspect-[2/3] relative overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
                    <div class="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
                    
                    <button class="remove-btn absolute top-2 right-2 p-1.5 bg-red-500/80 backdrop-blur-md rounded-lg text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 scale-75 group-hover:scale-100" 
                        data-id="${item.id}" aria-label="Remove from My List">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                    
                    <div class="absolute bottom-0 left-0 w-full p-3 md:p-4">
                        <h3 class="text-xs md:text-sm font-black text-text mb-1 line-clamp-2 uppercase tracking-tighter leading-tight">${item.title}</h3>
                        <p class="text-[9px] md:text-[10px] text-text-dim font-bold uppercase tracking-widest">SAVED TO COLLECTION</p>
                    </div>
                </div>
                <a href="${item.link}" class="absolute inset-0 z-0"></a>
            </div>
        `).join('');

        // Add removal event listeners
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = e.currentTarget.dataset.id;
                removeFromWatchlist(id);
            });
        });
    }

    function removeFromWatchlist(id) {
        let list = JSON.parse(localStorage.getItem('asianctv_watchlist') || '[]');
        list = list.filter(item => item.id !== id);
        localStorage.setItem('asianctv_watchlist', JSON.stringify(list));
        renderWatchlist();
        window.dispatchEvent(new Event('storage')); // Update nav count
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear your entire watchlist?')) {
                localStorage.removeItem('asianctv_watchlist');
                renderWatchlist();
                window.dispatchEvent(new Event('storage'));
            }
        });
    }

    renderWatchlist();
});
