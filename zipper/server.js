const express = require('express');
const multer = require('multer');
const zlib = require('zlib');

const PORT = process.env.PORT || 3003;
const LOGIN = 'ansamoylenko';

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': '*',
    'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/login', (req, res) => {
  res.type('text/plain; charset=utf-8').send(LOGIN);
});

app.post('/zipper', upload.any(), (req, res) => {
  const file = req.files && req.files[0];
  if (!file) return res.status(400).type('text/plain').send('Нет файла');
  res.set({
    'Content-Type': 'application/gzip',
    'Content-Disposition': 'attachment; filename="result.gz"',
  });
  res.send(zlib.gzipSync(file.buffer));
});

app.listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
