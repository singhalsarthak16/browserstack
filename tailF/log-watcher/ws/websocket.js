import { WebSocketServer } from 'ws';
import { readLastLines } from '../utils/fileUtils.js';

export function setupWebSocket(server, LOG_FILE) {
    const wss = new WebSocketServer({ server });

    function broadcast(data) {
        const jsonData = JSON.stringify(data);
        wss.clients.forEach(client => {
            if (client.readyState === 1) client.send(jsonData);
        });
    }

    wss.on('connection', async (ws) => {
        console.log('Client connected.');
        const lastLines = await readLastLines(LOG_FILE, 10);
        lastLines.forEach(line => {
            if (ws.readyState === 1) ws.send(JSON.stringify({ content: line }));
        });

        ws.on('close', () => console.log('Client disconnected.'));
        ws.on('error', (err) => console.error('WebSocket error:', err));
    });

    return { wss, broadcast };
}
