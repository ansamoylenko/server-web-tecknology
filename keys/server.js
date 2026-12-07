const express = require('express');
const multer = require('multer');
const crypto = require('crypto');

const PORT = process.env.PORT || 3004;
const LOGIN = 'ansamoylenko';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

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

// поле может прийти и файлом, и обычным текстом
function field(req, name) {
  const file = (req.files || []).find(f => f.fieldname === name);
  if (file) return file.buffer;
  if (req.body && req.body[name] !== undefined) return Buffer.from(req.body[name]);
  return null;
}

function decrypt(key, secret) {
  const candidates = [secret];
  const text = secret.toString().trim();
  if (/^[A-Za-z0-9+/=\s]+$/.test(text)) candidates.push(Buffer.from(text, 'base64'));
  for (const data of candidates) {
    try {
      return crypto.privateDecrypt(key, data);
    } catch (e) {}
  }
  throw new Error('Не удалось расшифровать');
}

app.post('/decypher', upload.any(), (req, res) => {
  const key = field(req, 'key');
  const secret = field(req, 'secret');
  if (!key || !secret) return res.status(400).type('text/plain').send('Нужны поля key и secret');
  try {
    res.type('text/plain; charset=utf-8').send(decrypt(key.toString(), secret).toString());
  } catch (e) {
    res.status(400).type('text/plain; charset=utf-8').send(e.message);
  }
});

app.listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
