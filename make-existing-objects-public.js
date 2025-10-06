#!/usr/bin/env node

const pLimit = (n) => {
  const queue = [];
  let active = 0;
  const next = () => {
    active--;
    if (queue.length) queue.shift()();
  };
  return (fn) => new Promise((resolve, reject) => {
    const run = () => {
      active++;
      fn().then((v) => { resolve(v); next(); }).catch((e) => { reject(e); next(); });
    };
    if (active < n) run(); else queue.push(run);
  });
};

const { S3Client, ListObjectsV2Command, PutObjectAclCommand } = require('@aws-sdk/client-s3');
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

async function listAllKeys(prefix) {
  const keys = [];
  let ContinuationToken;
  do {
    const res = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken }));
    (res.Contents || []).forEach((o) => keys.push(o.Key));
    ContinuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (ContinuationToken);
  return keys;
}

async function makePublic(keys) {
  const limit = pLimit(10);
  let ok = 0, fail = 0;
  await Promise.all(keys.map((Key) => limit(async () => {
    try {
      await s3.send(new PutObjectAclCommand({ Bucket: bucket, Key, ACL: 'public-read' }));
      ok++;
      if (ok % 50 === 0) console.log(`...made public: ${ok}`);
    } catch (e) {
      fail++;
      console.log(`ACL failed for ${Key}: ${e.message}`);
    }
  })));
  return { ok, fail };
}

(async () => {
  console.log(`Bucket: ${bucket}`);
  console.log('Listing all objects...');
  const keys = await listAllKeys();
  console.log(`Found ${keys.length} objects`);
  if (!keys.length) return;
  const { ok, fail } = await makePublic(keys);
  console.log(`Done. public-read set: ${ok}, failed: ${fail}`);
  console.log('Example URL format:');
  console.log(`${endpoint}/${bucket}/${encodeURI(keys[0])}`);
})();
