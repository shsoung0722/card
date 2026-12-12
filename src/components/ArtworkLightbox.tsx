import { useEffect, useRef } from 'react';
import { Bookmark, X } from 'lucide-react';
import type { ArtworkItem } from '../data/artwork';

interface ArtworkLightboxProps {
  artwork: ArtworkItem;
  open: boolean;
  saved: boolean;
  onClose: () => void;
  onToggleSave: () => void;
}

export function ArtworkLightbox({
  artwork,
  open,
  saved,
  onClose,
  onToggleSave,
}: ArtworkLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-artwork-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06070B]/88 p-4 backdrop-blur-md sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-white/12 bg-[#0E1118] shadow-2xl md:grid-cols-12">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="작품 상세 닫기"
          className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#090B10]/80 text-[#EAE6DD] transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Print Preview */}
        <div className="relative bg-[#07090D] md:col-span-6">
          <img
            src={artwork.imageSrc}
            alt={artwork.imageAlt}
            referrerPolicy="no-referrer"
            className="h-72 w-full object-cover md:h-full"
          />
        </div>

        {/* Right Exhibition Monograph Info */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#C7C2B8]">
              <span className="font-mono tabular-nums text-[#E8B872]">{artwork.edition}</span>
              <span aria-hidden="true">·</span>
              <span>{artwork.location}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{artwork.year}</span>
            </div>

            <h2
              id="lightbox-artwork-title"
              className="mt-3 font-display text-[2.65rem] leading-[1.05] font-semibold tracking-[-0.01em] text-[#FAF8F4]"
            >
              {artwork.englishTitle}
            </h2>
            <p className="mt-1 text-base font-medium text-[#E5E1D8]">{artwork.koreanTitle}</p>

            <p className="mt-5 text-[14.5px] leading-[1.7] text-[#C8C4BA]">
              {artwork.curatorialNote}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
              {artwork.specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-[11.5px] text-[#9A968E]">{spec.label}</dt>
                  <dd className="mt-0.5 font-mono text-[13px] text-[#EAE6DE] tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={saved}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872] ${
                saved
                  ? 'bg-[#E8B872] text-[#0B0D12] hover:bg-[#F1C786]'
                  : 'border border-white/16 bg-white/6 text-[#F3F1EC] hover:border-white/30 hover:bg-white/12'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={saved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{saved ? '컬렉션에 저장됨' : '컬렉션에 저장'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#B8B4AC] whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872]"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
