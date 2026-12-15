export const SITE_IMAGES = {
  heroBanner: "/assets/aistudio/Fk3BKxnP_BANNER-SITE_b20cd9d5.jpg",
  projetoProMirim: "/images/site/projeto-promirim.jpg",
  projetoOficinas: "/images/site/projeto-oficinas.jpg",
  projetoMaosAmigas: "/images/local/maos_amigas.jpg",
  videoBg: "/images/local/oficina_percussao.jpg",
  festaRosario: "/images/site/festa-rosario.jpg",
  conscienciaNegra: "/images/site/consciencia-negra.jpg",
  rodaCapoeira: "/images/site/roda-capoeira.jpg",
  oficinaPercussao: "/images/local/oficina_percussao.jpg",
  ensaioPercussao: "/images/local/ensaio_percussao.jpg",
  acaoSolidaria: "/images/local/acao_solidaria.jpg",
  festaJuninaCover: "/images/drive/g7_10.jpg",
  festaJuninaQuadrilha: "/images/drive/g7_7.jpg",
  festaJuninaCartaz: "/images/drive/g7_3.jpg",
  festaJuninaQuartel: "/images/drive/g7_1.jpg",
  festaJuninaComunidade: "/images/drive/g7_8.jpg",
  festaJuninaShow: "/images/drive/g7_9.jpg",
  instrumentoCover: "/images/drive/g8_2.jpg",
  instrumentoTambores: "/images/drive/g8_5.jpg",
  instrumentoOnibus: "/images/drive/g8_1.jpg",
  instrumentoCongado: "/images/drive/g8_3.jpg",
  instrumento4: "/images/drive/g8_4.jpg",
  instrumento6: "/images/drive/g8_6.jpg",
  instrumento7: "/images/drive/g8_7.jpg",
  feijoadaCover: "/images/drive/g9_1.jpg",
  feijoada2: "/images/drive/g9_2.jpg",
  feijoada3: "/images/drive/g9_3.jpg",
  feijoada4: "/images/drive/g9_4.jpg",
  feijoada5: "/images/drive/g9_5.jpg",
} as const;

const BROKEN_URL_MAP: Record<string, string> = {
  "0y34FKJ5": SITE_IMAGES.heroBanner,
  "XJCdncH7": SITE_IMAGES.festaJuninaCover,
  "BQ6s5pQ4": SITE_IMAGES.rodaCapoeira,
  "15tP0B5S": SITE_IMAGES.rodaCapoeira,
  "9FMVPbFV": SITE_IMAGES.rodaCapoeira,
  "jdgxB9kW": SITE_IMAGES.rodaCapoeira,
  "photo-1547427845-12ca7a659779": SITE_IMAGES.festaRosario,
  "photo-1542601906960-daaa2303c990": SITE_IMAGES.conscienciaNegra,
  "photo-1514525253344-f814d07295bf": SITE_IMAGES.projetoProMirim,
  "photo-1516280440614-37939bbacd81": SITE_IMAGES.oficinaPercussao,
  "photo-1488521787991-ed7bbaae773c": SITE_IMAGES.projetoMaosAmigas,
  "photo-1493225255756-d9584f8606e9": SITE_IMAGES.acaoSolidaria,
  "photo-1514525253161-7a46d19cd819": SITE_IMAGES.ensaioPercussao,
  "1zCjw-1WNKZUeplKMDh435YmJEVT9GGLj": SITE_IMAGES.instrumentoOnibus,
  "19FyHebMAZby1r41fRaVMN37hGVd-txuU": SITE_IMAGES.feijoadaCover,
};

/**
 * Maps unreachable third-party image URLs (such as down postimg.cc or 404 Unsplash links)
 * to verified local site assets so images always render reliably.
 */
export function resolveSafeImageUrl(
  url?: string,
  fallback: string = SITE_IMAGES.festaRosario
): string {
  if (!url || !url.trim()) return fallback;

  for (const [needle, localPath] of Object.entries(BROKEN_URL_MAP)) {
    if (url.includes(needle)) {
      return localPath;
    }
  }

  // Catch any remaining dead i.postimg.cc URLs
  if (url.includes("i.postimg.cc")) {
    return fallback;
  }

  return url;
}
