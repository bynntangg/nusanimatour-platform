import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, statSync } from 'node:fs';
import https from 'node:https';
import { extname, join, relative } from 'node:path';

const ROOT = process.cwd();
const ASSET_DIR = join(ROOT, 'public', 'aset');
const DRY_RUN = process.argv.includes('--dry-run');
const TUS_THRESHOLD_BYTES = 6 * 1024 * 1024; // 6 MB
const TUS_CHUNK_SIZE = 6 * 1024 * 1024; // 6 MB recommended by Supabase TUS
const FREE_PLAN_MAX_BYTES = 50 * 1024 * 1024; // 50 MB limit on Supabase Free Plan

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

function httpRequest(targetUrl, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(targetUrl);
    const bodyBuf = body === null ? null : Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
    const finalHeaders = { ...headers };
    if (bodyBuf && !finalHeaders['Content-Length'] && !finalHeaders['content-length']) {
      finalHeaders['Content-Length'] = String(bodyBuf.length);
    }

    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port || 443,
        path: `${url.pathname}${url.search}`,
        method,
        headers: finalHeaders,
      },
      (res) => {
        const chunks = [];
        res.on('data', (d) => chunks.push(d));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          resolve({ status: res.statusCode ?? 500, headers: res.headers, body: text });
        });
      },
    );
    req.on('error', reject);
    if (bodyBuf && bodyBuf.length > 0) req.write(bodyBuf);
    req.end();
  });
}

async function ensurePublicBucket(supabaseUrl, serviceKey, bucket) {
  const res = await httpRequest(`${supabaseUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id: bucket, name: bucket, public: true }),
  });

  if (res.status >= 200 && res.status < 300) {
    console.log(`✓ Bucket publik "${bucket}" berhasil dibuat.`);
    return;
  }
  if (res.status === 409 || res.body.includes('already exists')) {
    await httpRequest(`${supabaseUrl}/storage/v1/bucket/${encodeURIComponent(bucket)}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ public: true }),
    });
    return;
  }
  throw new Error(`Gagal memeriksa/membuat bucket "${bucket}" (HTTP ${res.status}): ${res.body}`);
}

async function uploadStandard(supabaseUrl, serviceKey, bucket, relKey, filePath, contentType) {
  const data = readFileSync(filePath);
  const encodedKey = relKey.split('/').map(encodeURIComponent).join('/');
  const res = await httpRequest(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedKey}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': contentType,
      'cache-control': '31536000',
      'x-upsert': 'true',
    },
    body: data,
  });

  if (res.status < 200 || res.status >= 300) {
    throw new Error(`HTTP ${res.status} saat unggah ${relKey}: ${res.body}`);
  }
  console.log(`  ✓ Terunggah via Standard Upload (${(data.length / (1024 * 1024)).toFixed(2)} MB)`);
}

function encodeMetaB64(value) {
  return Buffer.from(String(value), 'utf8').toString('base64');
}

async function uploadTusResumable(supabaseUrl, serviceKey, bucket, relKey, filePath, contentType, fileSize) {
  const metadata = [
    `bucketName ${encodeMetaB64(bucket)}`,
    `objectName ${encodeMetaB64(relKey)}`,
    `contentType ${encodeMetaB64(contentType)}`,
    `cacheControl ${encodeMetaB64('31536000')}`,
  ].join(',');

  const createRes = await httpRequest(`${supabaseUrl}/storage/v1/upload/resumable`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'x-upsert': 'true',
      'Tus-Resumable': '1.0.0',
      'Upload-Length': String(fileSize),
      'Upload-Metadata': metadata,
    },
  });

  if (createRes.status === 413 || createRes.body.toLowerCase().includes('maximum allowed size')) {
    throw new Error(
      `HTTP 413 (${relKey} melebihi batas paket Supabase Free Plan 50 MB). Kompres file ke < 50 MB atau gunakan paket Supabase Pro.`,
    );
  }
  if (createRes.status < 200 || createRes.status >= 300 || !createRes.headers.location) {
    throw new Error(`Gagal memulai TUS upload (HTTP ${createRes.status}): ${createRes.body}`);
  }

  const uploadUrl = new URL(createRes.headers.location, supabaseUrl).toString();
  const totalChunks = Math.ceil(fileSize / TUS_CHUNK_SIZE);
  const fd = openSync(filePath, 'r');

  try {
    let offset = 0;
    let part = 0;
    while (offset < fileSize) {
      part += 1;
      const len = Math.min(TUS_CHUNK_SIZE, fileSize - offset);
      const buf = Buffer.allocUnsafe(len);
      readSync(fd, buf, 0, len, offset);

      const patchRes = await httpRequest(uploadUrl, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          'Tus-Resumable': '1.0.0',
          'Upload-Offset': String(offset),
          'Content-Type': 'application/offset+octet-stream',
        },
        body: buf,
      });

      if (patchRes.status < 200 || patchRes.status >= 300) {
        throw new Error(`Gagal PATCH chunk ${part}/${totalChunks} (HTTP ${patchRes.status}): ${patchRes.body}`);
      }

      const nextOffset = Number(patchRes.headers['upload-offset'] ?? offset + len);
      offset = Number.isFinite(nextOffset) && nextOffset > offset ? nextOffset : offset + len;
      console.log(`  • Bagian ${part}/${totalChunks} terunggah (${Math.round((offset / fileSize) * 100)}%)`);
    }
  } finally {
    closeSync(fd);
  }
  console.log(`  ✓ Selesai TUS Resumable Upload (${(fileSize / (1024 * 1024)).toFixed(2)} MB)`);
}

