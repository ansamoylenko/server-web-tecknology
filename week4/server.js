const http = require('http');

const PORT = process.env.PORT || 3009;
const LOGIN = 'ansamoylenko';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'x-test,ngrok-skip-browser-warning,Content-Type,Accept,Access-Control-Allow-Headers',
};

http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path !== '/result4/' && path !== '/result4') {
    res.writeHead(404, { ...cors, 'Content-Type': 'text/plain; charset=UTF-8' });
    return res.end('Not found');
  }
  let body = '';
  req.setEncoding('utf8');
  req.on('data', chunk => (body += chunk));
  req.on('end', () => {
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: LOGIN,
      'x-result': req.headers['x-test'],
      'x-body': body,
    }));
  });
}).listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
