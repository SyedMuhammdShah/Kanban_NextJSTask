"use client";

import { useState } from "react";

export default function MobileNav() {
  const [activeTab, setActiveTab] = useState("board");

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-[64px] items-center justify-around border-t border-[#C2C6D6] bg-white/95 backdrop-blur-md px-2 shadow-[0_-2px_10px_rgba(0,0,0,0.04)] lg:hidden">
      {/* Board Tab */}
      <button
        type="button"
        onClick={() => setActiveTab("board")}
        className={`flex min-w-[64px] flex-col items-center justify-center gap-1 py-1 font-['Inter'] text-[11px] font-medium transition-all active:scale-95 ${
          activeTab === "board" ? "text-[#0058BE] font-bold" : "text-[#424754] hover:text-[#141B2B]"
        }`}
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
        </svg>
        <span>Board</span>
      </button>

      {/* Create Task Quick Trigger on Mobile Nav */}
      <button
        type="button"
        onClick={() => {
          const event = new CustomEvent("open-create-task-modal");
          window.dispatchEvent(event);
        }}
        className="flex min-w-[64px] flex-col items-center justify-center gap-1 py-1 font-['Inter'] text-[11px] font-medium text-[#424754] transition-all active:scale-95 hover:text-[#0058BE]"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0058BE] text-white shadow-xs">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <span className="text-[10px] font-semibold text-[#0058BE]">New Task</span>
      </button>

      {/* Activity Tab */}
      <button
        type="button"
        onClick={() => setActiveTab("activity")}
        className={`flex min-w-[64px] flex-col items-center justify-center gap-1 py-1 font-['Inter'] text-[11px] font-medium transition-all active:scale-95 ${
          activeTab === "activity" ? "text-[#0058BE] font-bold" : "text-[#424754] hover:text-[#141B2B]"
        }`}
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span>Activity</span>
      </button>

      {/* Settings Tab */}
      <button
        type="button"
        onClick={() => setActiveTab("settings")}
        className={`flex min-w-[64px] flex-col items-center justify-center gap-1 py-1 font-['Inter'] text-[11px] font-medium transition-all active:scale-95 ${
          activeTab === "settings" ? "text-[#0058BE] font-bold" : "text-[#424754] hover:text-[#141B2B]"
        }`}
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>Settings</span>
      </button>
    </nav>
  );
}
