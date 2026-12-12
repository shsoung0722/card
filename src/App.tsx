import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ArtworkLightbox } from './components/ArtworkLightbox';
import { ExhibitionCard } from './components/ExhibitionCard';
import { EXHIBITION_ARTWORKS, FINISH_OPTIONS, type ArtworkItem } from './data/artwork';
import type { HoverFinish } from './utils/cardTilt';

export default function App() {
  const [finish, setFinish] = useState<HoverFinish>('prism');
  const [autoPreview, setAutoPreview] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [inspectedArtwork, setInspectedArtwork] = useState<ArtworkItem | null>(null);

  const activeFinishMeta = FINISH_OPTIONS.find((item) => item.id === finish) ?? FINISH_OPTIONS[0];

  const toggleSaveArtwork = (artworkId: string) => {
    setSavedIds((prev) => ({
      ...prev,
      [artworkId]: !prev[artworkId],
    }));
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#090B0F] text-[#F3F1EC]">
      {/* Subtle architectural gallery hairline ceiling light */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-gradient-to-b from-[#161C29]/45 via-[#0D1017]/20 to-transparent"
      />

      {/* Minimal Gallery Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1380px] items-center justify-between gap-6 px-6 py-5 sm:px-8">
        <span className="font-display text-[1.45rem] font-semibold tracking-[0.02em] text-[#F5F2EB] whitespace-nowrap shrink-0">
          Atelier Lumière
        </span>
        <span className="text-xs text-[#9C988F] whitespace-nowrap shrink-0">
          Interactive Print Quartet · 2026
        </span>
      </header>

      {/* Main Focal Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col items-center justify-center px-6 pb-10 pt-2 sm:px-8">
        <h1 className="sr-only">Atelier Lumière — Interactive Exhibition Print Cards</h1>

        <div
          data-testid="card-gallery"
          className="grid w-full grid-cols-1 justify-items-center gap-8 md:grid-cols-2 md:gap-8 xl:grid-cols-4 xl:gap-5"
        >
          {EXHIBITION_ARTWORKS.map((artwork, index) => (
            <ExhibitionCard
              key={artwork.id}
              artwork={artwork}
              finish={finish}
              autoPreview={autoPreview}
              orbitPhaseOffset={index * 0.95}
              saved={Boolean(savedIds[artwork.id])}
              onToggleSave={() => toggleSaveArtwork(artwork.id)}
              onInspect={() => setInspectedArtwork(artwork)}
            />
          ))}
        </div>

        {/* Quiet Single-Line Hover Finish & Preview Bar */}
        <section
          aria-label="호버 효과 설정"
          className="mt-10 flex flex-col items-center gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <div
              role="group"
              aria-label="광택 효과 선택"
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#11151E]/90 p-1"
            >
              {FINISH_OPTIONS.map((option) => {
                const isActive = option.id === finish;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFinish(option.id)}
                    className={`rounded-lg px-3.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872] ${
                      isActive
                        ? 'bg-[#E8B872] text-[#0B0D12] shadow-sm'
                        : 'text-[#C2BEB5] hover:bg-white/6 hover:text-[#F5F2EB]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={autoPreview}
              onClick={() => setAutoPreview((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872] ${
                autoPreview
                  ? 'border-[#E8B872]/60 bg-[#E8B872]/16 text-[#FCE6C2]'
                  : 'border-white/10 bg-[#11151E]/90 text-[#C8C4BB] hover:border-white/25 hover:text-white'
              }`}
            >
              {autoPreview ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{autoPreview ? '자동 모션 정지' : '자동 모션'}</span>
            </button>
          </div>

          <p className="text-center text-[13px] text-[#9A968D]">
            {activeFinishMeta.shortHint} · 카드 위로 마우스를 움직여 빛의 결을 확인해 보세요
          </p>
        </section>
      </main>

      {inspectedArtwork && (
        <ArtworkLightbox
          artwork={inspectedArtwork}
          open={Boolean(inspectedArtwork)}
          saved={Boolean(savedIds[inspectedArtwork.id])}
          onClose={() => setInspectedArtwork(null)}
          onToggleSave={() => toggleSaveArtwork(inspectedArtwork.id)}
        />
      )}
    </div>
  );
}
