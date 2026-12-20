export interface MediaEnvConfig {
  VITE_SUPABASE_PUBLIC_URL?: string;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_STORAGE_BUCKET?: string;
  VITE_MEDIA_BASE_URL?: string;
  VITE_R2_PUBLIC_URL?: string;
}

function decodeSegmentSafely(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Derives the public media base URL from Supabase Storage env vars
 * (`VITE_SUPABASE_PUBLIC_URL` or `VITE_SUPABASE_URL` + `VITE_SUPABASE_STORAGE_BUCKET`)
 * or generic external media env vars (`VITE_MEDIA_BASE_URL` / `VITE_R2_PUBLIC_URL`).
 */
export function buildMediaBaseUrl(env?: MediaEnvConfig): string {
  if (!env) return '';

  const supabasePublic = env.VITE_SUPABASE_PUBLIC_URL?.trim();
  if (supabasePublic) {
    return supabasePublic.replace(/\/+$/, '');
  }

  const supabaseUrl = env.VITE_SUPABASE_URL?.trim();
  if (supabaseUrl) {
    const cleanProjectUrl = supabaseUrl.replace(/\/+$/, '');
    const bucket = env.VITE_SUPABASE_STORAGE_BUCKET?.trim() || 'nusanimatour-media';
    return `${cleanProjectUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}`;
  }

  const generic =
    env.VITE_MEDIA_BASE_URL?.trim() ||
    env.VITE_R2_PUBLIC_URL?.trim() ||
    '';
  return generic.replace(/\/+$/, '');
}

export function getConfiguredMediaBaseUrl(): string {
  return buildMediaBaseUrl(import.meta.env);
}

/**
 * Resolves relative `/aset/...` media paths to an external storage public URL
 * (such as Supabase Storage) when configured, falling back to local `/aset/...`
 * serving during local development.
 */
export function resolveMediaUrl(
  rawUrl: string | undefined,
  baseUrl: string = getConfiguredMediaBaseUrl(),
): string {
  const trimmed = rawUrl?.trim() ?? '';
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  if (!cleanBase) {
    return trimmed;
  }

  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const encodedPath = cleanPath
    .split('/')
    .map((segment, index) => (index === 0 ? segment : encodeURIComponent(decodeSegmentSafely(segment))))
    .join('/');

  return `${cleanBase}${encodedPath}`;
}
