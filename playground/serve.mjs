import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'tsup';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const playgroundDir = join(root, 'playground');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

await build({
  // tsup globs its entries, so Windows paths need forward slashes.
  entry: [join(playgroundDir, 'main.ts').replaceAll('\\', '/')],
  outDir: playgroundDir,
  // Always main.js, whichever directory the server is started from.
  outExtension: () => ({ js: '.js' }),
  tsconfig: join(root, 'tsconfig.json'),
  format: ['esm'],
  target: 'es2022',
  platform: 'browser',
  bundle: true,
  splitting: false,
  clean: false,
  dts: false,
  noExternal: [/.*/],
  config: false,
});

if (process.argv.includes('--build-only')) {
  process.exit(0);
}

const port = Number(process.env.PORT ?? 4173);
const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const target = join(playgroundDir, urlPath === '/' ? 'index.html' : urlPath);
  if (!target.startsWith(playgroundDir + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const content = await readFile(target);
    res.writeHead(200, {
      'Content-Type': MIME[extname(target)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(content);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

server.listen(port, () => {
  console.log(`Huama QR Playground running at http://localhost:${port}`);
});
