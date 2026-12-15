import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Link as LinkIcon,
  Check,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  Trash2,
  Plus,
  RotateCcw,
  Sparkles,
  Cloud,
  CloudUpload,
} from "lucide-react";
import { TransparencyDoc } from "../types/events";
import { parseDriveUrl, isDriveUrl } from "../utils/driveUtils";
import { auth } from "../lib/firebase";
import { DOC_CONSTRAINTS, validateDocumentForCloud } from "../services/documentService";

interface DocumentManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  docs: TransparencyDoc[];
  pendingLocalDocs?: TransparencyDoc[];
  onSaveDocs: (docs: TransparencyDoc[]) => void | Promise<void>;
  onResetDocs: () => void | Promise<void>;
  initialSelectedId?: string;
}

const PRELOADED_FILES = [
  { name: "PLANEJAMENTO DO PROJETO — 2026 (Transferegov MinC)", path: "/planejamento-do-projeto-2026.pdf" },
  { name: "OFÍCIO Nº 332/2026 - EMENDA PARLAMENTAR 2026 (PDF Original)", path: "/SEI_3158555_Oficio_332.pdf" },
  { name: "TRANSPARÊNCIA – TERMO DE FOMENTO Nº 998200/2026 (PDF Oficial)", path: "/Transparencia_Termo_Fomento_998200_2026_Estrela_Guia.pdf" },
  { name: "Estatuto Social (PDF Original)", path: "/estatuto.pdf" },
  { name: "Relatório de Atividades (PDF Oficial)", path: "/relatorio.pdf" },
  { name: "Ata de Eleição e Posse (PDF Oficial)", path: "/ata-eleicao.pdf" },
  { name: "Cartão CNPJ (Receita Federal)", path: "/cnpj.pdf" },
  { name: "Certidões Negativas (Receita/PGFN)", path: "/certidoes.pdf" },
];

