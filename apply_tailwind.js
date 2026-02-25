const fs = require('fs');
const files = ['public/index.html', 'public/details.html', 'public/watch.html', 'public/search.html'];

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');

        // Replace header
        content = content.replace(/<header>[\s\S]*?<\/header>/, `
      <header class="glass-header p-4 mb-8 flex items-center justify-between shadow-xl">
        <div class="flex items-center space-x-4">
           <a href="/" title="Home" class="text-3xl font-extrabold gradient-text tracking-tighter">AsianCTV</a>
        </div>
        <div class="search w-full max-w-md mx-6">
          <form action="/search.html" method="get" class="flex relative w-full">
            <input type="text" name="keyword" class="w-full bg-gray-800/80 border border-gray-700 rounded-full py-3 px-6 text-gray-200 focus:outline-none focus:ring-2 focus:ring-accent-cyan shadow-inner" placeholder="Search dramas..." autocomplete="off">
            <button class="absolute right-4 top-3 text-gray-400 hover:text-white transition-colors" type="submit">
               <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </button>
          </form>
        </div>
      </header>`);

        // Replace body tag
        content = content.replace(/<body>/, '<body class="bg-primary-dark text-gray-200 font-sans min-h-screen overflow-x-hidden">\n    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">');

        // Add missing div closures if standard layout
        content = content.replace(/<\/body>/, '    </div>\n</body>');

        // Remove right sidebars which are typically <div class="content-right">
        content = content.replace(/<div class="content-right">[\s\S]*?<!-- right-tab-3 -->[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/, '</div>');

        // Try to catch the massive footer and right sidebars specifically in the old templates. It's often safer to re-build the page, but we'll prune.
        content = content.replace(/<div class="content-right">[\s\S]*?<\/footer>/, `
      </div>
      <footer class="mt-16 border-t border-gray-800 pt-8 pb-12 flex justify-between items-center text-sm text-gray-400">
        <p>&copy; 2026 AsianCTV Scraper. Just a demo.</p>
        <div class="space-x-4">
           <a href="#" class="hover:text-white transition-colors">Privacy</a>
           <a href="#" class="hover:text-white transition-colors">Terms</a>
        </div>
      </footer>
    `);

        fs.writeFileSync(file, content);
    }
});
console.log("Applied Tailwind structures");
