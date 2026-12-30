import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Download,
  Image as ImageIcon,
  FolderOpen,
  Sparkles,
} from "lucide-react";
import { OFICINAS_CATEGORIES, TOTAL_OFICINAS_PHOTOS } from "../data/oficinasData";

interface OficinasModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategoryId?: string;
}

export const OficinasModal = ({
  isOpen,
  onClose,
  initialCategoryId,
}: OficinasModalProps) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    initialCategoryId || OFICINAS_CATEGORIES[0].id
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (
        initialCategoryId &&
        OFICINAS_CATEGORIES.some((c) => c.id === initialCategoryId)
      ) {
        setActiveCategoryId(initialCategoryId);
      }
      setLightboxIndex(null);
    }
  }, [isOpen, initialCategoryId]);

  const activeCategory =
    OFICINAS_CATEGORIES.find((c) => c.id === activeCategoryId) ||
    OFICINAS_CATEGORIES[0];

  // Keyboard navigation when lightbox is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIndex !== null) {
          setLightboxIndex(null);
        } else {
          onClose();
        }
      } else if (lightboxIndex !== null) {
        if (e.key === "ArrowRight") {
          setLightboxIndex((prev) =>
            prev === null ? 0 : (prev + 1) % activeCategory.photos.length
          );
        } else if (e.key === "ArrowLeft") {
          setLightboxIndex((prev) =>
            prev === null
              ? 0
              : (prev - 1 + activeCategory.photos.length) %
                activeCategory.photos.length
          );
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, lightboxIndex, activeCategory.photos.length, onClose]);

  if (!isOpen) return null;

  const activePhoto =
    lightboxIndex !== null ? activeCategory.photos[lightboxIndex] : null;

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center p-2 sm:p-4 lg:p-8 font-sans">
      <div
        className="absolute inset-0 bg-black/95 backdrop-blur-md"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full h-full max-w-6xl max-h-[92vh] bg-[#0D0F15] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col z-10 text-white"
      >
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-black/60 flex items-start sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-1.5 h-10 bg-primary rounded-full shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary">
                  Oficinas Criativas &amp; Formativas
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-white/70">
                  {OFICINAS_CATEGORIES.length} Pastas • {TOTAL_OFICINAS_PHOTOS} Fotos
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-white truncate">
                Acervo Fotográfico das Oficinas
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white transition-colors shrink-0 cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Separated Category Tabs (1 tab per Google Drive folder) */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-white/10 bg-[#11141C] shrink-0 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {OFICINAS_CATEGORIES.map((category) => {
              const isSelected = category.id === activeCategory.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setActiveCategoryId(category.id);
                    setLightboxIndex(null);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer border ${
                    isSelected
                      ? "bg-primary text-black border-primary shadow-lg shadow-primary/20"
                      : "bg-white/[0.03] text-white/70 border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{category.shortTitle}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-black ${
                      isSelected
                        ? "bg-black/20 text-black"
                        : "bg-white/10 text-white/60"
                    }`}
                  >
                    {category.photos.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Workshop Section Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Workshop Details Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-primary">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeCategory.scheduleInfo}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                {activeCategory.title}
              </h3>
              <p className="text-xs text-white/60 leading-relaxed max-w-3xl">
                {activeCategory.subtitle}
              </p>
            </div>

            <a
              href={activeCategory.driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-primary text-white/80 hover:text-black border border-white/10 hover:border-primary text-xs font-black uppercase tracking-wider transition-all shrink-0 cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Pasta no Google Drive</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Separated Photo Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {activeCategory.photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-white/10 hover:border-primary/60 transition-all text-left cursor-pointer shadow-lg"
                >
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackUsed) {
                        img.dataset.fallbackUsed = "true";
                        img.src = photo.driveFallback;
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/90 truncate">
                      Foto {idx + 1}
                    </span>
                    <span className="w-6 h-6 rounded-lg bg-black/60 border border-white/15 flex items-center justify-center text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      <ImageIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        <div className="px-6 py-3.5 bg-black/80 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/50 shrink-0">
          <span>
            Sede do Terno Moçambique Estrela Guia • Rua do Dólar, nº 290, Bairro São Jorge, Uberlândia/MG
          </span>
          <span className="font-mono text-primary font-bold">
            Termo de Fomento nº 998200/2026 • Proposta 008851/2026
          </span>
        </div>
      </motion.div>

      {/* Fullscreen Photo Lightbox Overlay */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[170] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
          >
            {/* Top Bar */}
            <div
              className="w-full max-w-5xl flex items-center justify-between gap-3 mb-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-primary block">
                  {activeCategory.title}
                </span>
                <span className="text-xs font-mono text-white/70">
                  Foto {lightboxIndex + 1} de {activeCategory.photos.length}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activePhoto.src}
                  download={`${activeCategory.id}-foto-${lightboxIndex + 1}.jpg`}
                  className="px-3.5 py-2 rounded-xl bg-primary text-black hover:bg-amber-400 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Baixar Foto</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Voltar para a grade"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Image Display + Arrows */}
            <div
              className="relative w-full max-w-5xl flex-1 flex items-center justify-center min-h-0"
              onClick={(e) => e.stopPropagation()}
            >
              {activeCategory.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + activeCategory.photos.length) %
                          activeCategory.photos.length
                      )
                    }
                    className="absolute left-2 sm:left-4 z-20 p-3 rounded-full bg-black/75 hover:bg-primary text-white hover:text-black border border-white/15 transition-all cursor-pointer"
                    title="Foto anterior"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex + 1) % activeCategory.photos.length
                      )
                    }
                    className="absolute right-2 sm:right-4 z-20 p-3 rounded-full bg-black/75 hover:bg-primary text-white hover:text-black border border-white/15 transition-all cursor-pointer"
                    title="Próxima foto"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackUsed) {
                    img.dataset.fallbackUsed = "true";
                    img.src = activePhoto.driveFallback;
                  }
                }}
                className="max-w-full max-h-[78vh] object-contain rounded-2xl border border-white/10 shadow-2xl"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
