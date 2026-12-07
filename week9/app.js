export default (express, bodyParser, createReadStream, crypto, http, mongoose, https, pug, puppeteer) => {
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

  const download = (addr, redirects = 5) => new Promise((resolve, reject) => {
    const client = addr.startsWith('https:') ? https : http;
    client.get(addr, response => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location && redirects > 0) {
        response.resume();
        return resolve(download(new URL(response.headers.location, addr).href, redirects - 1));
      }
      let data = '';
      response.setEncoding('utf8');
      response.on('data', chunk => (data += chunk));
      response.on('end', () => resolve(data));
    }).on('error', reject);
  });

  app.post('/render/', async (req, res) => {
    try {
      const template = await download(req.query.addr);
      const html = pug.render(template, { login: LOGIN, ...req.body });
      res.type('text/html').send(html);
    } catch (err) {
      res.status(500).type('text/plain').send(err.message);
    }
  });

  app.get('/test/', async (req, res) => {
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter', '--disable-dev-shm-usage'],
        env: { ...process.env, HOME: '/tmp', XDG_CONFIG_HOME: '/tmp', XDG_CACHE_HOME: '/tmp' },
      });
      const page = await browser.newPage();
      await page.goto(req.query.URL, { waitUntil: 'networkidle2' });
      await page.waitForSelector('#bt');
      await page.click('#bt');
      await page.waitForFunction(() => document.querySelector('#inp').value !== '');
      const value = await page.$eval('#inp', el => el.value);
      res.type('text/plain').send(value);
    } catch (err) {
      res.status(500).type('text/plain').send(err.message);
    } finally {
      if (browser) await browser.close();
    }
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

  const UserSchema = new mongoose.Schema({ login: String, password: String });

  app.post('/insert/', async (req, res) => {
    const { login, password, URL } = req.body;
    let conn;
    try {
      conn = await mongoose.createConnection(URL, { useNewUrlParser: true, useUnifiedTopology: true });
      const User = conn.model('User', UserSchema, 'users');
      await User.create({ login, password });
      res.type('text/plain').send(login);
    } catch (err) {
      res.status(500).type('text/plain').send(err.message);
    } finally {
      if (conn) await conn.close();
    }
  });

  app.all('*', (req, res) => {
    res.type('text/plain').send(LOGIN);
  });

  return app;
};
