const http = require('http');

const PORT = process.env.PORT || 3002;
const LOGIN = 'ansamoylenko';

const headers = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
};

function moscowHour() {
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());
}

http.createServer((req, res) => {
  const path = req.url.split('?')[0].replace(/\/+$/, '') || '/';
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers);
    return res.end();
  }
  if (path === '/login') {
    res.writeHead(200, headers);
    return res.end(LOGIN);
  }
  if (path === '/hour') {
    res.writeHead(200, headers);
    return res.end(moscowHour());
  }
  res.writeHead(404, headers);
  res.end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
