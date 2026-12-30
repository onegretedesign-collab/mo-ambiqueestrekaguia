import React, { useState, useEffect, useMemo } from "react";
import { OFICINAS_CATEGORIES, TOTAL_OFICINAS_PHOTOS } from "../data/oficinasData";
import {
  CoverflowAlbumModal,
  type CoverflowAlbum,
} from "./CoverflowAlbumModal";

interface OficinasModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategoryId?: string;
}

export const OficinasModal: React.FC<OficinasModalProps> = ({
  isOpen,
  onClose,
  initialCategoryId,
}) => {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    initialCategoryId || OFICINAS_CATEGORIES[0].id
  );

  useEffect(() => {
    if (
      isOpen &&
      initialCategoryId &&
      OFICINAS_CATEGORIES.some((c) => c.id === initialCategoryId)
    ) {
      setActiveCategoryId(initialCategoryId);
    }
  }, [isOpen, initialCategoryId]);

  const albums = useMemo<CoverflowAlbum[]>(
    () =>
      OFICINAS_CATEGORIES.map((category) => ({
        id: category.id,
        tabLabel: category.shortTitle,
        tabCount: category.photos.length,
        title: category.title,
        subtitle: category.subtitle,
        meta: category.scheduleInfo,
        externalUrl: category.driveFolderUrl,
        externalLabel: "Pasta no Google Drive",
        items: category.photos.map((photo, idx) => ({
          id: photo.id,
          src: photo.src,
          fallbackSrc: photo.driveFallback,
          caption: photo.caption,
          downloadUrl: photo.src,
          downloadName: `${category.id}-foto-${idx + 1}.jpg`,
        })),
      })),
    []
  );

  return (
    <CoverflowAlbumModal
      isOpen={isOpen}
      onClose={onClose}
      kicker="Oficinas Criativas & Formativas"
      summaryText={`${OFICINAS_CATEGORIES.length} Pastas • ${TOTAL_OFICINAS_PHOTOS} Fotos`}
      albums={albums}
      activeAlbumId={activeCategoryId}
      onSelectAlbum={setActiveCategoryId}
      footerLeft="Sede do Terno Moçambique Estrela Guia • Rua do Dólar, nº 290, Bairro São Jorge, Uberlândia/MG"
      footerRight="Termo de Fomento nº 998200/2026 • Proposta 008851/2026"
    />
  );
};
