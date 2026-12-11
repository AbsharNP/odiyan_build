const { execFile } = require('node:child_process');
const { createReadStream, stat } = require('node:fs');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { pipeline } = require('node:stream');

const host = '127.0.0.1';
const port = 8060;
const gameUrl = `http://${host}:${port}/odiyan.html`;

const files = new Map([
    ['/odiyan.html', 'text/html; charset=utf-8'],
    ['/odiyan.js', 'text/javascript; charset=utf-8'],
    ['/odiyan.wasm', 'application/wasm'],
    ['/odiyan.pck', 'application/octet-stream'],
    ['/odiyan.png', 'image/png'],
    ['/odiyan.icon.png', 'image/png'],
    ['/odiyan.apple-touch-icon.png', 'image/png'],
    ['/odiyan.audio.worklet.js', 'text/javascript; charset=utf-8'],
    ['/odiyan.audio.position.worklet.js', 'text/javascript; charset=utf-8'],
]);

const server = createServer((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
    }

    const [pathname] = request.url.split('?', 1);
    const asset = pathname === '/' ? '/odiyan.html' : pathname;
    const contentType = files.get(asset);
    if (!contentType) {
        response.writeHead(404).end();
        return;
    }

    const file = join(__dirname, asset.slice(1));
    stat(file, (error, info) => {
        if (error) {
            response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
            return;
        }

        response.writeHead(200, {
            'Content-Type': contentType,
            'Content-Length': info.size,
            'Cache-Control': 'no-cache',
        });
        if (request.method === 'HEAD') {
            response.end();
            return;
        }

        pipeline(createReadStream(file), response, (streamError) => {
            if (streamError && streamError.code !== 'ERR_STREAM_PREMATURE_CLOSE') {
                console.error(`Could not serve ${asset}. ${streamError.message}`);
            }
        });
    });
});

server.on('error', (error) => {
    console.error(`Could not start Odiyan at ${gameUrl}. ${error.message}`);
    process.exitCode = 1;
});

server.listen(port, host, () => {
    console.log(`Odiyan is running at ${gameUrl}`);
    console.log('Keep this window open while playing. Press Ctrl+C to stop the server.');

    if (process.argv.includes('--open')) {
        execFile('cmd.exe', ['/d', '/c', 'start', gameUrl], { windowsHide: true }, (error) => {
            if (error) {
                console.error(`Open ${gameUrl} in your browser.`);
            }
        });
    }
});
