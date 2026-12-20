import crypto from 'node:crypto';
import { existsSync, openSync, readFileSync, readSync, closeSync, readdirSync, statSync } from 'node:fs';
import https from 'node:https';
import { extname, join, relative } from 'node:path';

const ROOT = process.cwd();
const ASSET_DIR = join(ROOT, 'public', 'aset');
const DRY_RUN = process.argv.includes('--dry-run');
const PART_SIZE = 10 * 1024 * 1024; // 10 MB per part for Cloudflare R2 multipart upload

const MIME_MAP = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

function readEnvFile(filePath) {
  const env = {};
  if (!existsSync(filePath)) return env;
  for (const rawLine of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq > 0) {
      env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
  return env;
}

function collectFiles(dir) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (entry !== '.gitkeep') {
      results.push(full);
    }
  }
  return results;
}

function encodeRfc3986(str) {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function hmacSha256(key, data) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(bufOrStr) {
  return crypto.createHash('sha256').update(bufOrStr).digest('hex');
}

function s3Request({
  accountId,
  accessKeyId,
  secretAccessKey,
  method,
  bucket,
  key,
  query = {},
  headers = {},
  body = Buffer.alloc(0),
}) {
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalPath =
    '/' + [bucket, ...key.split('/')].map((seg) => encodeRfc3986(seg)).join('/');

  const sortedQuery = Object.keys(query)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${query[k] === '' ? '' : encodeRfc3986(String(query[k]))}`)
    .join('&');

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';

  const bodyBuf = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
  const payloadHash = sha256Hex(bodyBuf);

  const lowerHeaders = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  for (const [hk, hv] of Object.entries(headers)) {
    if (hv !== undefined) {
      lowerHeaders[hk.toLowerCase()] = String(hv).trim();
    }
  }
  if (bodyBuf.length > 0) {
    lowerHeaders['content-length'] = String(bodyBuf.length);
  }

  const headerKeys = Object.keys(lowerHeaders).sort();
  const canonicalHeaders = headerKeys.map((k) => `${k}:${lowerHeaders[k]}\n`).join('');
  const signedHeaders = headerKeys.join(';');

  const canonicalRequest = [
    method,
    canonicalPath,
    sortedQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const reqHeaders = { ...lowerHeaders, authorization };
  const pathWithQuery = sortedQuery ? `${canonicalPath}?${sortedQuery}` : canonicalPath;

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: host,
        port: 443,
        path: pathWithQuery,
        method,
        headers: reqHeaders,
      },
      (res) => {
        const chunks = [];
        res.on('data', (d) => chunks.push(d));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if ((res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300) {
            resolve({ status: res.statusCode, headers: res.headers, body: text });
          } else {
            reject(new Error(`HTTP ${res.statusCode} ${method} ${pathWithQuery}: ${text}`));
          }
        });
      },
    );
    req.on('error', reject);
    if (bodyBuf.length > 0) req.write(bodyBuf);
    req.end();
  });
}

async function uploadSingleFile(cfg, filePath, relKey, contentType, fileSize) {
  const data = readFileSync(filePath);
  await s3Request({
    ...cfg,
    method: 'PUT',
    key: relKey,
    headers: {
      'content-type': contentType,
      'cache-control': 'public, max-age=31536000, immutable',
    },
    body: data,
  });
  console.log(`  ✓ Selesai (${(fileSize / (1024 * 1024)).toFixed(2)} MB)`);
}

async function uploadMultipartFile(cfg, filePath, relKey, contentType, fileSize) {
  const initRes = await s3Request({
    ...cfg,
    method: 'POST',
    key: relKey,
    query: { uploads: '' },
    headers: {
      'content-type': contentType,
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });

  const uploadIdMatch = initRes.body.match(/<UploadId>([^<]+)<\/UploadId>/);
  if (!uploadIdMatch) {
    throw new Error(`UploadId tidak ditemukan saat inisialisasi multipart: ${initRes.body}`);
  }
  const uploadId = uploadIdMatch[1];
  const partCount = Math.ceil(fileSize / PART_SIZE);
  const parts = [];
  const fd = openSync(filePath, 'r');

  try {
    for (let i = 0; i < partCount; i += 1) {
      const partNumber = i + 1;
      const start = i * PART_SIZE;
      const len = Math.min(PART_SIZE, fileSize - start);
      const buf = Buffer.allocUnsafe(len);
      readSync(fd, buf, 0, len, start);

      const partRes = await s3Request({
        ...cfg,
        method: 'PUT',
        key: relKey,
        query: { partNumber, uploadId },
        body: buf,
      });

      const etag = partRes.headers.etag || '';
      parts.push({ partNumber, etag });
      console.log(`  • Bagian ${partNumber}/${partCount} terunggah`);
    }

    const completeXml =
      `<CompleteMultipartUpload>` +
      parts.map((p) => `<Part><PartNumber>${p.partNumber}</PartNumber><ETag>${p.etag}</ETag></Part>`).join('') +
      `</CompleteMultipartUpload>`;

    await s3Request({
      ...cfg,
      method: 'POST',
      key: relKey,
      query: { uploadId },
      headers: { 'content-type': 'application/xml' },
      body: completeXml,
    });
    console.log(`  ✓ Selesai multipart (${partCount} bagian)`);
  } catch (err) {
    try {
      await s3Request({
        ...cfg,
        method: 'DELETE',
        key: relKey,
        query: { uploadId },
      });
    } catch {
      // Ignore abort failure
    }
    throw err;
  } finally {
    closeSync(fd);
  }
}

const fileEnv = {
  ...readEnvFile(join(ROOT, '.env')),
  ...readEnvFile(join(ROOT, '.env.local')),
};
const env = { ...fileEnv, ...process.env };

const accountId = env.CLOUDFLARE_ACCOUNT_ID?.trim() || '';
const bucket = env.CLOUDFLARE_R2_BUCKET?.trim() || 'nusanimatour-media';
const accessKeyId = env.CLOUDFLARE_R2_ACCESS_KEY_ID?.trim() || '';
const secretAccessKey = env.CLOUDFLARE_R2_SECRET_ACCESS_KEY?.trim() || '';

const files = collectFiles(ASSET_DIR);
if (files.length === 0) {
  console.log('Tidak ada berkas media di public/aset untuk diunggah.');
  process.exit(0);
}

console.log(`Target R2 Bucket: ${bucket}`);
console.log(`Node Runtime: ${process.version} (S3 SigV4 native, tanpa perlu Wrangler)`);
console.log(`Total berkas ditemukan: ${files.length}\n`);

for (const filePath of files) {
  const relKey = relative(join(ROOT, 'public'), filePath).replace(/\\/g, '/');
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const size = statSync(filePath).size;
  const sizeMb = (size / (1024 * 1024)).toFixed(2);
  const mode = size > PART_SIZE ? `Multipart (${Math.ceil(size / PART_SIZE)} bagian)` : 'Single PUT';

  console.log(`• ${relKey} (${sizeMb} MB, ${contentType}) [${mode}]`);
  if (DRY_RUN) continue;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    console.error(
      '\nLengkapi CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_R2_ACCESS_KEY_ID, dan CLOUDFLARE_R2_SECRET_ACCESS_KEY di .env.local terlebih dahulu.',
    );
    process.exit(1);
  }

  const cfg = { accountId, accessKeyId, secretAccessKey, bucket };
  if (size > PART_SIZE) {
    await uploadMultipartFile(cfg, filePath, relKey, contentType, size);
  } else {
    await uploadSingleFile(cfg, filePath, relKey, contentType, size);
  }
}

if (DRY_RUN) {
  console.log('\n[Dry Run selesai] Siap unggah ke Cloudflare R2 via `npm run media:r2` setelah kredensial R2 diisi di .env.local.');
} else {
  console.log('\nSemua media berhasil diunggah ke Cloudflare R2!');
  console.log('Pastikan VITE_R2_PUBLIC_URL=<URL publik bucket r2.dev/custom domain> sudah dipasang di .env.local & Vercel.');
}
