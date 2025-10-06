#!/usr/bin/env node

const https = require('https');
const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
require('dotenv').config();

const bucket = process.env.AWS_BUCKET_NAME;
const endpoint = process.env.S3_ENDPOINT?.replace(/\/$/, '');

if (!bucket || !endpoint) {
  console.error('Missing AWS_BUCKET_NAME or S3_ENDPOINT in env');
  process.exit(1);
}

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-central-1',
  endpoint,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

function headUrl(url) {
  return new Promise((resolve) => {
    const req = https.request(url, { method: 'HEAD' }, (res) => {
      resolve({ statusCode: res.statusCode, headers: res.headers });
    });
    req.on('error', (err) => resolve({ error: err.message }));
    req.end();
  });
}

(async () => {
  console.log('Listing up to 5 objects from bucket:', bucket);
  const list = await s3.send(new ListObjectsV2Command({ Bucket: bucket, MaxKeys: 5 }));
  const contents = list.Contents || [];
  if (contents.length === 0) {
    console.log('No objects found to test. Upload one and re-run.');
    return;
  }
  for (const obj of contents) {
    const key = obj.Key;
    const url = `${endpoint}/${bucket}/${encodeURI(key)}`;
    const result = await headUrl(url);
    console.log(`\nKey: ${key}`);
    console.log(`URL: ${url}`);
    if (result.error) {
      console.log('HEAD error:', result.error);
    } else {
      console.log('Status:', result.statusCode);
      console.log('Content-Type:', result.headers['content-type']);
      console.log('Cache-Control:', result.headers['cache-control']);
    }
  }
})();
