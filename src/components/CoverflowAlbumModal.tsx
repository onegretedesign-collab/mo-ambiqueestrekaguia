import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  Play,
  Maximize2,
  Hand,
  MapPin,
  Video,
  Image as ImageIcon,
  FolderOpen,
} from "lucide-react";

export interface CoverflowMediaItem {
  id: string;
  src: string;
  fallbackSrc?: string;
  caption?: string;
  isVideo?: boolean;
  videoEmbedUrl?: string;
  isHorizontalVideo?: boolean;
  downloadUrl?: string;
  downloadName?: string;
  externalUrl?: string;
}

export interface CoverflowAlbum {
  id: string;
  tabLabel: string;
  tabCount?: number;
  title: string;
  subtitle?: string;
  dateLabel?: string;
  locationLabel?: string;
  meta?: string;
  externalUrl?: string;
  externalLabel?: string;
  items: CoverflowMediaItem[];
}

interface CoverflowAlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
  kicker: string;
  summaryText?: string;
  modalTitle?: string;
  albums: CoverflowAlbum[];
  activeAlbumId: string;
  onSelectAlbum: (albumId: string) => void;
  footerLeft?: string;
  footerRight?: string;
}

function useViewportSize() {
  const [size, setSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return size;
}

export const CoverflowAlbumModal: React.FC<CoverflowAlbumModalProps> = ({
  isOpen,
  onClose,
  kicker,
  summaryText,
  modalTitle,
  albums,
  activeAlbumId,
  onSelectAlbum,
  footerLeft,
  footerRight,
}) => {
  const { width: viewportWidth, height: viewportHeight } = useViewportSize();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});

  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    startTime: number;
    lockedAxis: "x" | "y" | null;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    startTime: 0,
    lockedAxis: null,
    moved: false,
  });

  const zoomSwipeRef = useRef<{ startX: number; startY: number } | null>(null);

  const activeAlbum =
    albums.find((a) => a.id === activeAlbumId) || albums[0] || null;
  const items = activeAlbum?.items ?? [];
  const totalItems = items.length;

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0);
      setDragOffset(0);
      setIsDragging(false);
      setPlayingVideoId(null);
      setIsZoomOpen(false);
    }
  }, [activeAlbumId, isOpen]);

  useEffect(() => {
    if (!isOpen || !activeAlbum) return;
    const btn = tabButtonRefs.current[activeAlbum.id];
    if (btn) {
      btn.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeAlbum?.id, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const goToNext = useCallback(() => {
    if (totalItems <= 1) return;
    setPlayingVideoId(null);
    setActiveIndex((prev) => (prev + 1) % totalItems);
  }, [totalItems]);

  const goToPrev = useCallback(() => {
    if (totalItems <= 1) return;
    setPlayingVideoId(null);
    setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
  }, [totalItems]);

  const goToIndex = useCallback(
    (index: number) => {
      if (totalItems <= 0) return;
      setPlayingVideoId(null);
      setActiveIndex(((index % totalItems) + totalItems) % totalItems);
    },
    [totalItems]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else if (playingVideoId) {
          setPlayingVideoId(null);
        } else {
          onClose();
        }
      } else if (e.key === "ArrowRight") {
        goToNext();
      } else if (e.key === "ArrowLeft") {
        goToPrev();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isZoomOpen, playingVideoId, onClose, goToNext, goToPrev]);

  const handleDownload = async (item: CoverflowMediaItem) => {
    const targetUrl = item.downloadUrl || item.src;
    try {
      const response = await fetch(targetUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = item.downloadName || `estrela-guia-${item.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement("a");
      link.href = targetUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (totalItems <= 1) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, iframe")) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      startTime: performance.now(),
      lockedAxis: null,
      moved: false,
    };
    setIsDragging(true);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.lockedAxis) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        state.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }
    }

    if (state.lockedAxis === "y") {
      state.active = false;
      setIsDragging(false);
      setDragOffset(0);
      return;
    }

    if (state.lockedAxis === "x") {
      if (!state.moved && Math.abs(dx) > 10) {
        state.moved = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable
        }
      }
      state.lastX = e.clientX;
      const clamped = Math.max(-220, Math.min(220, dx));
      setDragOffset(clamped);
    }
  };

  const finishStageDrag = (
    clientX?: number,
    target?: HTMLDivElement,
    pointerId?: number
  ) => {
    const state = dragStateRef.current;
    if (!state.active) return;

    if (target && pointerId !== undefined) {
      try {
        if (target.hasPointerCapture(pointerId)) {
          target.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    const endX = clientX ?? state.lastX;
    const dx = endX - state.startX;
    const elapsed = Math.max(16, performance.now() - state.startTime);
    const velocity = dx / elapsed;

    state.active = false;
    state.pointerId = null;
    setIsDragging(false);
    setDragOffset(0);

    if (state.lockedAxis === "x") {
      if (dx < -40 || velocity < -0.35) {
        goToNext();
      } else if (dx > 40 || velocity > 0.35) {
        goToPrev();
      }
    }
  };

  const recordImageRatio = useCallback(
    (itemId: string, img: HTMLImageElement) => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        const ratio = img.naturalWidth / img.naturalHeight;
        setImageRatios((prev) => {
          if (prev[itemId] && Math.abs(prev[itemId] - ratio) < 0.02) {
            return prev;
          }
          return { ...prev, [itemId]: ratio };
        });
      }
    },
    []
  );

  if (!isOpen || !activeAlbum) return null;

  const currentItem = items[activeIndex] || null;
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  // Stage height adapts to viewport height so everything fits cleanly without awkward scroll
  const baseStageHeight = isMobile
    ? Math.max(250, Math.min(350, Math.round(viewportHeight * 0.42)))
    : isTablet
      ? Math.max(300, Math.min(380, Math.round(viewportHeight * 0.44)))
      : Math.max(320, Math.min(420, Math.round(viewportHeight * 0.46)));

  // Adaptive center card dimensions based on the active media's natural aspect ratio
  const getCardDimensions = (item: CoverflowMediaItem, isCenter: boolean) => {
    const measuredRatio = imageRatios[item.id];
    const defaultRatio = item.isVideo
      ? item.isHorizontalVideo
        ? 16 / 9
        : 9 / 16
      : 0.85;
    const ratio = measuredRatio ?? defaultRatio;

    if (!isCenter) {
      // Side cards stay uniform & balanced so flanking layers mirror the coverflow layout
      const sideH = baseStageHeight;
      const sideW = isMobile
        ? Math.min(Math.round(viewportWidth * 0.66), 255)
        : isTablet
          ? 275
          : 315;
      return { width: sideW, height: sideH };
    }

    // Center card adapts cleanly to landscape, square, or portrait photos so every size fits naturally!
    const maxCenterW = isMobile
      ? Math.min(Math.round(viewportWidth * 0.84), 340)
      : isTablet
        ? Math.min(Math.round(viewportWidth * 0.62), 480)
        : Math.min(Math.round(viewportWidth * 0.5), 560);
    const minCenterW = isMobile ? Math.min(Math.round(viewportWidth * 0.66), 240) : 260;
    const maxCenterH = baseStageHeight;

    // Ideal width for this photo's natural aspect ratio at maxCenterH
    const idealW = Math.round(maxCenterH * ratio);
    const clampedW = Math.max(minCenterW, Math.min(maxCenterW, idealW));

    // If it's a very wide photo, gently keep height proportional so there are no excessive vertical bars
    const idealH =
      ratio > 1.35 ? Math.max(Math.round(clampedW / ratio), Math.round(maxCenterH * 0.72)) : maxCenterH;
    const clampedH = Math.min(maxCenterH, idealH);

    return { width: clampedW, height: clampedH };
  };

  const centerDims = currentItem
    ? getCardDimensions(currentItem, true)
    : { width: 320, height: baseStageHeight };

  // Neighbor spacing adapts to the active center card width so neighbors always peek cleanly
  const offsetStep1 = isMobile
    ? Math.round(centerDims.width * 0.54)
    : isTablet
      ? Math.round(centerDims.width * 0.58)
      : Math.round(centerDims.width * 0.62);
  const offsetStep2 = isMobile
    ? Math.round(centerDims.width * 0.92)
    : isTablet
      ? Math.round(centerDims.width * 1.02)
      : Math.round(centerDims.width * 1.12);

  const getVisibleOffsets = (): number[] => {
    if (totalItems === 0) return [];
    if (totalItems === 1) return [0];
    if (totalItems === 2) {
      return activeIndex === 0 ? [0, 1] : [-1, 0];
    }
    if (totalItems === 3 || totalItems === 4) {
      return [-1, 0, 1];
    }
    return [-2, -1, 0, 1, 2];
  };

  const visibleOffsets = getVisibleOffsets();
  const displayTitle = activeAlbum.title || modalTitle || "";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-[160] flex items-center justify-center bg-[#08090C]/95 backdrop-blur-xl p-0 sm:p-4 md:p-6 overflow-hidden"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 14 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full h-full sm:h-auto sm:max-h-[95vh] max-w-6xl bg-[#0D1017] sm:rounded-[32px] sm:border sm:border-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-y-auto no-scrollbar text-white"
        >
          {/* Ambient Subtle Orange Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-[220px] rounded-full bg-primary/14 blur-[110px]"
          />

          {/* Top-Right Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-40 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-white/[0.06] hover:bg-primary hover:text-black border border-white/15 text-white/80 flex items-center justify-center transition-all cursor-pointer active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Main Centered Content */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center pt-12 sm:pt-8 pb-4 sm:pb-6 px-3 sm:px-6">
            {/* 1. Centered Editorial Header (preserving all original info) */}
            <div className="text-center max-w-3xl mx-auto px-8 sm:px-10 mb-4 sm:mb-5">
              <div className="flex items-center justify-center gap-2 flex-wrap text-[11px] font-bold uppercase tracking-[0.22em] text-primary mb-1.5">
                <span>{kicker}</span>
                {summaryText && (
                  <>
                    <span className="text-white/25">·</span>
                    <span className="text-white/60 tracking-wider">
                      {summaryText}
                    </span>
                  </>
                )}
              </div>

              <h2 className="font-display text-xl sm:text-3xl md:text-[34px] font-bold tracking-tight text-white leading-[1.14] text-balance">
                {displayTitle}
              </h2>

              {/* Preserved Metadata Line (Date, Location, Schedule, Media Type) */}
              {(activeAlbum.dateLabel ||
                activeAlbum.locationLabel ||
                activeAlbum.meta ||
                currentItem) && (
                <div className="mt-2 flex items-center justify-center gap-x-2.5 gap-y-1 flex-wrap text-[11px] sm:text-xs text-white/65">
                  {activeAlbum.dateLabel && (
                    <span className="text-primary font-semibold">
                      {activeAlbum.dateLabel}
                    </span>
                  )}
                  {activeAlbum.locationLabel && (
                    <>
                      {activeAlbum.dateLabel && (
                        <span className="text-white/25">·</span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{activeAlbum.locationLabel}</span>
                      </span>
                    </>
                  )}
                  {activeAlbum.meta && (
                    <span className="text-amber-300/90 font-medium">
                      {activeAlbum.meta}
                    </span>
                  )}
                  {currentItem && (
                    <>
                      <span className="text-white/25">·</span>
                      <span className="inline-flex items-center gap-1 text-white/75 font-medium">
                        {currentItem.isVideo ? (
                          <>
                            <Video className="w-3.5 h-3.5 text-primary" />
                            <span>Vídeo</span>
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-3.5 h-3.5 text-primary" />
                            <span>Foto</span>
                          </>
                        )}
                      </span>
                    </>
                  )}
                </div>
              )}

              {activeAlbum.subtitle && (
                <p className="mt-2 text-xs sm:text-[13px] text-white/60 leading-relaxed max-w-2xl mx-auto line-clamp-3">
                  {activeAlbum.subtitle}
                </p>
              )}
            </div>

            {/* 2. Centered Interactive Pill Filter Bar (tabs + Drive link) */}
            {(albums.length > 1 || activeAlbum.externalUrl) && (
              <div className="w-full max-w-5xl mb-5 sm:mb-6">
                <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar px-2 py-1 snap-x">
                  {albums.map((album) => {
                    const isActive = album.id === activeAlbum.id;
                    return (
                      <button
                        key={album.id}
                        ref={(el) => {
                          tabButtonRefs.current[album.id] = el;
                        }}
                        type="button"
                        onClick={() => onSelectAlbum(album.id)}
                        className={`snap-center shrink-0 min-h-[38px] px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold tracking-tight transition-all cursor-pointer border whitespace-nowrap inline-flex items-center gap-1.5 ${
                          isActive
                            ? "bg-primary text-black border-primary shadow-[0_6px_22px_rgba(255,119,0,0.35)]"
                            : "bg-white/[0.03] text-white/75 border-white/15 hover:border-primary/60 hover:text-white hover:bg-white/[0.07]"
                        }`}
                      >
                        <span>{album.tabLabel}</span>
                        {typeof album.tabCount === "number" && (
                          <span
                            className={`text-[11px] tabular-nums ${
                              isActive ? "text-black/75 font-bold" : "text-white/45"
                            }`}
                          >
                            ({album.tabCount})
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {activeAlbum.externalUrl && (
                    <a
                      href={activeAlbum.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="snap-center shrink-0 min-h-[38px] px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold tracking-tight bg-white/[0.04] hover:bg-white text-white hover:text-black border border-white/30 hover:border-white transition-all inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>
                        {activeAlbum.externalLabel || "Pasta no Google Drive"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* 3. Layered Coverflow Stage with Adaptive Sizing & Finger Swipe */}
            <div
              className="relative w-full overflow-hidden select-none flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing"
              style={{ height: `${baseStageHeight + 24}px` }}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={(e) =>
                finishStageDrag(e.clientX, e.currentTarget, e.pointerId)
              }
              onPointerCancel={(e) =>
                finishStageDrag(undefined, e.currentTarget, e.pointerId)
              }
              onPointerLeave={(e) => {
                if (dragStateRef.current.active) {
                  finishStageDrag(e.clientX, e.currentTarget, e.pointerId);
                }
              }}
            >
              {visibleOffsets.map((offset) => {
                const itemIdx = (activeIndex + offset + totalItems) % totalItems;
                const item = items[itemIdx];
                if (!item) return null;

                const absOffset = Math.abs(offset);
                const isCenter = offset === 0;
                const isPlayingThis = isCenter && playingVideoId === item.id;
                const dims = getCardDimensions(item, isCenter);

                const baseX =
                  offset === 0
                    ? 0
                    : absOffset === 1
                      ? Math.sign(offset) * offsetStep1
                      : Math.sign(offset) * offsetStep2;

                const scale =
                  absOffset === 0 ? 1 : absOffset === 1 ? 0.84 : 0.68;
                const opacity =
                  absOffset === 0
                    ? 1
                    : absOffset === 1
                      ? isMobile
                        ? 0.62
                        : 0.85
                      : isMobile
                        ? 0.22
                        : 0.48;
                const zIndex = absOffset === 0 ? 30 : absOffset === 1 ? 20 : 10;
                const dragMultiplier =
                  absOffset === 0 ? 1 : absOffset === 1 ? 0.78 : 0.55;

                // Determine if photo matches card ratio closely enough to cover cleanly or should contain uncropped
                const measuredRatio = imageRatios[item.id];
                const cardRatio = dims.width / dims.height;
                const shouldContain =
                  isCenter &&
                  !item.isVideo &&
                  (measuredRatio === undefined ||
                    Math.abs(measuredRatio - cardRatio) > 0.12);

                return (
                  <motion.div
                    key={`${activeAlbum.id}-${item.id}`}
                    initial={false}
                    animate={{
                      x: baseX + dragOffset * dragMultiplier,
                      width: dims.width,
                      height: dims.height,
                      scale,
                      opacity,
                      zIndex,
                    }}
                    transition={
                      isDragging
                        ? { duration: 0 }
                        : {
                            type: "spring",
                            stiffness: 300,
                            damping: 32,
                            mass: 0.85,
                          }
                    }
                    style={{
                      position: "absolute",
                      zIndex,
                    }}
                    onClick={() => {
                      if (dragStateRef.current.moved) {
                        dragStateRef.current.moved = false;
                        return;
                      }
                      if (!isCenter) {
                        goToIndex(itemIdx);
                      } else if (item.isVideo && item.videoEmbedUrl) {
                        setPlayingVideoId(item.id);
                      } else {
                        setIsZoomOpen(true);
                      }
                    }}
                    className={`rounded-[24px] overflow-hidden bg-[#0A0C12] transition-shadow duration-300 ${
                      isCenter
                        ? "ring-1 ring-primary/45 shadow-[0_24px_65px_rgba(0,0,0,0.88),0_0_40px_rgba(255,119,0,0.16)] cursor-pointer"
                        : "ring-1 ring-white/10 shadow-[0_16px_40px_rgba(0,0,0,0.65)] cursor-pointer"
                    }`}
                  >
                    {/* Active Video Embed */}
                    {isPlayingThis && item.videoEmbedUrl ? (
                      <div className="relative w-full h-full bg-black flex items-center justify-center">
                        <iframe
                          src={item.videoEmbedUrl}
                          className="w-full h-full border-0"
                          allow="autoplay; encrypted-media"
                          allowFullScreen
                          title={item.caption || "Vídeo"}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPlayingVideoId(null);
                          }}
                          className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-full bg-black/80 hover:bg-primary text-white hover:text-black border border-white/20 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          Fechar vídeo
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Soft Ambient Blurred Fill behind uncropped photos so any aspect ratio looks rich & intentional */}
                        {shouldContain && (
                          <img
                            src={item.src}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (
                                item.fallbackSrc &&
                                !img.dataset.fallbackUsed
                              ) {
                                img.dataset.fallbackUsed = "true";
                                img.src = item.fallbackSrc;
                              }
                            }}
                            className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 brightness-50"
                          />
                        )}

                        {/* Main Crisp Media Image — 100% uncropped on active card regardless of portrait/landscape/square size */}
                        <img
                          src={item.src}
                          alt={
                            item.caption ||
                            `${activeAlbum.title} — ${itemIdx + 1}`
                          }
                          draggable={false}
                          loading={absOffset <= 1 ? "eager" : "lazy"}
                          referrerPolicy="no-referrer"
                          onLoad={(e) =>
                            recordImageRatio(item.id, e.currentTarget)
                          }
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (
                              item.fallbackSrc &&
                              !img.dataset.fallbackUsed
                            ) {
                              img.dataset.fallbackUsed = "true";
                              img.src = item.fallbackSrc;
                            }
                          }}
                          className={`relative z-10 w-full h-full transition-all duration-300 pointer-events-none ${
                            shouldContain ? "object-contain" : "object-cover"
                          } ${isCenter ? "brightness-100" : "brightness-[0.60]"}`}
                        />

                        {/* Subtle Vignette */}
                        <div className="pointer-events-none absolute inset-0 z-10 bg-linear-to-t from-black/65 via-transparent to-black/15" />

                        {/* Video Play Badge (bottom-right circle) */}
                        {item.isVideo && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isCenter) {
                                goToIndex(itemIdx);
                              } else if (item.videoEmbedUrl) {
                                setPlayingVideoId(item.id);
                              }
                            }}
                            aria-label="Reproduzir vídeo"
                            className={`absolute bottom-4 right-4 z-20 rounded-full bg-white text-black flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition-transform cursor-pointer ${
                              isCenter
                                ? "w-11 h-11 hover:scale-110 hover:bg-primary"
                                : "w-9 h-9 opacity-90"
                            }`}
                          >
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </button>
                        )}

                        {/* Active Card Floating Actions */}
                        {isCenter && (
                          <>
                            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                              {!item.isVideo ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDownload(item);
                                    }}
                                    title="Baixar Foto"
                                    aria-label="Baixar Foto"
                                    className="w-9 h-9 rounded-full bg-black/65 hover:bg-primary text-white hover:text-black border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <Download className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setIsZoomOpen(true);
                                    }}
                                    title="Ampliar Foto"
                                    aria-label="Ampliar Foto"
                                    className="w-9 h-9 rounded-full bg-black/65 hover:bg-primary text-white hover:text-black border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <Maximize2 className="w-4 h-4" />
                                  </button>
                                </>
                              ) : item.externalUrl ? (
                                <a
                                  href={item.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  title="Abrir no Google Drive"
                                  aria-label="Abrir no Google Drive"
                                  className="w-9 h-9 rounded-full bg-black/65 hover:bg-primary text-white hover:text-black border border-white/15 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              ) : null}
                            </div>

                            {item.caption && (
                              <div className="pointer-events-none absolute bottom-3.5 left-4 right-16 z-20">
                                <p className="text-xs font-semibold text-white/95 drop-shadow truncate">
                                  {item.caption}
                                </p>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* 4. Bottom Circular Navigation Controls + Counter */}
            <div className="mt-4 sm:mt-5 flex flex-col items-center gap-2">
              {totalItems > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={goToPrev}
                    aria-label="Anterior"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/25 bg-white/[0.03] hover:bg-primary hover:border-primary text-white hover:text-black flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Próximo"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/25 bg-white/[0.03] hover:bg-primary hover:border-primary text-white hover:text-black flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-white/55 tabular-nums">
                <span>
                  Item{" "}
                  <strong className="text-primary font-bold">
                    {totalItems > 0 ? activeIndex + 1 : 0}
                  </strong>{" "}
                  de {totalItems}
                </span>
                {totalItems > 1 && (
                  <>
                    <span className="text-white/25">·</span>
                    <span className="inline-flex items-center gap-1 text-white/45">
                      <Hand className="w-3.5 h-3.5 text-primary/80 sm:hidden" />
                      <span className="sm:hidden">Deslize com o dedo</span>
                      <span className="hidden sm:inline">
                        Arraste ou use as setas
                      </span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Institutional Footer (preserved verbatim) */}
          {(footerLeft || footerRight) && (
            <div className="relative z-10 px-5 sm:px-8 py-3 border-t border-white/[0.07] bg-black/40 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] text-white/50 shrink-0 text-center sm:text-left">
              {footerLeft && <span>{footerLeft}</span>}
              {footerRight && (
                <span className="font-mono text-primary font-bold">
                  {footerRight}
                </span>
              )}
            </div>
          )}
        </motion.div>

        {/* Fullscreen High-Res Zoom Overlay (also swipeable on touch) */}
        <AnimatePresence>
          {isZoomOpen && currentItem && !currentItem.isVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomOpen(false);
              }}
              onTouchStart={(e) => {
                const t = e.touches[0];
                zoomSwipeRef.current = { startX: t.clientX, startY: t.clientY };
              }}
              onTouchEnd={(e) => {
                if (!zoomSwipeRef.current) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - zoomSwipeRef.current.startX;
                const dy = t.clientY - zoomSwipeRef.current.startY;
                zoomSwipeRef.current = null;
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx < 0) goToNext();
                  else goToPrev();
                }
              }}
              className="fixed inset-0 z-[190] bg-black/96 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-8"
            >
              <div
                className="w-full max-w-5xl flex items-center justify-between gap-3 mb-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary block truncate">
                    {activeAlbum.title}
                  </span>
                  <span className="text-xs text-white/60 tabular-nums">
                    Foto {activeIndex + 1} de {totalItems}
                    {currentItem.caption ? ` · ${currentItem.caption}` : ""}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownload(currentItem)}
                    className="h-11 px-4 rounded-full bg-primary text-black hover:bg-amber-400 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Baixar Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsZoomOpen(false)}
                    aria-label="Fechar ampliação"
                    className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div
                className="relative w-full max-w-5xl flex-1 flex items-center justify-center min-h-0"
                onClick={(e) => e.stopPropagation()}
              >
                {totalItems > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goToPrev}
                      aria-label="Foto anterior"
                      className="absolute left-1 sm:left-3 z-20 w-11 h-11 rounded-full bg-black/70 hover:bg-primary text-white hover:text-black border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Próxima foto"
                      className="absolute right-1 sm:right-3 z-20 w-11 h-11 rounded-full bg-black/70 hover:bg-primary text-white hover:text-black border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                <img
                  src={currentItem.src}
                  alt={currentItem.caption || activeAlbum.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (
                      currentItem.fallbackSrc &&
                      !img.dataset.fallbackUsed
                    ) {
                      img.dataset.fallbackUsed = "true";
                      img.src = currentItem.fallbackSrc;
                    }
                  }}
                  className="max-w-full max-h-[80vh] object-contain rounded-2xl border border-white/10 shadow-2xl select-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};
