const http = require('http');
const https = require('https');

const PORT = process.env.PORT || 3006;
const LOGIN = 'ansamoylenko';

const headers = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
};

// GET без заголовка Content-Type
function getJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = '';
      res.setEncoding('utf8');
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

http.createServer(async (req, res) => {
  const path = req.url.split('?')[0].replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    return res.end();
  }
  if (path === '/login') {
    res.writeHead(200, headers);
    return res.end(LOGIN);
  }
  const match = path.match(/^\/id\/([^/]+)$/);
  if (match) {
    try {
      const user = await getJSON(`https://nd.kodaktor.ru/users/${encodeURIComponent(match[1])}`);
      res.writeHead(200, headers);
      return res.end(user.login === undefined ? '' : String(user.login));
    } catch (e) {
      res.writeHead(502, headers);
      return res.end('Ошибка запроса');
    }
  }
  res.writeHead(404, headers);
  res.end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
