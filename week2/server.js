const http = require('http');

const PORT = process.env.PORT || 3007;
const LOGIN = 'ansamoylenko';

const TASK = `function task(x) {
  return x * this * this;
}`;

const headers = {
  'Content-Type': 'text/plain; charset=UTF-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
};

const routes = {
  '/login/': LOGIN,
  '/sample/': TASK,
};

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    return res.end();
  }
  const path = req.url.split('?')[0];
  const body = routes[path] ?? routes[path + '/'];
  if (body !== undefined) {
    res.writeHead(200, headers);
    return res.end(body);
  }
  res.writeHead(404, headers);
  res.end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
