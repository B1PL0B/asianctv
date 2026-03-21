document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const keyword = urlParams.get('keyword');
    const inputField = document.querySelector('input[name="keyword"]');

    if (inputField && keyword) inputField.value = keyword;

    const container = document.getElementById('search-results');
    const title = document.getElementById('search-title');

    if (!keyword) {
        container.innerHTML = '<div class="col-span-full text-center py-20 text-gray-500 text-lg">Enter a keyword to start searching</div>';
        return;
    }

    if (title) {
        title.classList.remove('hidden');
        title.innerHTML = `<span class="w-1.5 h-6 bg-primary rounded-full"></span> Results for <span class="text-primary">"${keyword}"</span>`;
        title.className = "text-xl md:text-2xl font-black text-text mb-8 flex items-center gap-4 uppercase tracking-tighter";
    }

    container.innerHTML = '<div class="col-span-full flex flex-col items-center justify-center py-20"><div class="w-10 h-10 border-2 border-t-primary border-white/5 rounded-full animate-spin"></div></div>';

    fetch(`/api/search?keyword=${encodeURIComponent(keyword)}`)
        .then(res => res.json())
        .then(res => {
            if (res.success && res.data) {
                container.innerHTML = '';
                if (res.data.length === 0) {
                    container.innerHTML = '<div class="col-span-full text-center py-20 text-text-dim glass-panel rounded-2xl border border-white/5 font-medium">No results found for your search.</div>';
                    return;
                }

                res.data.forEach((item, i) => {
                    const card = document.createElement('a');
                    card.href = item.link;
                    card.className = "group relative rounded-xl overflow-hidden glass-panel card-hover opacity-0 animate-[fade-in_0.5s_ease-out_forwards]";
                    card.style.animationDelay = `${i * 50}ms`;

                    card.innerHTML = `
                        <div class="aspect-[2/3] relative overflow-hidden">
                            <img src="${item.image || '/favicon.png'}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105">
                            <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 transition-opacity duration-300"></div>
                            
                            <div class="absolute bottom-0 left-0 w-full p-4">
                                <h3 class="text-sm md:text-base font-bold text-text mb-1 line-clamp-2 group-hover:text-primary transition-colors">${item.title}</h3>
                                ${item.time ? `<p class="flex items-center gap-1.5 text-[10px] text-text-dim font-medium"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>${item.time}</p>` : ''}
                            </div>
                        </div>
                    `;
                    container.appendChild(card);
                });
            } else {
                container.innerHTML = '<div class="col-span-full text-center py-20 text-red-500 font-semibold bg-red-900/10 rounded-xl max-w-2xl mx-auto border border-red-500/20">Failed to load results from server.</div>';
            }
        })
        .catch(err => {
            console.error(err);
            container.innerHTML = '<div class="col-span-full text-center py-20 text-red-500 font-semibold bg-red-900/10 rounded-xl max-w-2xl mx-auto border border-red-500/20">Error connecting to proxy API.</div>';
        });
});
