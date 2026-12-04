import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogIn, LogOut, Menu, X } from 'lucide-react';
import { AlgerianScoutsEmblem } from './AlgerianScoutsEmblem';

interface HeaderNavProps {
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  user,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Emblem */}
        <a
          href="#hero"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4B33] rounded-md"
        >
          <AlgerianScoutsEmblem size="sm" />
          <span className="font-display text-base sm:text-lg font-bold text-[#111914] tracking-tight whitespace-nowrap shrink-0">
            الكشافة الإسلامية الجزائرية
          </span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#425247]"
        >
          <a
            href="#hero"
            className="hover:text-[#0E4B33] hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            الرئيسية
          </a>
          <a
            href="#classifications"
            className="hover:text-[#0E4B33] hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            التصنيفات الكشفية
          </a>
          <a
            href="#directory"
            className="hover:text-[#0E4B33] hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            قوائم المنخرطين
          </a>
          <a
            href="#register"
            className="hover:text-[#0E4B33] hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0"
          >
            التسجيل
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authLoading}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#111914] bg-[#F1F5F2] border border-[#D4DFD7] rounded-lg hover:bg-[#E5ECE7] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <LogOut className="w-4 h-4 text-[#0E4B33]" />
              <span className="truncate max-w-[140px]">
                خروج ({user.displayName || user.email?.split('@')[0] || 'حسابي'})
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0E4B33] rounded-lg hover:bg-[#0A3A27] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <LogIn className="w-4 h-4" />
              <span>دخول الأعضاء والقادة</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="فتح قائمة التنقل"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DDE3DE] text-[#111914] hover:bg-[#F1F5F2]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8E3] bg-white px-4 py-4 space-y-2">
          <a
            href="#hero"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 px-3 text-sm font-medium text-[#111914] rounded-lg hover:bg-[#F3F7F4]"
          >
            الرئيسية
          </a>
          <a
            href="#classifications"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 px-3 text-sm font-medium text-[#111914] rounded-lg hover:bg-[#F3F7F4]"
          >
            التصنيفات الكشفية
          </a>
          <a
            href="#directory"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 px-3 text-sm font-medium text-[#111914] rounded-lg hover:bg-[#F3F7F4]"
          >
            قوائم المنخرطين
          </a>
          <a
            href="#register"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 px-3 text-sm font-medium text-[#111914] rounded-lg hover:bg-[#F3F7F4]"
          >
            التسجيل
          </a>
          <div className="pt-2 border-t border-[#E2E8E3]">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#111914] bg-[#F1F5F2] border border-[#D4DFD7] rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0E4B33] rounded-lg"
              >
                <LogIn className="w-4 h-4" />
                <span>دخول الأعضاء والقادة</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
