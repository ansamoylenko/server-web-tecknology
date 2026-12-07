const http = require('http');

const PORT = process.env.PORT || 3008;
const LOGIN = 'ansamoylenko';

const PROMISE_TASK = `function task(x) {
  return new Promise((resolve, reject) => {
    if (x < 18) resolve('yes');
    else reject('no');
  });
}`;

const FETCH_PAGE = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>fetch</title>
</head>
<body>
  <input id="inp" type="text">
  <button id="bt">Получить</button>
  <script>
    document.getElementById('bt').addEventListener('click', async () => {
      const inp = document.getElementById('inp');
      const res = await fetch(inp.value);
      inp.value = await res.text();
    });
  </script>
</body>
</html>`;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
};

const routes = {
  '/login/': ['text/plain; charset=UTF-8', LOGIN],
  '/promise/': ['text/plain; charset=UTF-8', PROMISE_TASK],
  '/fetch/': ['text/html; charset=UTF-8', FETCH_PAGE],
};

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors);
    return res.end();
  }
  const path = req.url.split('?')[0];
  const route = routes[path] ?? routes[path + '/'];
  if (route) {
    res.writeHead(200, { ...cors, 'Content-Type': route[0] });
    return res.end(route[1]);
  }
  res.writeHead(404, { ...cors, 'Content-Type': 'text/plain; charset=UTF-8' });
  res.end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
