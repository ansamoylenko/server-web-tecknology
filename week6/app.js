export default (express, bodyParser, createReadStream, crypto, http) => {
  const app = express();
  const LOGIN = 'ansamoylenko';

  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,OPTIONS,DELETE',
      'Access-Control-Allow-Headers': 'Content-Type,Accept,Access-Control-Allow-Headers,x-test,ngrok-skip-browser-warning',
    });
    next();
  });

  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(bodyParser.json());

  app.get('/login/', (req, res) => {
    res.type('text/plain').send(LOGIN);
  });

  app.get('/code/', (req, res) => {
    res.type('text/plain');
    createReadStream(decodeURIComponent(import.meta.url.substring(7)))
      .on('error', err => res.status(500).send(err.message))
      .pipe(res);
  });

  app.get('/sha1/:input/', (req, res) => {
    res.type('text/plain').send(crypto.createHash('sha1').update(req.params.input).digest('hex'));
  });

  app.all('/req/', (req, res) => {
    const addr = req.method === 'POST' ? req.body.addr || req.query.addr : req.query.addr;
    http.get(addr, response => {
      let data = '';
      response.setEncoding('utf8');
      response.on('data', chunk => (data += chunk));
      response.on('end', () => res.type('text/plain').send(data));
    }).on('error', err => res.status(500).type('text/plain').send(err.message));
  });

  app.all('*', (req, res) => {
    res.type('text/plain').send(LOGIN);
  });

  return app;
};
