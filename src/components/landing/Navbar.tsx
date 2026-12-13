'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Sun, Moon } from 'lucide-react';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isLoggedIn: boolean;
}

export function Navbar({ theme, onToggleTheme, isLoggedIn }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-(--border-subtle) bg-(--bg-surface)/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 border border-(--accent-border) bg-(--accent-primary-bg) flex items-center justify-center p-1 rounded-sm transition-colors">
            <Image
              src="/logo.png"
              alt="Job Radar"
              width={20}
              height={20}
              className="w-5 h-5 object-contain rounded-sm"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base tracking-tight text-(--text-primary)">
              Job Radar
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          <a
            href="#how-it-works"
            className="text-(--text-secondary) hover:text-(--accent-primary) transition-colors"
          >
            How it works
          </a>
          <a
            href="#features"
            className="text-(--text-secondary) hover:text-(--accent-primary) transition-colors"
          >
            Features
          </a>
          <a
            href="#plans"
            className="text-(--text-secondary) hover:text-(--accent-primary) transition-colors"
          >
            Plans
          </a>
          <a
            href="#faq"
            className="text-(--text-secondary) hover:text-(--accent-primary) transition-colors"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="h-8 w-8 inline-flex items-center justify-center border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-surface-hover) hover:border-(--border-strong) text-(--text-secondary) hover:text-(--text-primary) rounded-sm transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            href={isLoggedIn ? '/dashboard' : '/login'}
            className="hidden md:inline-flex h-9 items-center gap-2 px-4 bg-(--accent-primary) hover:bg-(--accent-primary-hover) text-(--accent-primary-text) font-semibold text-sm rounded-md transition-colors"
          >
            <span>{isLoggedIn ? 'Open dashboard' : 'Get started'}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
