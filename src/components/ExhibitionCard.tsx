import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Sparkles } from 'lucide-react';
import type { ArtworkItem } from '../data/artwork';
import {
  computeAutoOrbitPoint,
  computeCardOpticalState,
  getFinishTiltConfig,
  NEUTRAL_OPTICAL_STATE,
  type CardOpticalState,
  type HoverFinish,
} from '../utils/cardTilt';

interface ExhibitionCardProps {
  artwork: ArtworkItem;
  finish: HoverFinish;
  autoPreview: boolean;
  orbitPhaseOffset?: number;
  saved: boolean;
  onToggleSave: () => void;
  onInspect: () => void;
}

const FINISH_THEME: Record<
  HoverFinish,
  {
    rimPrimary: string;
    rimSecondary: string;
    sheenCore: string;
    sheenMid: string;
    haloColor: string;
    layerClass: string;
  }
> = {
  prism: {
    rimPrimary: 'rgba(246, 208, 146, 0.85)',
    rimSecondary: 'rgba(176, 208, 255, 0.36)',
    sheenCore: 'rgba(255, 244, 224, 0.25)',
    sheenMid: 'rgba(232, 184, 114, 0.09)',
    haloColor: 'radial-gradient(circle at 50% 42%, rgba(232, 178, 102, 0.24), rgba(56, 84, 134, 0.18) 52%, transparent 74%)',
    layerClass: 'card-prism-foil',
  },
  crystal: {
    rimPrimary: 'rgba(220, 238, 255, 0.9)',
    rimSecondary: 'rgba(140, 188, 250, 0.38)',
    sheenCore: 'rgba(240, 248, 255, 0.32)',
    sheenMid: 'rgba(170, 210, 255, 0.1)',
    haloColor: 'radial-gradient(circle at 50% 42%, rgba(154, 198, 255, 0.22), rgba(46, 72, 122, 0.18) 54%, transparent 74%)',
    layerClass: 'card-glass-refraction',
  },
  velvet: {
    rimPrimary: 'rgba(240, 192, 124, 0.65)',
    rimSecondary: 'rgba(196, 140, 82, 0.22)',
    sheenCore: 'rgba(255, 226, 178, 0.22)',
    sheenMid: 'rgba(224, 158, 86, 0.08)',
    haloColor: 'radial-gradient(circle at 50% 44%, rgba(226, 162, 88, 0.26), rgba(88, 62, 46, 0.14) 54%, transparent 74%)',
    layerClass: 'card-velvet-spot',
  },
};

function lerp(current: number, target: number, alpha: number): number {
  return current + (target - current) * alpha;
}

