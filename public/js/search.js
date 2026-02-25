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
        title.innerHTML = `<span class="w-2 h-2 bg-accent-from rounded-full"></span> Results for <span class="text-accent-to pb-1">"${keyword}"</span>`;
    }

    container.innerHTML = '<div class="col-span-full flex flex-col items-center justify-center py-20"><div class="w-12 h-12 border-4 border-t-accent-to border-accent-from/20 rounded-full animate-spin"></div></div>';

    fetch(`/api/search?keyword=${encodeURIComponent(keyword)}`)
        .then(res => res.json())
        .then(res => {
            if (res.success && res.data) {
                container.innerHTML = '';
                if (res.data.length === 0) {
                    container.innerHTML = '<div class="col-span-full text-center py-20 text-gray-400 glass-panel rounded-2xl">No dramas or movies found for that keyword.</div>';
                    return;
                }

                res.data.forEach((item, i) => {
                    const card = document.createElement('a');
                    card.href = item.link;
                    card.className = "group relative rounded-2xl overflow-hidden glass-panel hover:border-accent-from/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-accent-from/30 opacity-0 animate-[fade-in_0.5s_ease-out_forwards]";
                    card.style.animationDelay = `${i * 50}ms`;

                    card.innerHTML = `
                        <div class="aspect-[2/3] relative overflow-hidden">
                            <img src="${item.image || '/template/images/logo.png'}" alt="${item.title}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110">
                            <div class="absolute inset-0 bg-gradient-to-t from-primary via-primary/30 to-transparent opacity-90 group-hover:opacity-70 transition-opacity duration-300"></div>
                            
                            <div class="absolute bottom-0 left-0 w-full p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                                <h3 class="text-lg font-bold text-white leading-snug mb-1 line-clamp-2">${item.title}</h3>
                                ${item.time ? `<p class="flex items-center gap-1 text-xs text-gray-300 font-medium"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>${item.time}</p>` : ''}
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
