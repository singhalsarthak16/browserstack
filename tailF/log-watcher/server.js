import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

import { ensureLogFile } from './utils/fileUtils.js';
import { setupWebSocket } from './ws/websocket.js';
import { setupFileWatcher } from './log/watcher.js';

const LOG_FILE = 'log.txt';
const PORT = 8080;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);

async function main() {
    await ensureLogFile(LOG_FILE);

    const { broadcast } = setupWebSocket(server, LOG_FILE);
    setupFileWatcher(LOG_FILE, broadcast);

    server.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

main().catch(console.error);
