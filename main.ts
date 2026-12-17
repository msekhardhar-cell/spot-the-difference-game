
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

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
