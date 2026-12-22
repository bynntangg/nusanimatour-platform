import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Maximize2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  Destination,
  ExplorationSource,
  GalleryImage,
  VisitorMemoryUpload,
} from '../types/models';
import { useApp } from '../context/AppContext';
import { localizeDestination } from '../services/contentI18n';
import { getLocaleTag, t, tr } from '../services/i18n';

const MAX_LOCAL_ANIMATION_BYTES = 1_200_000;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

async function prepareImagePayload(file: File): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  if (
    !rawUrl ||
    typeof document === 'undefined' ||
    file.type === 'image/gif' ||
    file.size <= 350_000
  ) {
    return rawUrl;
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (val: string) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };

    const timer = window.setTimeout(() => finish(rawUrl), 450);
    const img = new Image();
    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        finish(compressed || rawUrl);
      } catch {
        finish(rawUrl);
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      finish(rawUrl);
    };
    img.src = rawUrl;
  });
}

interface DestinationVisitUploadCardProps {
  destination: Destination;
  visitSource: ExplorationSource;
  onEnlargePhoto: (photo: GalleryImage) => void;
}

export const DestinationVisitUploadCard: React.FC<DestinationVisitUploadCardProps> = ({
  destination,
  visitSource,
  onEnlargePhoto,
}) => {
  const {
    state,
    exploredSlugs,
    recordExploration,
    addVisitorUpload,
    removeVisitorUpload,
  } = useApp();
  const lang = state.user.preferences.language;
  const locDest = useMemo(
    () => localizeDestination(destination, lang),
    [destination, lang],
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const visitedHere = exploredSlugs.includes(destination.slug);

  const destinationUploads = useMemo<VisitorMemoryUpload[]>(
    () =>
      (state.visitorUploads ?? []).filter(
        (item) => item.destination_slug === destination.slug,
      ),
    [state.visitorUploads, destination.slug],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setFeedback(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const isImage = file.type.startsWith('image/');
    const isAnim = file.type.startsWith('video/') || file.type === 'image/gif';
    if (!isImage && !isAnim) {
      setSelectedFile(null);
      setErrorMsg(
        tr(lang, {
          id: 'Format berkas belum didukung. Pilih gambar (JPG/PNG/WEBP/GIF) atau animasi (MP4/WebM).',
          en: 'Unsupported format. Pick an image (JPG/PNG/WEBP/GIF) or animation/video (MP4/WebM).',
          ja: '非対応の形式です。画像 (JPG/PNG/WEBP/GIF) または動画 (MP4/WebM) を選択してください。',
          zh: '暂不支持该文件格式，请选择图片 (JPG/PNG/WEBP/GIF) 或视频 (MP4/WebM)。',
          ko: '지원하지 않는 형식입니다. 이미지(JPG/PNG/WEBP/GIF) 또는 영상(MP4/WebM)을 선택하세요.',
          fr: 'Format non pris en charge. Choisissez une image (JPG/PNG/WEBP/GIF) ou vidéo (MP4/WebM).',
        }),
      );
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmitUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg(
        tr(lang, {
          id: 'Pilih foto atau berkas animasi terlebih dahulu.',
          en: 'Please select a photo or animation file first.',
          ja: '先に写真または動画ファイルを選択してください。',
          zh: '请先选择照片或视频文件。',
          ko: '먼저 사진이나 동영상 파일을 선택해 주세요.',
          fr: 'Veuillez d’abord sélectionner une photo ou vidéo.',
        }),
      );
      return;
    }

    setProcessing(true);
    setErrorMsg(null);
    setFeedback(null);

    try {
      if (!visitedHere) {
        recordExploration(destination, visitSource);
      }

      const isGif = selectedFile.type === 'image/gif';
      const isAnimation = selectedFile.type.startsWith('video/') || isGif;
      const mediaType: 'image' | 'animation' = isAnimation ? 'animation' : 'image';

      let dataUrl = '';
      let persistedLocally = true;

      if (!isAnimation) {
        dataUrl = await prepareImagePayload(selectedFile);
      } else if (selectedFile.size <= MAX_LOCAL_ANIMATION_BYTES) {
        dataUrl = await readFileAsDataUrl(selectedFile);
      } else {
        dataUrl = URL.createObjectURL(selectedFile);
        persistedLocally = false;
      }

      const result = addVisitorUpload({
        destination_slug: destination.slug,
        destination_name: destination.name,
        media_type: mediaType,
        file_name: selectedFile.name,
        mime_type: selectedFile.type || (isAnimation ? 'video/mp4' : 'image/jpeg'),
        data_url: dataUrl,
        persisted_locally: persistedLocally,
        caption: caption.trim() || `${locDest.name}`,
        visit_source: visitSource,
      });

      setCaption('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      const xpText = result.xpAwarded > 0 ? ` (+${result.xpAwarded} XP)` : '';
      setFeedback(`${t(lang, 'uplSuccessMsg', { name: locDest.name })}${xpText}`);
    } catch {
      setErrorMsg(
        tr(lang, {
          id: 'Gagal memproses berkas unggahan. Silakan coba berkas lain.',
          en: 'Failed to process upload. Please try another file.',
          ja: 'アップロード処理に失敗しました。別のファイルでお試しください。',
          zh: '处理上传失败，请更换其他文件重试。',
          ko: '업로드 처리에 실패했습니다. 다른 파일로 시도해 주세요.',
          fr: 'Échec du traitement du fichier. Veuillez en choisir un autre.',
        }),
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="card" aria-labelledby="visit-upload-heading">
      <div className="card-body stack-md">
        <div className="row-between" style={{ gap: '0.45rem', flexWrap: 'wrap' }}>
          <div>
            <h2 id="visit-upload-heading" style={{ margin: 0, fontSize: '1.2rem' }}>
              {t(lang, 'uplHeading')}
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {t(lang, 'uplSub', { name: locDest.name })}
            </p>
          </div>

          <div className="chip-row" style={{ gap: '0.35rem' }}>
            <span className={`badge ${visitedHere ? 'badge-success' : 'badge-neutral'} badge-singleline`}>
              <CheckCircle2 size={12} aria-hidden="true" />
              {visitedHere ? t(lang, 'uplVisitedBadge') : t(lang, 'uplReadyBadge')}
            </span>
            <span className="badge badge-gold badge-singleline">
              <Sparkles size={12} aria-hidden="true" />
              {t(lang, 'uplCountBadge', { n: destinationUploads.length })}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmitUpload} className="visit-upload-form stack-sm">
          <div className="visit-upload-fields">
            <div>
              <label
                htmlFor={`visit-file-${destination.slug}`}
                style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
              >
                {t(lang, 'uplFileLabel')}
              </label>
              <input
                ref={fileInputRef}
                id={`visit-file-${destination.slug}`}
                type="file"
                accept="image/*,video/*"
                className="input visit-file-input"
                onChange={handleFileChange}
              />
            </div>

            <div>
              <label
                htmlFor={`visit-caption-${destination.slug}`}
                style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.3rem' }}
              >
                {t(lang, 'uplCaptionLabel')}
              </label>
              <input
                id={`visit-caption-${destination.slug}`}
                type="text"
                className="input"
                placeholder={t(lang, 'uplCaptionPlaceholder', { name: locDest.name })}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>
          </div>

          <div className="row-between" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {selectedFile
                ? `${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`
                : t(lang, 'uplHintDefault')}
            </span>

            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={processing}
            >
              <Upload size={15} aria-hidden="true" />
              {processing ? t(lang, 'uplProcessingBtn') : t(lang, 'uplSubmitBtn')}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="notice-banner notice-error" role="alert" style={{ marginBottom: 0 }}>
            <span>{errorMsg}</span>
          </div>
        )}

        {feedback && (
          <div className="notice-banner notice-success" role="status" style={{ marginBottom: 0 }}>
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {destinationUploads.length === 0 ? (
          <div className="visit-upload-empty">
            <Camera size={22} color="var(--brand-primary)" aria-hidden="true" />
            <span>{t(lang, 'uplEmptyText', { name: locDest.name })}</span>
          </div>
        ) : (
          <div className="visit-upload-grid" aria-label={t(lang, 'uplHeading')}>
            {destinationUploads.map((item) => (
              <article key={item.id} className="visit-upload-item">
                <div className="visit-upload-media">
                  {item.media_type === 'image' ? (
                    <img src={item.data_url} alt={item.caption || item.file_name} />
                  ) : item.mime_type === 'image/gif' ? (
                    <img src={item.data_url} alt={item.caption || item.file_name} />
                  ) : (
                    <video src={item.data_url} controls playsInline muted />
                  )}
                  <span className="badge badge-gold visit-upload-type-badge">
                    {item.media_type === 'animation' ? (
                      <>
                        <Film size={11} aria-hidden="true" />
                        {t(lang, 'uplTypeAnim')}
                      </>
                    ) : (
                      <>
                        <ImageIcon size={11} aria-hidden="true" />
                        {t(lang, 'uplTypePhoto')}
                      </>
                    )}
                  </span>
                </div>

                <div className="visit-upload-body">
                  <strong className="visit-upload-caption">{item.caption}</strong>
                  <span className="visit-upload-meta">
                    {new Date(item.uploaded_at).toLocaleDateString(getLocaleTag(lang))} •{' '}
                    {item.persisted_locally
                      ? tr(lang, {
                          id: 'Tersimpan lokal',
                          en: 'Saved locally',
                          ja: 'ローカル保存',
                          zh: '本地保存',
                          ko: '로컬 저장됨',
                          fr: 'Sauvegardé',
                        })
                      : tr(lang, {
                          id: 'Sesi aktif',
                          en: 'Current session',
                          ja: '現在セッション',
                          zh: '当前会话',
                          ko: '현재 세션',
                          fr: 'Session active',
                        })}
                  </span>
                  <div className="chip-row" style={{ marginTop: '0.35rem', gap: '0.35rem' }}>
                    {(item.media_type === 'image' || item.mime_type === 'image/gif') && (
                      <button
                        type="button"
                        className="btn btn-gold btn-sm hero-compact-btn"
                        onClick={() =>
                          onEnlargePhoto({
                            url: item.data_url,
                            alt: item.caption || item.file_name,
                            caption: item.caption,
                          })
                        }
                      >
                        <Maximize2 size={13} aria-hidden="true" />
                        {t(lang, 'galEnlargeBtn')}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm hero-compact-btn"
                      aria-label={`${t(lang, 'uplDeleteBtn')} ${item.caption}`}
                      onClick={() => removeVisitorUpload(item.id)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      {t(lang, 'uplDeleteBtn')}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
