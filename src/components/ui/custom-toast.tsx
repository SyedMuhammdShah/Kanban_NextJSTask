"use client";

import { useEffect, useState } from "react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
}

interface CustomToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

export function CustomToast({ toast, onClose }: CustomToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger slide-in animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const autoCloseTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose(toast.id), 300);
    }, toast.duration || 4000);

    return () => clearTimeout(autoCloseTimer);
  }, [toast, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(toast.id), 300);
  };

  // Color mappings per Figma spec
  const config = {
    success: {
      borderColor: "border-l-[#00855B]",
      iconBg: "bg-[rgba(0,133,91,0.1)]",
      iconColor: "text-[#00855B]",
      iconSvg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
    error: {
      borderColor: "border-l-[#DC2626]",
      iconBg: "bg-[rgba(220,38,38,0.1)]",
      iconColor: "text-[#DC2626]",
      iconSvg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    },
    warning: {
      borderColor: "border-l-[#D97706]",
      iconBg: "bg-[rgba(217,119,6,0.1)]",
      iconColor: "text-[#D97706]",
      iconSvg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
    info: {
      borderColor: "border-l-[#0058BE]",
      iconBg: "bg-[rgba(0,88,190,0.1)]",
      iconColor: "text-[#0058BE]",
      iconSvg: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  }[toast.type];

  return (
    <div
      className={`pointer-events-auto flex min-h-[76px] w-[352px] max-w-[384px] items-center gap-4 rounded-[12px] border border-y-[#E2E8F0] border-r-[#E2E8F0] border-l-[4px] ${config.borderColor} bg-white/95 p-4 backdrop-blur-md shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] transition-all duration-300 transform ${
        isVisible ? "translate-y-0 opacity-100 scale-100" : "translate-y-4 opacity-0 scale-95"
      }`}
    >
      {/* Icon Pill Container */}
      <div className={`flex h-9 w-9 min-w-[36px] items-center justify-center rounded-full ${config.iconBg} ${config.iconColor}`}>
        {config.iconSvg}
      </div>

      {/* Message Content */}
      <div className="flex flex-1 flex-col justify-center">
        <h4 className="font-['Inter'] text-[14px] font-semibold leading-5 text-[#141B2B]">
          {toast.title}
        </h4>
        <p className="font-['Inter'] text-[13px] font-medium leading-[18px] text-[#424754]">
          {toast.message}
        </p>
      </div>

      {/* Close Button */}
      <button
        type="button"
        onClick={handleClose}
        className="flex h-6 w-6 items-center justify-center rounded-md text-[#727785] transition-colors hover:bg-slate-100 hover:text-[#141B2B]"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
