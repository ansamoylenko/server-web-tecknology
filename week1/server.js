const http = require('http');

const PORT = process.env.PORT || 3001;
const LOGIN = 'ansamoylenko';

const headers = {
  'Content-Type': 'text/plain; charset=utf-8',
  'X-Author': LOGIN,
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
  'Access-Control-Expose-Headers': 'X-Author',
};

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    return res.end();
  }
  const path = req.url.split('?')[0];
  if (path === '/') {
    res.writeHead(200, headers);
    return res.end(LOGIN);
  }
  res.writeHead(404, headers);
  res.end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
