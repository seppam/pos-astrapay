'use client';

import React, { useState } from 'react';
import { Bell, User, ChevronDown, CheckCircle2, AlertTriangle } from 'lucide-react';

interface HeaderProps {
  balance: number;
  notifications: Array<{ id: string; text: string; time: string; type: 'info' | 'warning' | 'success' }>;
  onClearNotifications: () => void;
}

export default function Header({ balance, notifications, onClearNotifications }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-navy-accent/50 bg-navy-card/85 px-6 backdrop-blur-md">
      {/* Left side: Merchant Info */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col">
          <h1 className="text-base font-semibold text-white tracking-wide">
            Toko Kelontong Berkah Karawang
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-accent opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-accent"></span>
            </span>
            <span className="text-[11px] font-medium text-emerald-accent">Merchant Online</span>
          </div>
        </div>
      </div>

      {/* Right side: Wallet, Notification & Profile */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Wallet Balance Display (Live State Link) */}
        <div className="hidden sm:flex flex-col items-end border-r border-navy-accent/40 pr-6">
          <span className="text-[9px] uppercase tracking-wider text-slate-400">Saldo Utama AstraPay</span>
          <span className="text-sm font-bold text-emerald-accent">{formatCurrency(balance)}</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-full p-2 text-slate-300 hover:bg-navy-accent hover:text-white transition-colors duration-200 focus:outline-none"
            aria-label="Notifikasi"
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-navy-card">
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              {/* Overlay to close notifications */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-navy-accent bg-navy-card shadow-2xl ring-1 ring-black/5 z-20 transition-all duration-200">
                <div className="flex items-center justify-between border-b border-navy-accent/40 px-4 py-3">
                  <span className="text-xs font-bold text-white">Notifikasi AI Inventory</span>
                  {notifications.length > 0 && (
                    <button
                      onClick={() => {
                        onClearNotifications();
                        setShowNotifications(false);
                      }}
                      className="text-[10px] font-medium text-emerald-accent hover:underline focus:outline-none"
                    >
                      Tandai Dibaca
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
                      <CheckCircle2 className="text-emerald-accent mb-2" size={22} />
                      <p className="text-xs text-slate-300 font-medium">Semua berjalan lancar!</p>
                      <p className="text-[10px] text-slate-500 mt-1">Stok aman & tidak ada rekomendasi restock.</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="flex gap-3 border-b border-navy-accent/25 px-4 py-3 hover:bg-navy-hover transition-colors duration-150"
                      >
                        <div className="mt-0.5">
                          {notif.type === 'warning' ? (
                            <AlertTriangle className="text-amber-500" size={15} />
                          ) : (
                            <CheckCircle2 className="text-emerald-accent" size={15} />
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <p className="text-xs text-slate-200 leading-snug">{notif.text}</p>
                          <span className="text-[9px] text-slate-500">{notif.time}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-2 pl-2 cursor-pointer group">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-accent/20 text-xs font-bold text-emerald-accent border border-emerald-accent/30 group-hover:border-emerald-accent/60 transition-colors duration-200">
            TK
          </div>
          <div className="hidden md:flex flex-col items-start">
            <span className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors duration-200">Karawang Admin</span>
            <span className="text-[9px] text-slate-400">ID: AP-88294</span>
          </div>
          <ChevronDown size={14} className="text-slate-400 group-hover:text-white transition-colors duration-200" />
        </div>
      </div>
    </header>
  );
}
