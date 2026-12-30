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
  const getSafeSize = () => {
    if (typeof window === "undefined") return { width: 1280, height: 800 };
    const docWidth = document.documentElement?.clientWidth || window.innerWidth;
    const visualWidth = window.visualViewport?.width || docWidth;
    const visualHeight = window.visualViewport?.height || window.innerHeight;
    return {
      width: Math.round(Math.min(window.innerWidth, docWidth, visualWidth)),
      height: Math.round(Math.min(window.innerHeight, visualHeight)),
    };
  };

  const [size, setSize] = useState(getSafeSize);

  useEffect(() => {
    const onResize = () => setSize(getSafeSize());
    window.addEventListener("resize", onResize, { passive: true });
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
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
  const [stageWidth, setStageWidth] = useState<number>(viewportWidth);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});

  const stageRef = useRef<HTMLDivElement | null>(null);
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
    if (!isOpen) return;
    const node = stageRef.current;
    if (!node) return;

    const updateWidth = () => {
      const rectWidth = Math.round(node.getBoundingClientRect().width);
      if (rectWidth > 0) setStageWidth(rectWidth);
    };

    updateWidth();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(node);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", updateWidth, { passive: true });
    return () => window.removeEventListener("resize", updateWidth);
  }, [isOpen, viewportWidth]);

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
      const clamped = Math.max(-200, Math.min(200, dx));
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
      if (dx < -36 || velocity < -0.3) {
        goToNext();
      } else if (dx > 36 || velocity > 0.3) {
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
  const effectiveWidth = Math.max(
    280,
    Math.min(viewportWidth, stageWidth || viewportWidth)
  );
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  // Compact vertical fit so header + tabs + image + arrows ALL sit cleanly inside 100dvh on phones
  const baseStageHeight = isMobile
    ? Math.max(210, Math.min(310, Math.round(viewportHeight * 0.4)))
    : isTablet
      ? Math.max(280, Math.min(365, Math.round(viewportHeight * 0.44)))
      : Math.max(320, Math.min(415, Math.round(viewportHeight * 0.46)));

  const getCardDimensions = (item: CoverflowMediaItem, isCenter: boolean) => {
    const measuredRatio = imageRatios[item.id];
    const defaultRatio = item.isVideo
      ? item.isHorizontalVideo
        ? 16 / 9
        : 9 / 16
      : 0.85;
    const ratio = measuredRatio ?? defaultRatio;

    if (!isCenter) {
      const sideH = Math.round(baseStageHeight * 0.92);
      const sideW = isMobile
        ? Math.min(Math.round(effectiveWidth * 0.6), 215)
        : isTablet
          ? 260
          : 305;
      return { width: sideW, height: sideH };
    }

    // Guaranteed symmetric margins on left & right of mobile screens
    const maxCenterW = isMobile
      ? Math.max(200, Math.min(effectiveWidth - 44, 320))
      : isTablet
        ? Math.min(Math.round(effectiveWidth * 0.64), 460)
        : Math.min(Math.round(effectiveWidth * 0.54), 540);
    const minCenterW = isMobile
      ? Math.min(effectiveWidth - 96, 215)
      : 255;
    const maxCenterH = baseStageHeight;

    const idealW = Math.round(maxCenterH * ratio);
    const clampedW = Math.max(minCenterW, Math.min(maxCenterW, idealW));

    const idealH =
      ratio > 1.3
        ? Math.max(
            Math.round(clampedW / ratio),
            Math.round(maxCenterH * 0.72)
          )
        : maxCenterH;
    const clampedH = Math.min(maxCenterH, idealH);

    return { width: clampedW, height: clampedH };
  };

  const centerDims = currentItem
    ? getCardDimensions(currentItem, true)
    : { width: 260, height: baseStageHeight };

  // Symmetric neighbor offsets so flanking cards peek equally on left & right
  const offsetStep1 = isMobile
    ? Math.round(Math.min(centerDims.width * 0.5, effectiveWidth * 0.35))
    : isTablet
      ? Math.round(centerDims.width * 0.58)
      : Math.round(centerDims.width * 0.62);
  const offsetStep2 = isMobile
    ? Math.round(Math.min(centerDims.width * 0.85, effectiveWidth * 0.6))
    : isTablet
      ? Math.round(centerDims.width * 1.0)
      : Math.round(centerDims.width * 1.1);

  const getVisibleOffsets = (): number[] => {
    if (totalItems === 0) return [];
    if (totalItems === 1) return [0];
    if (totalItems === 2) {
      return activeIndex === 0 ? [0, 1] : [-1, 0];
    }
    if (totalItems === 3 || totalItems === 4) {
      return [-1, 0, 1];
    }
    return isMobile ? [-1, 0, 1] : [-2, -1, 0, 1, 2];
  };

  const visibleOffsets = getVisibleOffsets();
  const displayTitle = activeAlbum.title || modalTitle || "";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[160] flex items-center justify-center bg-[#08090C]/96 backdrop-blur-xl p-0 sm:p-4 md:p-6 overflow-hidden"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 10 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full h-[100dvh] sm:h-auto sm:max-h-[94dvh] max-w-6xl bg-[#0D1017] sm:rounded-[32px] sm:border sm:border-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.85)] flex flex-col overflow-x-hidden overflow-y-auto no-scrollbar text-white"
        >
          {/* Clipped Ambient Subtle Orange Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden sm:rounded-[32px]"
          >
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-full max-w-[520px] h-[200px] rounded-full bg-primary/14 blur-[100px]" />
          </div>

          {/* Top-Right Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="absolute top-3 right-3 sm:top-5 sm:right-5 z-40 w-10 h-10 sm:w-11 sm:h-11 min-w-[40px] min-h-[40px] rounded-full bg-white/[0.08] hover:bg-primary hover:text-black border border-white/15 text-white/85 flex items-center justify-center transition-all cursor-pointer active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Main Content Wrapper: my-auto safely centers vertically WITHOUT ever clipping top on short phones! */}
          <div className="relative z-10 flex-1 flex flex-col w-full max-w-full px-3 sm:px-6 pt-3.5 sm:pt-7 pb-3 sm:pb-5 overflow-x-hidden">
            <div className="my-auto flex flex-col items-center w-full max-w-full">
              {/* 1. Centered Editorial Header */}
              <div className="w-full text-center max-w-3xl mx-auto px-11 sm:px-14 mb-2.5 sm:mb-4">
                <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] text-primary mb-1">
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

                <h2 className="font-display text-base sm:text-3xl md:text-[34px] font-bold tracking-tight text-white leading-[1.15] text-balance break-words">
                  {displayTitle}
                </h2>

                {/* Preserved Metadata Line */}
                {(activeAlbum.dateLabel ||
                  activeAlbum.locationLabel ||
                  activeAlbum.meta ||
                  currentItem) && (
                  <div className="mt-1 sm:mt-1.5 flex items-center justify-center gap-x-2 gap-y-0.5 flex-wrap text-[10px] sm:text-xs text-white/65">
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
                        <span className="inline-flex items-center gap-1 max-w-full">
                          <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary shrink-0" />
                          <span className="truncate max-w-[190px] sm:max-w-none">
                            {activeAlbum.locationLabel}
                          </span>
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
                              <Video className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary" />
                              <span>Vídeo</span>
                            </>
                          ) : (
                            <>
                              <ImageIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary" />
                              <span>Foto</span>
                            </>
                          )}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {activeAlbum.subtitle && (
                  <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-[13px] text-white/60 leading-snug sm:leading-relaxed max-w-2xl mx-auto line-clamp-2 sm:line-clamp-3">
                    {activeAlbum.subtitle}
                  </p>
                )}
              </div>

              {/* 2. Centered Interactive Pill Filter Bar */}
              {(albums.length > 1 || activeAlbum.externalUrl) && (
                <div className="w-full max-w-5xl mb-2.5 sm:mb-5">
                  <div className="flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar px-1 sm:px-2 py-1 snap-x">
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
                          className={`snap-center shrink-0 min-h-[34px] sm:min-h-[38px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13px] font-semibold tracking-tight transition-all cursor-pointer border whitespace-nowrap inline-flex items-center gap-1.5 ${
                            isActive
                              ? "bg-primary text-black border-primary shadow-[0_6px_20px_rgba(255,119,0,0.35)]"
                              : "bg-white/[0.03] text-white/75 border-white/15 hover:border-primary/60 hover:text-white hover:bg-white/[0.07]"
                          }`}
                        >
                          <span>{album.tabLabel}</span>
                          {typeof album.tabCount === "number" && (
                            <span
                              className={`text-[11px] tabular-nums ${
                                isActive
                                  ? "text-black/75 font-bold"
                                  : "text-white/45"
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
                        className="snap-center shrink-0 min-h-[34px] sm:min-h-[38px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[13px] font-semibold tracking-tight bg-white/[0.04] hover:bg-white text-white hover:text-black border border-white/30 hover:border-white transition-all inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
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

              {/* 3. Pure Flexbox Dead-Centered Coverflow Stage */}
              <div
                ref={stageRef}
                className="relative w-full overflow-hidden select-none touch-pan-y cursor-grab active:cursor-grabbing shrink-0"
                style={{ height: `${baseStageHeight + 16}px` }}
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
                  const itemIdx =
                    (activeIndex + offset + totalItems) % totalItems;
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
                          ? 0.52
                          : 0.85
                        : 0.48;
                  const zIndex =
                    absOffset === 0 ? 30 : absOffset === 1 ? 20 : 10;
                  const dragMultiplier =
                    absOffset === 0 ? 1 : absOffset === 1 ? 0.78 : 0.55;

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
                        scale,
                        opacity,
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
                      style={{ zIndex }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <motion.div
                        initial={false}
                        animate={{
                          width: dims.width,
                          height: dims.height,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 280,
                          damping: 30,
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
                        className={`pointer-events-auto relative rounded-[20px] sm:rounded-[24px] overflow-hidden bg-[#0A0C12] transition-shadow duration-300 ${
                          isCenter
                            ? "ring-1 ring-primary/50 shadow-[0_18px_50px_rgba(0,0,0,0.88),0_0_32px_rgba(255,119,0,0.16)] cursor-pointer"
                            : "ring-1 ring-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.65)] cursor-pointer"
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
                                shouldContain
                                  ? "object-contain"
                                  : "object-cover"
                              } ${isCenter ? "brightness-100" : "brightness-[0.58]"}`}
                            />

                            <div className="pointer-events-none absolute inset-0 z-10 bg-linear-to-t from-black/65 via-transparent to-black/15" />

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
                                className={`absolute bottom-3.5 right-3.5 z-20 rounded-full bg-white text-black flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition-transform cursor-pointer ${
                                  isCenter
                                    ? "w-11 h-11 hover:scale-110 hover:bg-primary"
                                    : "w-9 h-9 opacity-90"
                                }`}
                              >
                                <Play className="w-4 h-4 fill-current ml-0.5" />
                              </button>
                            )}

                            {isCenter && (
                              <>
                                <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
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
                                  <div className="pointer-events-none absolute bottom-3 left-3.5 right-14 z-20">
                                    <p className="text-[11px] sm:text-xs font-semibold text-white/95 drop-shadow truncate">
                                      {item.caption}
                                    </p>
                                  </div>
                                )}
                              </>
                            )}
                          </>
                        )}
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>

              {/* 4. Bottom Circular Navigation Controls + Counter */}
              <div className="mt-2.5 sm:mt-4 flex flex-col items-center gap-1.5 sm:gap-2">
                {totalItems > 1 && (
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={goToPrev}
                      aria-label="Anterior"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/25 bg-white/[0.04] hover:bg-primary hover:border-primary text-white hover:text-black flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Próximo"
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-white/25 bg-white/[0.04] hover:bg-primary hover:border-primary text-white hover:text-black flex items-center justify-center transition-all active:scale-95 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs text-white/55 tabular-nums">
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
          </div>

          {/* Institutional Footer */}
          {(footerLeft || footerRight) && (
            <div className="relative z-10 px-4 sm:px-8 py-2 sm:py-3 border-t border-white/[0.07] bg-black/40 flex flex-col sm:flex-row items-center justify-between gap-1 text-[10px] sm:text-[11px] text-white/50 shrink-0 text-center sm:text-left">
              {footerLeft && <span className="leading-snug">{footerLeft}</span>}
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
              className="fixed inset-0 z-[190] bg-black/96 backdrop-blur-2xl flex flex-col items-center justify-center p-3 sm:p-8"
            >
              <div
                className="w-full max-w-5xl flex items-center justify-between gap-3 mb-3 sm:mb-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary block truncate">
                    {activeAlbum.title}
                  </span>
                  <span className="text-xs text-white/60 tabular-nums">
                    Foto {activeIndex + 1} de {totalItems}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownload(currentItem)}
                    className="h-10 sm:h-11 px-3.5 sm:px-4 rounded-full bg-primary text-black hover:bg-amber-400 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Baixar Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsZoomOpen(false)}
                    aria-label="Fechar ampliação"
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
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
                      className="absolute left-1 sm:left-3 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 hover:bg-primary text-white hover:text-black border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Próxima foto"
                      className="absolute right-1 sm:right-3 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 hover:bg-primary text-white hover:text-black border border-white/20 flex items-center justify-center transition-all cursor-pointer"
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
                  className="max-w-full max-h-[80dvh] object-contain rounded-2xl border border-white/10 shadow-2xl select-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};
