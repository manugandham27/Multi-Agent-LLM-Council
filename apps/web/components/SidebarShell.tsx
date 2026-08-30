'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Layers, LayoutDashboard, Sparkles, Cpu, Award, TrendingUp, History, Settings,
  ChevronLeft, ChevronRight, Search, ShieldCheck, Sun, Moon, User, Activity, FileText
} from 'lucide-react';
import { CommandPalette } from './CommandPalette';

export const SidebarShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Keyboard shortcut for ⌘K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  };

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/solver', label: 'Ask Council', icon: Sparkles },
    { href: '/models', label: 'Models Index', icon: Cpu },
    { href: '/benchmarks', label: 'Benchmark Lab', icon: Award },
    { href: '/analytics', label: 'Analytics', icon: TrendingUp },
    { href: '/history', label: 'History & Logs', icon: History },
  ];

  const secondaryItems = [
    { href: '/settings', label: 'Settings', icon: Settings },
    { href: '/docs', label: 'API & Docs', icon: FileText },
  ];

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 font-sans antialiased">
      {/* ⌘K Command Palette Modal */}
      <CommandPalette isOpen={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />

      {/* Left Sidebar */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 bg-slate-900/90 border-r border-slate-800/80 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div>
          {/* Header / Logo */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
            <Link href="/dashboard" className="flex items-center space-x-3 group overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Layers className="w-5 h-5 text-white" />
              </div>
              {!collapsed && (
                <div className="transition-opacity duration-200">
                  <span className="font-extrabold text-base tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400 block leading-tight">
                    LLM COUNCIL
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-blue-400 font-bold block -mt-0.5">
                    Multi-Agent AI
                  </span>
                </div>
              )}
            </Link>

            <button
              onClick={() => setCollapsed(!collapsed)}
              className="text-slate-500 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Primary Navigation Links */}
          <div className="p-3 space-y-1">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              {!collapsed && 'Core Platform'}
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href === '/solver' && pathname === '/solve');
              return (
                <Link
                  key={item.href}
                  href={item.href === '/solver' ? '/solver' : item.href}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 font-semibold shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>

          {/* Secondary Links */}
          <div className="p-3 space-y-1 border-t border-slate-800/60 mt-2">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              {!collapsed && 'System & Docs'}
            </div>
            {secondaryItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-slate-800 text-slate-100 border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer System Status & Profile */}
        <div className="p-3 border-t border-slate-800/80 space-y-2">
          {/* Provider Health Pill */}
          <div className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center space-x-2 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            {!collapsed && (
              <span className="text-slate-300 font-medium truncate">
                6/6 providers operational
              </span>
            )}
          </div>

          {/* Profile & Theme Toggle */}
          <div className="flex items-center justify-between px-2 pt-1">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 text-xs font-bold shrink-0">
                A
              </div>
              {!collapsed && (
                <div className="text-left leading-tight">
                  <span className="text-xs font-semibold text-slate-200 block truncate">Admin</span>
                  <span className="text-[10px] text-slate-500 block truncate">admin@llmcouncil.com</span>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                onClick={toggleTheme}
                className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
          {/* ⌘K Trigger Button */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center space-x-3 px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 text-xs transition-all w-64"
          >
            <Search className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="flex-1 text-left">Search or type command...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-slate-950 text-slate-400 rounded border border-slate-800">
              ⌘K
            </kbd>
          </button>

          {/* Quick Actions */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span className="hidden sm:inline">Consensus Engine Verified</span>
            </div>

            <Link
              href="/solver"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask Council</span>
            </Link>
          </div>
        </header>

        {/* Page View Container */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
