const fs = require('fs');

const pages = [
    { file: 'public/details.html', script: '/js/details.js' },
    { file: 'public/watch.html', script: '/js/watch.js' },
    { file: 'public/search.html', script: '/js/search.js' },
];

pages.forEach(p => {
    if (fs.existsSync(p.file)) {
        let content = fs.readFileSync(p.file, 'utf8');

        // Inject CSS
        if (!content.includes('/css/main.css')) {
            content = content.replace('</head>', '<link rel="stylesheet" type="text/css" href="/css/main.css">\n  </head>');
        }

        // Inject script
        if (!content.includes(p.script)) {
            content = content.replace('</body>', `<script src="${p.script}"></script>\n</body>`);
        }

        fs.writeFileSync(p.file, content);
        console.log(`Injected successfully into ${p.file}`);
    }
});
