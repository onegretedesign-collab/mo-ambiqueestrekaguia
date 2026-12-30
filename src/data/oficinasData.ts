export interface OficinaPhoto {
  id: string;
  src: string;
  driveFallback: string;
  caption: string;
}

export interface OficinaCategory {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  scheduleInfo: string;
  driveFolderUrl: string;
  photos: OficinaPhoto[];
}

const buildPhotos = (
  slug: string,
  label: string,
  driveIds: string[]
): OficinaPhoto[] =>
  driveIds.map((driveId, idx) => ({
    id: `${slug}-${idx + 1}`,
    src: `/images/oficinas/${slug}/foto-${idx + 1}.jpg`,
    driveFallback: `https://lh3.googleusercontent.com/d/${driveId}=w1600`,
    caption: `${label} — Registro ${idx + 1}`,
  }));

export const OFICINAS_CATEGORIES: OficinaCategory[] = [
  {
    id: "tranca",
    title: "Oficina de Trança e Estética Afro",
    shortTitle: "Oficina de Trança",
    subtitle:
      "Tranças afro, maquiagem étnica, cuidados estéticos e técnicas de embelezamento com valorização da identidade afro-brasileira.",
    scheduleInfo: "20 participantes • 6 meses • 96h formativas",
    driveFolderUrl:
      "https://drive.google.com/drive/folders/1ZWn8XZAxqFybIdjynvcZsGKQ6646mtpl?usp=sharing",
    photos: buildPhotos("tranca", "Oficina de Trança", [
      "1-bYZY9DL6CugXyVThrQYha58zzCinhtP",
      "1Mrxn6KdmcGKDTYlElp7nfsP-zcsgeJfs",
      "13N7VW1FEBJR_I6zfUWnMRUwbHuIKJia6",
      "1QZKRY6kC4aBSXt53q9asAJlFJgRnw-ET",
      "1PyBjqcG5wiE1uVavP4QbHj4fHofcuDq0",
      "16sNU8_f25ICCA0z-StRayt2RbggBSAKB",
      "1uhLAFrSY4H3r0xd5KgLk-iIUta4Ec0CH",
      "1Wc27jSYVuC3MgiywWB2X90pXGKAvg2UU",
      "1yVq8wbLJY-iHtO_MHYL8Y-_SD0E_GGsP",
      "1-XyDj8JTcBEK-zNFsXF8i0hdrac1LkN3",
      "1dfYs55LgS15j3-BgUfrf8f8sydXN54AA",
      "1JeKuA4Jl8ZIPbfLfKkmXih9w7EKu-4XR",
      "1wI8s89E4NJVRqT9g5HrKdi2wUC2lICUU",
      "1bTBg_BF5paFnTlrxzitKsXU6zdig3Y2_",
      "17b9sWaDmBT7r0flVJ8FNiT8b9j3uGofx",
      "1_0M2B2OFh4-wnnal6MVzbYRAe36y3lLx",
      "1m1SrpnNLJlkluB4KC01fd6pQyd7VY0MV",
      "1WM45itaUprO1ILoMWzh4rmeExi6WykbH",
      "1DIayFmbS8vXHOA_SFM9oRit8laBuseR7",
    ]),
  },
  {
    id: "coroas",
    title: "Oficina de Confecção de Coroas",
    shortTitle: "Oficina de Coroas",
    subtitle:
      "Confecção artesanal de coroas tradicionais do Reinado do Congado com pedrarias, fitas, lantejoulas, miçangas e adornos simbólicos.",
    scheduleInfo: "20 participantes • 6 meses • 96h formativas",
    driveFolderUrl:
      "https://drive.google.com/drive/folders/1jQ6H_6Z0ChFk3-hLJC3Gsn1qCq_REGJK?usp=sharing",
    photos: buildPhotos("coroas", "Oficina de Coroas", [
      "1AuZKS59lRCbhUT3Y96AE0AZUK1BHJa5t",
      "19_BqvmEPuhdlL3iyrrNUUHIvEenGZ1oV",
      "19UhkDYrdoFGFRAjaXWVObeDAGE0XNdJB",
      "1p5FSmSwIlgEgyZtCY3vV4qN0yNajYhwO",
      "1oEu4X5WC9kDLwmBem-kEVUCoiTopbh19",
      "1e7XccYCVLucADjkJZ9nsA1RFOAA1SmlI",
    ]),
  },
  {
    id: "percussao",
    title: "Oficina de Percussão Tradicional",
    shortTitle: "Oficina de Percussão",
    subtitle:
      "Ritmos tradicionais do Congado, técnicas de execução dos tambores, caixas e formação musical voltada à preservação cultural.",
    scheduleInfo: "20 participantes • 5 meses • 80h formativas",
    driveFolderUrl:
      "https://drive.google.com/drive/folders/1gv2EFKcDxZNeFdmYiVJXxkr_65FnACHM?usp=sharing",
    photos: buildPhotos("percussao", "Oficina de Percussão", [
      "1WWVkRRLZskjNxOY4Owl7ftqXEoe6P2Kk",
      "1hw_khRn_wWly14nHLtoUjs8uPqQrVCzd",
      "1Zf2k8WK__OjgD_wFw5GnG3eAs1aNcoC9",
      "1CO8ros5rzZcdy17SR25rWWbMOt1Kd1OC",
      "13MYDf3KlWG0zQqsAP3I_EZTAQ4WpTJ5D",
      "14r3dm5itraywc7KGAt2i3NCYQilGwiTC",
    ]),
  },
  {
    id: "barbeiro",
    title: "Oficina de Cabeleireiro e Barbeiro Afro",
    shortTitle: "Oficina de Barbeiro",
    subtitle:
      "Qualificação profissional em cortes masculinos e femininos, técnicas de barbearia, cuidados capilares e geração de renda.",
    scheduleInfo: "20 participantes • 6 meses • 96h formativas",
    driveFolderUrl:
      "https://drive.google.com/drive/folders/1ooKfoaTWsgG7DEx7jt2vcWVxLkCagIIQ?usp=sharing",
    photos: buildPhotos("barbeiro", "Oficina de Barbeiro", [
      "1EmBX0_pgah_FXrnXymLytXuCNO5Ng88h",
      "12ZX7i1OOBlWWLaZ711P7-k-aUSX5DYH5",
    ]),
  },
  {
    id: "festa-congado",
    title: "Festa do Congado",
    shortTitle: "Festa do Congado",
    subtitle:
      "Registros da celebração tradicional do Reinado de São Benedito e das manifestações populares afro-brasileiras em Uberlândia/MG.",
    scheduleInfo: "Meta 3 • Festa de Reinado de São Benedito",
    driveFolderUrl:
      "https://drive.google.com/drive/folders/1qWWKLpE7Jf3QT8rux76aCkWp9F-VJXT3?usp=sharing",
    photos: buildPhotos("festa-congado", "Festa do Congado", [
      "1syo2qYPfNwAmFG520rGBxE_Lwmzx7_1q",
      "1X0OLu-FmhSyRFaXuQ_CYewa4cSUG2mMC",
      "1yBl-0iIGnGv-sroVVe4q1tZzF9SepRl1",
      "1Yc3E54QpJSWz1UkXCJeANvFHbke2GOda",
      "1bsl-9dpahhuj4YY78TAv3C3QOJpADERy",
    ]),
  },
];

export const TOTAL_OFICINAS_PHOTOS = OFICINAS_CATEGORIES.reduce(
  (sum, cat) => sum + cat.photos.length,
  0
);