const fileEnv = {
  ...readEnvFile(join(ROOT, '.env')),
  ...readEnvFile(join(ROOT, '.env.local')),
};
const env = { ...fileEnv, ...process.env };

const supabaseUrl = (env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const bucket = (env.VITE_SUPABASE_STORAGE_BUCKET || 'nusanimatour-media').trim();
const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

const files = collectFiles(ASSET_DIR);
if (files.length === 0) {
  console.log('Tidak ada berkas media di public/aset untuk diunggah.');
  process.exit(0);
}

console.log(`Target Supabase Storage Bucket: ${bucket}`);
console.log(`Node Runtime: ${process.version} (Native HTTPS + TUS Resumable Upload)`);
console.log(`Total berkas ditemukan: ${files.length}\n`);

let hasOverFreeLimit = false;
for (const filePath of files) {
  const relKey = relative(join(ROOT, 'public'), filePath).replace(/\\/g, '/');
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const size = statSync(filePath).size;
  const sizeMb = (size / (1024 * 1024)).toFixed(2);
  const mode = size > TUS_THRESHOLD_BYTES
    ? `TUS Resumable (${Math.ceil(size / TUS_CHUNK_SIZE)} bagian × 6 MB)`
    : 'Standard Upload';
  const overFree = size > FREE_PLAN_MAX_BYTES;
  if (overFree) hasOverFreeLimit = true;

  console.log(
    `• ${relKey} (${sizeMb} MB, ${contentType}) [${mode}]${overFree ? ' [PERINGATAN: > 50 MB Free Plan]' : ''}`,
  );
}

if (hasOverFreeLimit) {
  console.log(
    '\n[Catatan Supabase Free Plan]: Batas maksimal per berkas pada paket Free adalah 50 MB (total 1 GB).\n' +
    'Berkas > 50 MB akan ditolak (HTTP 413) di paket Free — kompres video ke <= 45 MB terlebih dahulu atau gunakan paket Pro.',
  );
}

if (DRY_RUN) {
  console.log('\n[Dry Run selesai] Isi VITE_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY di .env.local lalu jalankan `npm run media:supabase`.');
  process.exit(0);
}

if (!supabaseUrl || !serviceKey) {
  console.error(
    '\nLengkapi VITE_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local terlebih dahulu.',
  );
  process.exit(1);
}

await ensurePublicBucket(supabaseUrl, serviceKey, bucket);

for (const filePath of files) {
  const relKey = relative(join(ROOT, 'public'), filePath).replace(/\\/g, '/');
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const size = statSync(filePath).size;
  console.log(`\nMengunggah ${relKey}...`);
  if (size > TUS_THRESHOLD_BYTES) {
    await uploadTusResumable(supabaseUrl, serviceKey, bucket, relKey, filePath, contentType, size);
  } else {
    await uploadStandard(supabaseUrl, serviceKey, bucket, relKey, filePath, contentType);
  }
}

console.log('\nSelesai mengunggah ke Supabase Storage!');
console.log(
  `URL publik media Anda: ${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/aset/video/danau%20toba.mp4`,
);
