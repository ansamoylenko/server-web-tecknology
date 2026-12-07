const express = require('express');
const multer = require('multer');

const PORT = process.env.PORT || 3005;
const LOGIN = 'ansamoylenko';

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': '*',
    'Access-Control-Allow-Headers': 'Access-Control-Allow-Headers, Content-Type, x-author, ngrok-skip-browser-warning',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get(['/login', '/login/'], (req, res) => {
  res.type('text/plain; charset=utf-8').send(LOGIN);
});

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// ширина и высота лежат в чанке IHDR сразу после сигнатуры
function pngSize(buf) {
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

app.post(['/size2json', '/size2json/'], upload.any(), (req, res) => {
  const file = (req.files || []).find(f => f.fieldname === 'image') || (req.files || [])[0];
  const size = file && pngSize(file.buffer);
  if (!size) return res.status(400).json({ error: 'Нужен PNG в поле image' });
  res.json(size);
});

app.listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));
