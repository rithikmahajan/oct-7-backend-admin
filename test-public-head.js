const https = require('https');
const url = require('url');

const BUCKET = process.env.AWS_BUCKET_NAME;
const ENDPOINT = process.env.S3_ENDPOINT; // e.g., https://usc1.contabostorage.com
const key = process.argv[2];

if (!BUCKET || !ENDPOINT || !key) {
  console.error('Usage: AWS_BUCKET_NAME=... S3_ENDPOINT=... node test-public-head.js <object-key>');
  process.exit(1);
}

const endpointHost = ENDPOINT.replace(/^https?:\/\//, '').replace(/\/$/, '');
const publicUrl = `https://${BUCKET}.${endpointHost}/${key}`;

console.log('Testing HEAD for:', publicUrl);

const parsed = url.parse(publicUrl);
const req = https.request({
  hostname: parsed.hostname,
  path: parsed.path,
  method: 'HEAD'
}, (res) => {
  console.log('Status:', res.statusCode);
  console.log('Headers:', res.headers);
}).on('error', (e) => {
  console.error('Error:', e.message);
});
req.end();