export function ExhibitionCard({
  artwork,
  finish,
  autoPreview,
  orbitPhaseOffset = 0,
  saved,
  onToggleSave,
  onInspect,
}: ExhibitionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const targetRef = useRef<CardOpticalState>(NEUTRAL_OPTICAL_STATE);
  const currentRef = useRef<CardOpticalState>(NEUTRAL_OPTICAL_STATE);
  const activeRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const finishRef = useRef<HoverFinish>(finish);

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const handleChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const isEngaged = isHovered || autoPreview;

  useEffect(() => {
    activeRef.current = isEngaged;
    if (!isEngaged) {
      targetRef.current = NEUTRAL_OPTICAL_STATE;
    }
  }, [isEngaged]);

  // Smooth spring-damped animation loop writing directly to CSS custom properties
  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const applyOpticalVars = (state: CardOpticalState, engaged: boolean) => {
      const el = cardRef.current;
      if (!el) return;

      const scale = engaged && !reducedMotionRef.current ? 1.022 : 1;
      const liftY = engaged && !reducedMotionRef.current ? -6 : 0;

      el.style.transform = `translate3d(0, ${liftY}px, 0) rotateX(${state.rotateX}deg) rotateY(${state.rotateY}deg) scale3d(${scale}, ${scale}, 1)`;
      el.style.boxShadow = `${state.shadowX}px ${state.shadowY}px ${engaged ? 54 : 34}px -14px rgba(0, 0, 0, ${engaged ? 0.78 : 0.62}), 0 1px 0 rgba(255, 255, 255, 0.06) inset`;

      el.style.setProperty('--pointer-x', `${state.pointerXPercent}%`);
      el.style.setProperty('--pointer-y', `${state.pointerYPercent}%`);
      el.style.setProperty('--media-x', `${state.mediaX}px`);
      el.style.setProperty('--media-y', `${state.mediaY}px`);
      el.style.setProperty('--media-scale', engaged && !reducedMotionRef.current ? '1.07' : '1.01');
      el.style.setProperty('--fg-x', `${state.foregroundX}px`);
      el.style.setProperty('--fg-y', `${state.foregroundY}px`);
      el.style.setProperty('--foil-angle', `${state.foilAngleDeg}deg`);
      el.style.setProperty('--foil-pos-x', `${state.foilPosX}%`);
      el.style.setProperty('--foil-pos-y', `${state.foilPosY}%`);

      const halo = haloRef.current;
      if (halo) {
        const haloX = state.normX * 26;
        const haloY = state.normY * 22;
        const haloScale = engaged ? 1.06 : 0.94;
        halo.style.transform = `translate3d(${haloX}px, ${haloY}px, 0) scale(${haloScale})`;
        halo.style.opacity = engaged ? '0.92' : '0.36';
      }
    };

    const tick = (now: number) => {
      const el = cardRef.current;
      if (autoPreview && !isHovered && el) {
        const rect = el.getBoundingClientRect();
        const elapsed = (now - startTime) / 1000;
        const pt = computeAutoOrbitPoint(elapsed, rect.width, rect.height, orbitPhaseOffset);
        targetRef.current = computeCardOpticalState(pt.x, pt.y, rect.width, rect.height, {
          ...getFinishTiltConfig(finishRef.current),
          reducedMotion: reducedMotionRef.current,
        });
      }

      const cur = currentRef.current;
      const tgt = targetRef.current;
      const alpha = activeRef.current ? 0.14 : 0.1;

      const next: CardOpticalState = {
        normX: lerp(cur.normX, tgt.normX, alpha),
        normY: lerp(cur.normY, tgt.normY, alpha),
        pointerXPercent: lerp(cur.pointerXPercent, tgt.pointerXPercent, alpha),
        pointerYPercent: lerp(cur.pointerYPercent, tgt.pointerYPercent, alpha),
        rotateX: lerp(cur.rotateX, tgt.rotateX, alpha),
        rotateY: lerp(cur.rotateY, tgt.rotateY, alpha),
        mediaX: lerp(cur.mediaX, tgt.mediaX, alpha),
        mediaY: lerp(cur.mediaY, tgt.mediaY, alpha),
        foregroundX: lerp(cur.foregroundX, tgt.foregroundX, alpha),
        foregroundY: lerp(cur.foregroundY, tgt.foregroundY, alpha),
        shadowX: lerp(cur.shadowX, tgt.shadowX, alpha),
        shadowY: lerp(cur.shadowY, tgt.shadowY, alpha),
        foilAngleDeg: lerp(cur.foilAngleDeg, tgt.foilAngleDeg, alpha),
        foilPosX: lerp(cur.foilPosX, tgt.foilPosX, alpha),
        foilPosY: lerp(cur.foilPosY, tgt.foilPosY, alpha),
        edgeIntensity: lerp(cur.edgeIntensity, tgt.edgeIntensity, alpha),
      };

      currentRef.current = next;
      applyOpticalVars(next, activeRef.current);

      const delta =
        Math.abs(next.rotateX - tgt.rotateX) +
        Math.abs(next.rotateY - tgt.rotateY) +
        Math.abs(next.pointerXPercent - tgt.pointerXPercent);

      if (activeRef.current || delta > 0.02) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = tgt;
        applyOpticalVars(tgt, false);
        rafId = 0;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [autoPreview, isHovered, finish, orbitPhaseOffset]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    targetRef.current = computeCardOpticalState(localX, localY, rect.width, rect.height, {
      ...getFinishTiltConfig(finish),
      reducedMotion: reducedMotionRef.current,
    });
    if (!isHovered) setIsHovered(true);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsHovered(true);
    handlePointerMove(e);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    if (!autoPreview) {
      targetRef.current = NEUTRAL_OPTICAL_STATE;
    }
  };

  const theme = FINISH_THEME[finish];

  return (
    <div className="relative flex w-full items-center justify-center card-stage-perspective">
      {/* Subtle museum ambient bloom behind the card */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 rounded-[48px] blur-3xl transition-opacity duration-500 ease-out"
        style={{ background: theme.haloColor, opacity: 0.36 }}
      />

      {/* Interactive 3D Exhibition Card Shell (outer radius 24px, 1px rim -> inner 23px) */}
      <article
        ref={cardRef}
        data-testid="exhibition-card"
        data-card-id={artwork.id}
        data-hovered={isEngaged ? 'true' : 'false'}
        data-effect={finish}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          {
            '--rim-primary': theme.rimPrimary,
            '--rim-secondary': theme.rimSecondary,
            '--sheen-core': theme.sheenCore,
            '--sheen-mid': theme.sheenMid,
          } as React.CSSProperties
        }
        className="group relative w-[min(88vw,384px)] md:w-full md:max-w-[380px] xl:max-w-[324px] aspect-[3/4] rounded-[24px] p-[1px] card-3d-shell select-none"
      >
        {/* Dynamic cursor-tracking illuminated edge border */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[24px] card-rim-border transition-opacity duration-300 ${
            isEngaged ? 'opacity-100' : 'opacity-45'
          }`}
        />

        {/* Static subtle fallback rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[24px] border border-white/10"
        />

        {/* Inner Card Surface */}
        <div className="relative h-full w-full overflow-hidden rounded-[23px] bg-[#0D1119] card-inner-bevel">
          {/* Resilient Artwork Background Layer with smooth parallax */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#172133] via-[#0F1522] to-[#090B10]">
            {!imgError ? (
              <img
                src={artwork.imageSrc}
                alt={artwork.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="pointer-events-none h-full w-full object-cover card-depth-media"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
                <Sparkles className="h-7 w-7 text-[#E8B872]/80" aria-hidden="true" />
                <p className="font-display text-2xl text-[#F3F1EC]">
                  {artwork.englishTitle}
                </p>
              </div>
            )}
          </div>

          {/* Measured luminance scrim ensuring crisp >= 4.5:1 text contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090F]/95 via-[#07090F]/38 to-[#07090F]/18 transition-opacity duration-300"
          />

          {/* Top delicate vignette for clean header legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#07090F]/65 to-transparent"
          />

          {/* Optical Specular Glare Layer */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 card-specular-sheen transition-opacity duration-300 ${
              isEngaged ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Finish-Specific Foil / Glass / Velvet Layer */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${theme.layerClass} transition-opacity duration-350 ${
              isEngaged ? 'opacity-95' : 'opacity-0'
            }`}
          />

          {/* Subtle archival texture micro-grid visible only under specular light */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 card-fine-grain transition-opacity duration-350 ${
              isEngaged ? 'opacity-25' : 'opacity-0'
            }`}
          />

          {/* Card Content Layer (layered parallax on hover, exact 2D hit-testing) */}
          <div className="relative z-20 flex h-full flex-col justify-between p-5 sm:p-6 xl:p-5">
            {/* Top Unboxed Metadata Row + Collector Bookmark */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pt-1 text-[11.5px] tracking-[0.02em] text-[#E6E2D8]/85 xl:text-[11px]">
                <span className="font-mono tabular-nums text-[#F3D5A2]">{artwork.edition}</span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span>{artwork.location}</span>
              </div>

              <button
                type="button"
                onClick={onToggleSave}
                aria-label={
                  saved
                    ? `${artwork.koreanTitle} 컬렉션 저장 해제`
                    : `${artwork.koreanTitle} 컬렉션에 저장`
                }
                aria-pressed={saved}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872] cursor-pointer ${
                  saved
                    ? 'border-[#E8B872]/60 bg-[#E8B872]/20 text-[#F6D39A]'
                    : 'border-white/15 bg-[#090B10]/45 text-[#E8E4DB]/80 hover:border-white/35 hover:bg-[#090B10]/70 hover:text-white'
                }`}
              >
                <Bookmark
                  className="h-4 w-4 transition-transform duration-200"
                  fill={saved ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Bottom Editorial Title & Graceful Hover Reveal */}
            <div className="card-depth-foreground">
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#E8B872]/90 tabular-nums">
                {artwork.year}
              </p>

              <h2 className="mt-1 font-display text-[2.3rem] leading-[1.03] font-semibold tracking-[-0.01em] text-[#FAF8F4] text-balance xl:text-[2.2rem]">
                {artwork.englishTitle}
              </h2>

              <p className="mt-1.5 text-[14.5px] font-medium tracking-[-0.01em] text-[#E8E4DC]/95 xl:text-[14px]">
                {artwork.koreanTitle}
              </p>

              <p className="mt-2 text-[13px] leading-[1.58] text-[#D7D4CC]/85 xl:text-[12.5px]">
                {artwork.summary}
              </p>

              {/* Animated hairline rule that draws across on hover */}
              <div className="mt-3.5 h-px w-full overflow-hidden bg-white/12">
                <div
                  aria-hidden="true"
                  className={`h-full w-full origin-left bg-gradient-to-r from-[#E8B872]/90 via-[#F7E0B5]/80 to-transparent transition-transform duration-400 ease-out ${
                    isEngaged ? 'scale-x-100' : 'scale-x-[0.22]'
                  }`}
                />
              </div>

              {/* Footer EXIF + Inspect Print Action */}
              <div
                className={`mt-3.5 flex items-center justify-between gap-2 transition-all duration-300 ease-out ${
                  isEngaged
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-1 opacity-80 group-focus-within:translate-y-0 group-focus-within:opacity-100'
                }`}
              >
                <div className="min-w-0 truncate text-[11px] font-mono text-[#CFCBC1]/85 tabular-nums whitespace-nowrap">
                  {artwork.cameraSummary}
                </div>

                <button
                  type="button"
                  onClick={onInspect}
                  aria-label={`${artwork.koreanTitle} 작품 보기`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E8B872]/40 bg-[#E8B872]/14 px-3 py-1.5 text-[12px] font-medium text-[#FCE6C2] whitespace-nowrap transition-all duration-200 hover:border-[#E8B872]/80 hover:bg-[#E8B872]/24 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8B872] cursor-pointer"
                >
                  <span>작품 보기</span>
                  <ArrowUpRight
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      isEngaged ? 'translate-x-0.5 -translate-y-0.5' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
