import fs from 'fs/promises';
import { constants as fsConstants } from 'fs';

export async function ensureLogFile(LOG_FILE) {
    try {
        await fs.access(LOG_FILE, fsConstants.F_OK);
    } catch {
        console.log(`'${LOG_FILE}' not found. Creating it.`);
        await fs.writeFile(LOG_FILE, 'Log file created.\n');
    }
}

export async function readLastLines(filePath, nLines) {
    try {
        const handle = await fs.open(filePath, 'r');
        const { size } = await handle.stat();
        if (size === 0) {
            await handle.close();
            return [];
        }

        let lines = [];
        let line = '';
        const buffer = Buffer.alloc(1);
        let readPosition = size - 1;

        while (lines.length < nLines && readPosition >= 0) {
            await handle.read(buffer, 0, 1, readPosition);
            const char = buffer.toString('utf8', 0, 1);

            if (char === '\n' || char === '\r') {
                if (line.length > 0) {
                    lines.unshift(line);
                    line = '';
                }
            } else {
                line = char + line;
            }
            readPosition--;
        }

        if (line.length > 0) lines.unshift(line);

        await handle.close();
        return lines;

    } catch (err) {
        if (err.code === 'ENOENT') return [];
        console.error("Error reading last lines:", err);
        return [];
    }
}