export const DocumentManagerModal = ({
  isOpen,
  onClose,
  docs,
  pendingLocalDocs = [],
  onSaveDocs,
  onResetDocs,
  initialSelectedId,
}: DocumentManagerModalProps) => {
  const [localDocs, setLocalDocs] = useState<TransparencyDoc[]>(docs);
  const [selectedId, setSelectedId] = useState<string>(initialSelectedId || docs[0]?.id || "");
  const [showDriveTutorial, setShowDriveTutorial] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importedLocalCount, setImportedLocalCount] = useState(0);

  // Sync local state whenever modal opens; merge any previously local-only browser docs so the admin can publish them in 1 click
  useEffect(() => {
    if (isOpen) {
      const existingIds = new Set(docs.map((d) => d.id));
      const existingLinks = new Set(docs.map((d) => d.link.trim()));
      const extras = pendingLocalDocs.filter(
        (d) =>
          !d.link.startsWith("data:") &&
          !existingIds.has(d.id) &&
          !existingLinks.has(d.link.trim())
      );

      const merged = extras.length > 0 ? [...docs, ...extras] : docs;
      setLocalDocs(merged);
      setImportedLocalCount(extras.length);
      setSelectedId(initialSelectedId || extras[0]?.id || merged[0]?.id || "");
      setSaveError(null);
      setSaveSuccess(false);
      setConfirmReset(false);
    }
  }, [isOpen, docs, pendingLocalDocs, initialSelectedId]);

  if (!isOpen) return null;

  const currentDoc = localDocs.find((d) => d.id === selectedId) || localDocs[0];
  const driveInfo = currentDoc ? parseDriveUrl(currentDoc.link) : null;
  const isDrive = currentDoc ? isDriveUrl(currentDoc.link) : false;

  const handleUpdateCurrent = (updates: Partial<TransparencyDoc>) => {
    if (!currentDoc) return;
    setSaveError(null);
    setLocalDocs((prev) => prev.map((d) => (d.id === currentDoc.id ? { ...d, ...updates } : d)));
  };

  const handleAddDoc = () => {
    const newId = `doc-${Date.now()}`;
    const newDoc: TransparencyDoc = {
      id: newId,
      name: "Novo Documento",
      desc: "Descrição do documento oficial",
      tag: "Documento",
      link: "",
      isCustom: true,
    };
    setLocalDocs((prev) => [...prev, newDoc]);
    setSelectedId(newId);
    setSaveError(null);
  };

  const handleDeleteCurrent = () => {
    if (!currentDoc) return;
    if (localDocs.length <= 1) return;
    const remaining = localDocs.filter((d) => d.id !== currentDoc.id);
    setLocalDocs(remaining);
    setSelectedId(remaining[0].id);
    setSaveError(null);
  };

  const handleSaveAll = async () => {
    if (isSaving) return;

    // Validate every document against Firestore blueprint constraints before attempting commit
    for (const d of localDocs) {
      const validationMsg = validateDocumentForCloud(d);
      if (validationMsg) {
        setSelectedId(d.id);
        setSaveError(validationMsg);
        return;
      }
    }

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSaveDocs(localDocs);
      setSaveSuccess(true);
      setImportedLocalCount(0);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "AUTH_REQUIRED") {
        setSaveError("Sua sessão de administrador expirou. Feche e entre novamente com sua conta Google.");
      } else if (msg.includes("Missing or insufficient permissions") || msg.includes("permission-denied")) {
        setSaveError(
          "Permissão negada no banco online. Verifique se está conectado com a conta Google de administrador autorizada."
        );
      } else if (msg.includes("Quota exceeded")) {
        setSaveError("Limite diário gratuito do banco de dados atingido. Tente novamente após a renovação diária.");
      } else {
        setSaveError(
          msg && !msg.startsWith("{")
            ? msg
            : "Não foi possível publicar online agora. Verifique sua conexão e tente novamente."
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetConfirmed = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      await onResetDocs();
      setConfirmReset(false);
      onClose();
    } catch {
      setSaveError("Não foi possível restaurar os documentos padrões online. Verifique sua conexão e permissão.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-6 lg:p-10 font-sans">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-5xl bg-[#0E1017] rounded-3xl border border-white/10 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden z-10 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02] gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-1.5 h-6 bg-primary rounded-full shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-white flex items-center gap-2 flex-wrap">
                <span>Gerenciar Arquivos & Links Online</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tracking-wider">
                  <Cloud className="w-3 h-3" /> Sincronização na Nuvem
                </span>
              </h2>
              <p className="text-xs text-white/50 font-normal truncate">
                {auth.currentUser?.email
                  ? `Publicando como ${auth.currentUser.email} • Visível em todos os dispositivos ao salvar.`
                  : "Configure links do Google Drive ou arquivos oficiais para publicação online."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowDriveTutorial(!showDriveTutorial)}
              className="px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary hover:text-black transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Dica Google Drive</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-xl transition-colors text-white/50 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notice if local-only documents from this browser were recovered for online publishing */}
        {importedLocalCount > 0 && (
          <div className="bg-emerald-500/10 border-b border-emerald-500/25 px-6 py-3 text-xs text-emerald-200 flex items-center gap-3">
            <CloudUpload className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Recuperamos <strong>{importedLocalCount}</strong> documento(s) que estava(m) salvo(s) apenas neste navegador. Clique em <strong>&ldquo;Salvar e Publicar Online&rdquo;</strong> abaixo para deixá-lo(s) visível(is) em todos os dispositivos!
            </span>
          </div>
        )}

        {/* Google Drive Helper Tutorial Banner */}
        <AnimatePresence>
          {showDriveTutorial && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-4 text-xs text-amber-200 overflow-hidden"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-bold text-amber-300">
                    Como publicar um documento para abrir em qualquer celular ou computador:
                  </p>
                  <p className="text-amber-200/80 leading-relaxed">
                    1. Envie o PDF para o <strong>Google Drive</strong>, clique com o botão direito &rarr; <strong>Compartilhar</strong> &rarr; troque &ldquo;Restrito&rdquo; para <strong>&ldquo;Qualquer pessoa com o link&rdquo;</strong>.
                  </p>
                  <p className="text-amber-200/80 leading-relaxed">
                    2. Copie o link, cole no campo abaixo e clique em <strong>&ldquo;Salvar e Publicar Online&rdquo;</strong>. O documento aparecerá imediatamente para todos os visitantes em qualquer dispositivo!
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Body: Left sidebar list, Right editor */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
          {/* Left list of buttons */}
          <div className="w-full md:w-80 border-r border-white/10 p-4 space-y-2 overflow-y-auto shrink-0 bg-black/40">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5">
              <span className="text-[10px] font-black uppercase tracking-wider text-white/40">
                Botões Cadastrados ({localDocs.length})
              </span>
              <button
                type="button"
                onClick={handleAddDoc}
                className="flex items-center gap-1 text-[11px] font-bold text-primary hover:text-white bg-primary/10 border border-primary/20 hover:bg-primary/20 px-2.5 py-1 rounded-lg transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
            </div>

            <div className="space-y-1.5">
              {localDocs.map((doc) => {
                const isSelected = doc.id === currentDoc?.id;
                const docIsDrive = isDriveUrl(doc.link);

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    className={`w-full text-left p-3 rounded-2xl transition-all border flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-primary text-black border-primary font-bold shadow-lg shadow-primary/20"
                        : "bg-white/[0.02] border-white/5 hover:border-white/20 text-white/80 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black uppercase tracking-tight truncate">
                        {doc.name || "Sem título"}
                      </div>
                      <div className={`text-[10px] truncate ${isSelected ? "text-black/70" : "text-white/40"}`}>
                        {docIsDrive
                          ? "Google Drive (Online)"
                          : doc.link.startsWith("/")
                          ? "PDF Oficial do Site"
                          : doc.link
                          ? "Link Externo (Online)"
                          : "Aguardando link..."}
                      </div>
                    </div>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ${
                        isSelected ? "bg-black/20 text-black" : "bg-white/5 text-white/50"
                      }`}
                    >
                      {doc.tag || "PDF"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Editor Form */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-[#0E1017]">
            {currentDoc ? (
              <div className="space-y-6 max-w-2xl">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/5">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black uppercase tracking-wider text-primary truncate">
                      Configuração do Botão: {currentDoc.name || "Novo Documento"}
                    </h3>
                    <p className="text-xs text-white/50">
                      Altere o título, descrição e o link do arquivo associado.
                    </p>
                  </div>
                  {localDocs.length > 1 && (
                    <button
                      type="button"
                      onClick={handleDeleteCurrent}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                      title="Excluir este botão"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  )}
                </div>

                {/* Name & Tag Inputs */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
                      Título do Botão
                    </label>
                    <input
                      type="text"
                      maxLength={DOC_CONSTRAINTS.nameMaxLength}
                      value={currentDoc.name}
                      onChange={(e) => handleUpdateCurrent({ name: e.target.value })}
                      placeholder="Ex: Preservação e Valorização do Congado"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-medium focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
                      Etiqueta / Badge
                    </label>
                    <input
                      type="text"
                      maxLength={DOC_CONSTRAINTS.tagMaxLength}
                      value={currentDoc.tag}
                      onChange={(e) => handleUpdateCurrent({ tag: e.target.value })}
                      placeholder="Ex: Documento • 2026"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-medium focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
                    Descrição do Documento
                  </label>
                  <textarea
                    rows={3}
                    maxLength={DOC_CONSTRAINTS.descMaxLength}
                    value={currentDoc.desc}
                    onChange={(e) => handleUpdateCurrent({ desc: e.target.value })}
                    placeholder="Ex: Resumo institucional e objeto do projeto ou documento"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-medium focus:border-primary focus:outline-none resize-none"
                  />
                </div>

                {/* File Link Configuration Section */}
                <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <LinkIcon className="w-4 h-4 text-primary" /> Link do Arquivo (Google Drive ou URL)
                    </label>
                    {isDrive && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Link do Google Drive
                      </span>
                    )}
                  </div>

                  <input
                    type="text"
                    maxLength={DOC_CONSTRAINTS.linkMaxLength}
                    value={currentDoc.link}
                    onChange={(e) => handleUpdateCurrent({ link: e.target.value })}
                    placeholder="Cole aqui o link do Google Drive (ex: https://drive.google.com/file/d/...)"
                    className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white text-xs font-mono focus:border-primary focus:outline-none"
                  />

                  {/* Google Drive Status & Preview Feedback */}
                  {driveInfo ? (
                    <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 space-y-2">
                      <div className="flex items-center gap-2 text-primary font-bold text-xs">
                        <Check className="w-4 h-4" /> ID do Google Drive reconhecido:{" "}
                        <span className="font-mono text-[11px] text-white/80 truncate">{driveInfo.id}</span>
                      </div>
                      <p className="text-[11px] text-white/60 leading-relaxed">
                        Pronto para publicação online! Ao salvar, todos os dispositivos abrirão este documento automaticamente.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={driveInfo.viewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-bold"
                        >
                          <ExternalLink className="w-3 h-3" /> Testar no Google Drive
                        </a>
                        <span className="text-white/20">•</span>
                        <a
                          href={driveInfo.downloadUrl}
                          className="inline-flex items-center gap-1 text-[11px] text-white/70 hover:text-white font-bold"
                        >
                          Testar Download Direto
                        </a>
                      </div>
                    </div>
                  ) : isDrive ? (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                      Link do Drive inserido. Certifique-se de que o arquivo esteja compartilhado como &ldquo;Qualquer pessoa com o link&rdquo;.
                    </div>
                  ) : null}

                  {/* Or select from official preloaded files */}
                  <div className="pt-2 border-t border-white/5 space-y-2">
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider block">
                      Ou selecione um dos arquivos oficiais do site:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PRELOADED_FILES.map((pf) => (
                        <button
                          key={pf.path}
                          type="button"
                          onClick={() => handleUpdateCurrent({ link: pf.path, tag: "PDF Oficial" })}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all border cursor-pointer ${
                            currentDoc.link === pf.path
                              ? "bg-primary text-black border-primary"
                              : "bg-white/5 border-white/5 hover:bg-white/10 text-white/60 hover:text-white"
                          }`}
                        >
                          {pf.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cloud upload guidance (Google Drive ensures cross-device visibility) */}
                  <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[11px] text-white/50 leading-snug">
                      Tem um PDF no computador? Suba no Google Drive (acesso público) e cole o link acima para aparecer em todos os celulares e computadores.
                    </span>
                    <a
                      href="https://drive.google.com/drive/my-drive"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg border border-white/10 inline-flex items-center gap-1.5 transition-colors shrink-0 w-fit"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-primary" />
                      <span>Abrir Google Drive</span>
                    </a>
                  </div>
                </div>

                {/* Optional Backup Link */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white/50 uppercase tracking-wider">
                    Link de Espelho / Backup (Opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={DOC_CONSTRAINTS.backupLinkMaxLength}
                    value={currentDoc.backupLink || ""}
                    onChange={(e) => handleUpdateCurrent({ backupLink: e.target.value })}
                    placeholder="Link alternativo de segurança (Google Drive ou web)"
                    className="w-full px-4 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-white/10 bg-black/60 space-y-3">
          {saveError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}

          {confirmReset && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>Tem certeza? Isso restaurará a lista padrão oficial online para todos os dispositivos.</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleResetConfirmed}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                >
                  Confirmar Restauração
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-white/40 hover:text-white flex items-center gap-1.5 transition-colors font-bold uppercase tracking-wider cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restaurar Padrões Oficiais
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-colors text-xs font-bold uppercase tracking-wider flex-1 sm:flex-none text-center cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveAll}
                className="px-8 py-2.5 rounded-xl bg-primary hover:bg-orange-500 disabled:opacity-60 text-black font-black uppercase text-xs tracking-wider transition-all shadow-lg shadow-primary/20 flex-1 sm:flex-none text-center flex items-center justify-center gap-2 cursor-pointer"
              >
                {saveSuccess ? (
                  <>
                    <Check className="w-4 h-4" /> Publicado Online!
                  </>
                ) : isSaving ? (
                  "Publicando Online..."
                ) : (
                  <>
                    <CloudUpload className="w-4 h-4" /> Salvar e Publicar Online
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
