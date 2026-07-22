"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useAppDispatch } from "@/store";
import { useRouter } from "next/navigation";
import { logout } from "@/store/slices/auth.slice";
import { socket } from "@/lib/socket";
import { getAvatarUrl } from "@/lib/avatar";
import Sidebar from "./sidebar";

interface TopNavbarProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export default function Navbar({ searchQuery = "", onSearchChange }: TopNavbarProps) {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [isMounted, setIsMounted] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Mount effect ensures 100% hydration matching between SSR and initial client render
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close profile dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    if (socket.connected) socket.disconnect();
    localStorage.removeItem("auth-token");
    localStorage.removeItem("auth-user");
    document.cookie = "auth-token=; path=/; max-age=0";
    dispatch(logout());
    router.push("/auth/login");
  }

  // Consistent SSR & Client initial hydration attributes
  const avatarUrl = isMounted
    ? getAvatarUrl(user?.photoURL, user?.displayName || user?.email)
    : getAvatarUrl(undefined, "User");
  const displayName = isMounted ? user?.displayName || "User" : "User";
  const email = isMounted ? user?.email || "user@example.com" : "user@example.com";

  return (
    <>
      <header className="sticky top-0 z-20 flex h-[55px] w-full items-center justify-between border-b border-[#C2C6D6] bg-[#F9F9FF] px-3 sm:px-6 font-sans">
        {/* Left Navigation Container */}
        <div className="flex items-center gap-2 sm:gap-6">
          {/* Mobile Sidebar Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#424754] transition-colors hover:bg-slate-200/60 lg:hidden"
            title="Open navigation menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Brand Title */}
          <span className="font-['Inter'] text-[16px] sm:text-[18px] font-bold leading-[28px] tracking-[-0.18px] text-[#0058BE]">
            Kanban Flow
          </span>

          {/* View Tab Links (Hidden on small mobile) */}
          <nav className="hidden sm:flex items-center gap-4 md:gap-6">
            <Link
              href="/dashboard"
              className="flex items-center border-b-2 border-[#0058BE] pb-1 font-['Inter'] text-[13px] sm:text-[14px] font-bold text-[#0058BE]"
            >
              Board
            </Link>
            <button
              type="button"
              className="rounded px-2 py-1 font-['Inter'] text-[13px] sm:text-[14px] font-normal text-[#424754] hover:bg-slate-200/50"
            >
              List
            </button>
            <button
              type="button"
              className="rounded px-2 py-1 font-['Inter'] text-[13px] sm:text-[14px] font-normal text-[#424754] hover:bg-slate-200/50"
            >
              Timeline
            </button>
          </nav>
        </div>

        {/* Right Search and Actions Container */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Fluid Responsive Search Input */}
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search..."
              className="h-[36px] w-[130px] xs:w-[170px] sm:w-[220px] md:w-[256px] rounded-full border border-[#C2C6D6] bg-[#F1F3FF] pl-9 pr-3 font-['Inter'] text-[13px] sm:text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none transition-all focus:w-[160px] xs:focus:w-[190px] sm:focus:w-[240px] md:focus:w-[256px] focus:border-[#0058BE] focus:bg-white focus:ring-1 focus:ring-[#0058BE]"
            />
            <svg
              className="absolute left-3 h-[16px] w-[16px] text-[#727785]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Action Icon Buttons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Notification Button */}
            <button
              type="button"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#424754] transition-colors hover:bg-slate-200/60"
              title="Notifications"
            >
              <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>

            {/* Filter Settings Button */}
            <button
              type="button"
              className="hidden xs:flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#424754] transition-colors hover:bg-slate-200/60"
              title="Filter Settings"
            >
              <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>

          {/* User Profile Avatar with Popover Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C2C6D6] p-0.5 transition-transform hover:scale-105 outline-none focus:ring-2 focus:ring-[#0058BE] overflow-hidden"
              title="User Profile"
            >
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-[28px] w-[28px] rounded-full object-cover"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0058BE&color=fff&bold=true`;
                }}
              />
            </button>

            {/* Animated Profile Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 top-11 z-50 flex w-72 max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-[#C2C6D6] bg-white p-4 shadow-xl transition-all animate-in fade-in zoom-in-95 duration-200 font-sans">
                {/* User Profile Header */}
                <div className="flex items-center gap-3 pb-3 border-b border-[#E2E8F0]">
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-11 w-11 rounded-full object-cover border border-[#C2C6D6]"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0058BE&color=fff&bold=true`;
                    }}
                  />
                  <div className="flex flex-col truncate">
                    <span className="font-['Inter'] text-[15px] font-bold text-[#141B2B] truncate">
                      {displayName}
                    </span>
                    <span className="font-['Inter'] text-[12px] font-medium text-[#727785] truncate">
                      {email}
                    </span>
                  </div>
                </div>

                {/* Logout Action Button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileOpen(false);
                    handleLogout();
                  }}
                  className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#BA1A1A] font-['Inter'] text-[13px] font-semibold text-white transition-colors hover:bg-red-700 active:scale-95 shadow-xs"
                >
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Overlay Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative z-50 h-full w-[280px] max-w-[80vw] bg-[#F1F3FF] shadow-2xl animate-in slide-in-from-left duration-200">
            <Sidebar isMobile onItemClick={() => setIsMobileDrawerOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
