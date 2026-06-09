'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Coins, 
  QrCode, 
  X,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ currentTab, setCurrentTab, isOpen, setIsOpen }: SidebarProps) {
  const menuItems = [
    { id: 'overview', name: 'Ikhtisar Bisnis', icon: LayoutDashboard },
    { id: 'inventory', name: 'AI Inventory Forecast', icon: TrendingUp, badge: 'AI Suggest' },
    { id: 'lending', name: 'Astra Pinjaman Modal', icon: Coins },
    { id: 'qris', name: 'Riwayat QRIS', icon: QrCode },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed bottom-0 top-0 left-0 z-50 flex w-64 flex-col border-r border-navy-accent/50 bg-navy-card transition-transform duration-300 lg:sticky lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header / Logo */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-navy-accent/50">
          <div className="flex items-center gap-2">
            {/* Custom Glowing SVG Logo */}
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-emerald-accent to-blue-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
              <Sparkles size={16} className="text-white animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-white tracking-wider">AstraPay</span>
              <span className="text-[10px] font-semibold text-emerald-accent tracking-widest uppercase">Mitra Pintar</span>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-accent hover:text-white lg:hidden"
            aria-label="Tutup Menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsOpen(false); // Close drawer on mobile click
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-xs font-semibold tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-accent/20 to-emerald-accent/5 text-emerald-accent border-l-4 border-emerald-accent shadow-[inset_4px_0_12px_rgba(16,185,129,0.05)]'
                    : 'text-slate-400 hover:bg-navy-hover hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon
                    size={18}
                    className={`transition-colors duration-200 ${
                      isActive ? 'text-emerald-accent' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge && !isActive && (
                  <span className="rounded-full bg-emerald-accent/15 px-2 py-0.5 text-[8px] font-bold text-emerald-accent">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <ChevronRight size={14} className="text-emerald-accent animate-in fade-in slide-in-from-left-1" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Brand Info */}
        <div className="border-t border-navy-accent/50 p-4">
          <div className="rounded-xl bg-navy-accent/20 p-4 border border-navy-accent/40 text-center">
            <p className="text-[10px] text-slate-400 font-medium">Bantu kami meningkatkan layanan</p>
            <a 
              href="#feedback"
              className="mt-2 block rounded-lg bg-navy-accent hover:bg-navy-hover py-1.5 text-[10px] font-bold text-white transition-all border border-navy-accent"
            >
              Kirim Feedback
            </a>
          </div>
          <div className="mt-4 flex items-center justify-center gap-1.5 text-[9px] text-slate-500">
            <span>Powered by Astra Financial</span>
            <span className="h-1 w-1 rounded-full bg-slate-600"></span>
            <span>v1.2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
