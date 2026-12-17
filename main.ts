
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

// Entrypoint logic: can either serve or build
const mode = process.argv[2] || 'serve';

if (mode === 'build') {
    const outDir = process.env.MAKEFUN_OUTPUT_DIR || 'out';
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    
    // Copy game files to outDir/game
    const outGame = path.join(outDir, 'game');
    if (!fs.existsSync(outGame)) fs.mkdirSync(outGame);
    fs.copyFileSync('index.html', path.join(outGame, 'index.html'));
    
    if (fs.existsSync('screenshots')) {
        const outScreens = path.join(outDir, 'screenshots');
        if (!fs.existsSync(outScreens)) fs.mkdirSync(outScreens);
        fs.readdirSync('screenshots').forEach(f => {
            fs.copyFileSync(path.join('screenshots', f), path.join(outScreens, f));
        });
    }
    
    // Write dossier
    const caps = {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    };
    fs.writeFileSync(
        path.join(outDir, 'dossier.json'),
        buildDossier(outDir, caps)
    );
    console.log('Dossier built.');
} else {
    const server = http.createServer((req, res) => {
      if (req.url === '/' || req.url === '/index.html') {
        fs.readFile('./index.html', (err, data) => {
          if (err) {
            res.writeHead(500);
            res.end('Error loading index.html');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
          }
        });
      } else if (req.url.startsWith('/screenshots/')) {
          const filePath = '.' + req.url;
          fs.readFile(filePath, (err, data) => {
              if (err) {
                  res.writeHead(404);
                  res.end('Not found');
              } else {
                  res.writeHead(200, { 'Content-Type': 'image/png' });
                  res.end(data);
              }
          });
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });

    const port = process.env.PORT || 8080;
    server.listen(port, () => {
      console.log(`Server running at http://localhost:${port}/`);
    });
}
