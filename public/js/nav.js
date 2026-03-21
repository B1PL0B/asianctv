document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('main-nav');
    const headerSearch = document.getElementById('header-search-input');
    const mobileHeaderSearch = document.getElementById('mobile-header-search-input');
    const mobileSearchToggle = document.getElementById('mobile-search-toggle');
    const mobileSearchBar = document.getElementById('mobile-search-bar');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    const handleSearch = (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.trim();
            if (query) {
                window.location.href = `/search?keyword=${encodeURIComponent(query)}`;
            }
        }
    };

    if (headerSearch) headerSearch.addEventListener('keypress', handleSearch);
    if (mobileHeaderSearch) mobileHeaderSearch.addEventListener('keypress', handleSearch);

    if (mobileSearchToggle && mobileSearchBar) {
        mobileSearchToggle.addEventListener('click', () => {
            mobileSearchBar.classList.toggle('hidden');
            if (!mobileSearchBar.classList.contains('hidden')) {
                mobileHeaderSearch.focus();
            }
        });
    }

    if (mobileMenuToggle && mobileMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Scroll effect
    const updateNav = () => {
        if (window.scrollY > 20) {
            nav.classList.add('bg-background/95', 'shadow-2xl', 'backdrop-blur-2xl');
            nav.classList.remove('bg-background/60', 'backdrop-blur-0');
        } else {
            nav.classList.remove('bg-background/95', 'shadow-2xl', 'backdrop-blur-2xl');
            nav.classList.add('bg-background/60', 'backdrop-blur-0');
        }
    };

    // Initialize list count or other global nav states here if needed
    const updateListCount = () => {
        const list = JSON.parse(localStorage.getItem('asianctv_watchlist') || '[]');
        const countElements = document.querySelectorAll('.watchlist-count');
        countElements.forEach(el => {
            el.textContent = list.length;
            el.classList.toggle('hidden', list.length === 0);
        });
    };

    updateListCount();
    window.addEventListener('storage', updateListCount); // Sync across tabs

    if (nav) {
        window.addEventListener('scroll', updateNav);
        updateNav();
    }
});
