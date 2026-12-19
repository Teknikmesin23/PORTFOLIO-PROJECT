import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Check, X, ZoomIn } from 'lucide-react';
import type { CustomCvLocalePack } from '@/src/data/customCvTranslations';

interface CvPhotoCropModalProps {
  imageSrc: string;
  initialShape: 'rounded' | 'circle' | 'square';
  labels: CustomCvLocalePack['photoPanel'];
  onApply: (croppedDataUrl: string, shape: 'rounded' | 'circle' | 'square') => void;
  onCancel: () => void;
}

const CROP_VIEW_SIZE = 240;
const EXPORT_SIZE = 360;

export default function CvPhotoCropModal({
  imageSrc,
  initialShape,
  labels,
  onApply,
  onCancel,
}: CvPhotoCropModalProps) {
  const [shape, setShape] = useState<'rounded' | 'circle' | 'square'>(initialShape);
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState({ w: 1, h: 1 });
  const [loaded, setLoaded] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const clampOffset = (nextX: number, nextY: number, currentZoom: number) => {
    const maxPan = ((currentZoom - 1) * CROP_VIEW_SIZE) / 2 + 40;
    return {
      x: Math.max(-maxPan, Math.min(maxPan, nextX)),
      y: Math.max(-maxPan, Math.min(maxPan, nextY)),
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.origX + dx, dragRef.current.origY + dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleApplyCrop = () => {
    const img = imgRef.current;
    if (!img || !loaded) return;

    const canvas = document.createElement('canvas');
    canvas.width = EXPORT_SIZE;
    canvas.height = EXPORT_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);

    // Base cover dimensions so min side fills CROP_VIEW_SIZE at zoom = 1
    const iw = naturalSize.w || img.naturalWidth || 1;
    const ih = naturalSize.h || img.naturalHeight || 1;
    const coverScale = Math.max(CROP_VIEW_SIZE / iw, CROP_VIEW_SIZE / ih);
    const ratio = EXPORT_SIZE / CROP_VIEW_SIZE;

    const drawW = iw * coverScale * zoom * ratio;
    const drawH = ih * coverScale * zoom * ratio;
    const drawX = (EXPORT_SIZE - drawW) / 2 + offset.x * ratio;
    const drawY = (EXPORT_SIZE - drawH) / 2 + offset.y * ratio;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    onApply(croppedDataUrl, shape);
  };

  const iw = naturalSize.w || 1;
  const ih = naturalSize.h || 1;
  const coverScale = Math.max(CROP_VIEW_SIZE / iw, CROP_VIEW_SIZE / ih);
  const displayW = iw * coverScale * zoom;
  const displayH = ih * coverScale * zoom;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.cropModalTitle}
      data-testid="custom-cv-photo-crop-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div className="cv-liquid-window w-full max-w-md rounded-3xl p-5 text-[var(--text-ink)]">
        <div className="flex items-center justify-between border-b border-black/8 pb-3 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </span>
            <h3 className="text-[15px] font-bold tracking-[-0.01em]">{labels.cropModalTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={labels.cancelCropBtn}
            className="grid h-8 w-8 place-items-center rounded-full border border-black/10 bg-white/60 text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)] dark:border-white/12 dark:bg-white/8"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: CROP_VIEW_SIZE, height: CROP_VIEW_SIZE }}
            className={`relative cursor-grab overflow-hidden border-2 border-[var(--accent)] bg-[#eae6de] shadow-inner active:cursor-grabbing touch-none ${
              shape === 'circle'
                ? 'rounded-full'
                : shape === 'rounded'
                  ? 'rounded-2xl'
                  : 'rounded-[4px]'
            }`}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              onLoad={(e) => {
                const target = e.currentTarget;
                setNaturalSize({
                  w: target.naturalWidth || 1,
                  h: target.naturalHeight || 1,
                });
                setLoaded(true);
              }}
              style={{
                width: `${displayW}px`,
                height: `${displayH}px`,
                left: `${(CROP_VIEW_SIZE - displayW) / 2 + offset.x}px`,
                top: `${(CROP_VIEW_SIZE - displayH) / 2 + offset.y}px`,
              }}
              className="pointer-events-none absolute max-w-none select-none"
            />
          </div>
          <p className="mt-2 text-[11.5px] text-[var(--text-muted)]">{labels.dragHint}</p>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-[12px] font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <ZoomIn className="h-3.5 w-3.5 text-[var(--accent)]" />
                {labels.zoomLabel}
              </span>
              <span className="font-ea-mono tabular-nums text-[var(--text-muted)]">
                {zoom.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={2.4}
              step={0.05}
              value={zoom}
              onChange={(e) => {
                const nextZ = parseFloat(e.target.value);
                setZoom(nextZ);
                setOffset((prev) => clampOffset(prev.x, prev.y, nextZ));
              }}
              className="w-full accent-[var(--accent)]"
            />
          </div>

          <div>
            <p className="mb-1.5 text-[12px] font-semibold">{labels.shapeLabel}</p>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/[0.05] p-1 dark:bg-white/[0.06]">
              {(['rounded', 'circle', 'square'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShape(s)}
                  className={`h-8 rounded-lg text-[12px] font-semibold transition-colors duration-150 ${
                    shape === s
                      ? 'bg-white text-[#111] shadow-sm dark:bg-white/18 dark:text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-ink)]'
                  }`}
                >
                  {labels.shapes[s]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-black/8 pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 rounded-full border border-black/10 bg-white/70 px-4 text-[12px] font-semibold text-[var(--text-ink)] transition-colors hover:bg-white dark:border-white/12 dark:bg-white/8 dark:hover:bg-white/14"
          >
            {labels.cancelCropBtn}
          </button>
          <button
            type="button"
            data-testid="custom-cv-photo-apply"
            disabled={!loaded}
            onClick={handleApplyCrop}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4.5 text-[12px] font-bold text-white shadow-sm transition-[filter,opacity] duration-150 hover:brightness-110 disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" />
            <span>{labels.applyCropBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
