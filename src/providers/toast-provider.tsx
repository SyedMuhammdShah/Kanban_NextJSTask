"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CustomToast, ToastMessage, ToastType } from "@/components/ui/custom-toast";

interface ToastContextType {
  toast: {
    success: (title: string, message: string, duration?: number) => void;
    error: (title: string, message: string, duration?: number) => void;
    warning: (title: string, message: string, duration?: number) => void;
    info: (title: string, message: string, duration?: number) => void;
  };
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastType, title: string, message: string, duration?: number) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message, duration }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toastHelpers = {
    success: (title: string, message: string, duration?: number) => addToast("success", title, message, duration),
    error: (title: string, message: string, duration?: number) => addToast("error", title, message, duration),
    warning: (title: string, message: string, duration?: number) => addToast("warning", title, message, duration),
    info: (title: string, message: string, duration?: number) => addToast("info", title, message, duration),
  };

  return (
    <ToastContext.Provider value={{ toast: toastHelpers, removeToast }}>
      {children}

      {/* Floating Toast Notification Container - z-[99999] Topmost Stack Layer */}
      <div className="fixed bottom-6 right-6 z-[99999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <CustomToast key={t.id} toast={t} onClose={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
