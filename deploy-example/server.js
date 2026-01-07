const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

console.log('--- Simple Node.js Static Server ---');

// Check if public folder has index.html
const indexPath = path.join(PUBLIC_DIR, 'index.html');
if (!fs.existsSync(indexPath)) {
    console.warn('\x1b[33m%s\x1b[0m', 'WARNING: index.html not found in "public" folder.');
    console.log('1. Use the CodeSnap tool to "Download HTML".');
    console.log(`2. Save it as: ${indexPath}`);
}

const server = http.createServer((req, res) => {
    // Serve index.html for all requests
    fs.readFile(indexPath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404);
                res.end('index.html not found. Please upload/place your generated HTML file in the public folder.');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
            return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log(`Ready to serve your Code Snap.`);
});
