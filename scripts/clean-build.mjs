// Vite copies public/ verbatim, including Finder metadata and empty-directory markers.
import { readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function clean(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) clean(path);
    else if (entry.name === '.DS_Store' || entry.name === '.gitkeep') unlinkSync(path);
  }
}

clean(fileURLToPath(new URL('../dist/', import.meta.url)));
