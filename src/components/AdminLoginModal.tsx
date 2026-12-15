import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { signInWithPopup, signOut, onAuthStateChanged, type User } from "firebase/auth";
import { Lock, X, AlertCircle, ArrowRight, ShieldCheck, LogOut, Cloud } from "lucide-react";
import { auth, googleProvider } from "../lib/firebase";
import { isAuthorizedAdminUser, BOOTSTRAPPED_ADMIN_EMAIL } from "../services/documentService";

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal = ({ isOpen, onClose, onSuccess }: AdminLoginModalProps) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const authorized = await isAuthorizedAdminUser(currentUser);
        setIsAdmin(authorized);
      } else {
        setIsAdmin(false);
      }
      setCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const authorized = await isAuthorizedAdminUser(result.user);
      if (authorized) {
        setIsAdmin(true);
        onSuccess();
      } else {
        setIsAdmin(false);
        setError(
          `A conta "${result.user.email || "selecionada"}" não tem permissão de administrador. Entre com a conta autorizada (${BOOTSTRAPPED_ADMIN_EMAIL}).`
        );
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setError("Login cancelado. Clique novamente para entrar com sua conta Google.");
      } else if (code === "auth/popup-blocked") {
        setError("O navegador bloqueou o pop-up de login. Permita pop-ups para este site e tente novamente.");
      } else {
        setError("Não foi possível autenticar com o Google. Tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setError(null);
    try {
      await signOut(auth);
      setIsAdmin(false);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 font-sans">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-md bg-[#0F1118] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 text-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent badge */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-lg shadow-primary/10">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary block">
                Painel Restrito Online
              </span>
              <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-white">
                Controle de Arquivos
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-white/60 mb-5 leading-relaxed">
          Entre com sua conta Google de administrador para publicar e atualizar documentos online em tempo real para todos os visitantes e dispositivos.
        </p>

        <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/15 mb-6 flex items-start gap-2.5 text-[11px] text-white/70">
          <Cloud className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>
            Tudo o que você salvar será gravado no banco de dados na nuvem e aparecerá imediatamente no site oficial e em qualquer celular ou computador.
          </span>
        </div>

        {checkingAuth ? (
          <div className="py-6 text-center text-xs text-white/50">
            Verificando sessão...
          </div>
        ) : user && isAdmin ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                  Administrador Conectado
                </span>
                <span className="text-xs font-bold text-white truncate block">
                  {user.email}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSwitchAccount}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors shrink-0 cursor-pointer"
                title="Sair / Trocar conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onSuccess}
              className="w-full py-3.5 px-6 rounded-xl bg-primary hover:bg-orange-500 text-black font-black uppercase text-xs tracking-wider transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Abrir Gerenciador Online</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {user && !isAdmin && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-center justify-between gap-2">
                <span className="truncate">Conectado como: <strong>{user.email}</strong></span>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="text-[10px] font-black uppercase tracking-wider text-amber-300 hover:text-white underline shrink-0 cursor-pointer"
                >
                  Trocar conta
                </button>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isLoading}
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 px-6 rounded-xl bg-primary hover:bg-orange-500 text-black font-black uppercase text-xs tracking-wider transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <span>Conectando com Google...</span>
              ) : (
                <>
                  <span>Entrar com Google (Administrador)</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-white/30">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Publicação Segura na Nuvem
          </span>
          <span>Estrela Guia &copy; 2026</span>
        </div>
      </motion.div>
    </div>
  );
};
