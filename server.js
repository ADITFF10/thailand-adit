import http from 'http';
import fs from 'fs';
import path from 'path';
import url from 'url';
import { bootstrapData, createProfile, getGameState, handleOffer, listProfiles, progressDay, updateTactics } from './src/services/gameService.js';

const PORT = process.env.PORT || 3000;

function send(res, code, payload, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type });
  res.end(type === 'application/json' ? JSON.stringify(payload) : payload);
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => body += chunk);
    req.on('end', () => resolve(body ? JSON.parse(body) : {}));
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const { pathname } = parsed;

  if (pathname.startsWith('/api/')) {
    if (req.method === 'GET' && pathname === '/api/bootstrap') return send(res, 200, bootstrapData());
    if (req.method === 'GET' && pathname === '/api/profiles') return send(res, 200, listProfiles());
    if (req.method === 'POST' && pathname === '/api/profiles') {
      const body = await parseBody(req);
      return send(res, 201, createProfile(body.managerName, body.clubId));
    }
    if (req.method === 'GET' && pathname.startsWith('/api/state/')) {
      const profileId = pathname.split('/').pop();
      return send(res, 200, getGameState(profileId));
    }
    if (req.method === 'POST' && pathname.startsWith('/api/next-day/')) {
      const profileId = pathname.split('/').pop();
      return send(res, 200, progressDay(profileId));
    }
    if (req.method === 'POST' && pathname.startsWith('/api/tactics/')) {
      const profileId = pathname.split('/').pop();
      const body = await parseBody(req);
      return send(res, 200, updateTactics(profileId, body));
    }
    if (req.method === 'POST' && pathname.startsWith('/api/offer/')) {
      const profileId = pathname.split('/').pop();
      const body = await parseBody(req);
      return send(res, 200, handleOffer(profileId, body.offerId, body.action, body.counter));
    }
    return send(res, 404, { error: 'API route not found' });
  }

  const filePath = pathname === '/' ? path.join('public', 'index.html') : path.join('public', pathname);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const map = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
    return send(res, 200, fs.readFileSync(filePath), map[ext] || 'text/plain');
  }
  send(res, 404, 'Not found', 'text/plain');
});

server.listen(PORT, () => console.log(`Football manager running at http://localhost:${PORT}`));
