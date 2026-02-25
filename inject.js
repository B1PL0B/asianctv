const fs = require('fs');
let content = fs.readFileSync('public/index.html', 'utf8');
content = content.replace('</head>', '<link rel="stylesheet" type="text/css" href="/css/main.css">\n  </head>');
content = content.replace('</body>', '<script src="/js/home.js"></script>\n</body>');
fs.writeFileSync('public/index.html', content);
console.log('Injected successfully');
