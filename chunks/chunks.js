const https = require('https');

const body = 'login=ansamoylenko';

const req = https.request('https://web-scriptor.ru/api/chunks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(body),
  },
}, res => {
  let count = 0;
  res.on('data', chunk => {
    count++;
    console.log(`chunk ${count}: ${chunk}`);
  });
  res.on('end', () => console.log(`data сработало ${count} раз`));
});
req.end(body);
