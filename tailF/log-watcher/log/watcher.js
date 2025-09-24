import fs from 'fs';

export function setupFileWatcher(LOG_FILE, broadcast) {
    let lastSize = fs.statSync(LOG_FILE).size;

    fs.watch(LOG_FILE, async (eventType) => {
        if (eventType === 'change') {
            try {
                const stats = fs.statSync(LOG_FILE);
                const newSize = stats.size;

                if (newSize > lastSize) {
                    const stream = fs.createReadStream(LOG_FILE, { start: lastSize, end: newSize });

                    stream.on('data', (chunk) => {
                        const newLines = chunk.toString('utf8')
                            .split(/\r?\n/)
                            .filter(line => line.length > 0);
                        newLines.forEach(line => broadcast({ content: line }));
                    });

                    lastSize = newSize;
                } else if (newSize < lastSize) {
                    lastSize = newSize; // handle truncation
                }
            } catch (err) {
                console.error("Error processing file change:", err);
            }
        }
    });
}
