/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, type ErrorInfo, type ReactNode } from "react";
import EstrelaGuiaSite from "./components/EstrelaGuiaSite";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };
  public declare props: Readonly<ErrorBoundaryProps>;

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-[#11131A] border border-white/10 rounded-3xl p-8 text-center space-y-4">
            <h1 className="text-lg font-black uppercase tracking-tight text-primary">
              Ocorreu um erro inesperado
            </h1>
            <p className="text-xs text-white/60 leading-relaxed">
              Não foi possível carregar esta tela. Recarregue a página para continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-primary text-black font-black uppercase text-xs tracking-wider cursor-pointer"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <EstrelaGuiaSite />
    </AppErrorBoundary>
  );
}
