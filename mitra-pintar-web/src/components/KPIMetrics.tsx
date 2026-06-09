'use client';

import React from 'react';
import { 
  TrendingUp, 
  QrCode, 
  ShieldCheck, 
  DollarSign, 
  ArrowUpRight 
} from 'lucide-react';

interface KPIMetricsProps {
  todayRevenue: number;
  transactionVolume: number;
  lendingLimit: number;
}

export default function KPIMetrics({ todayRevenue, transactionVolume, lendingLimit }: KPIMetricsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {/* Card 1: Pendapatan QRIS Hari Ini */}
      <div className="relative overflow-hidden rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-emerald-accent/30 hover:shadow-[0_8px_30px_rgb(6,11,25,0.4)]">
        {/* Glow effect on hover */}
        <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-emerald-accent/5 blur-2xl transition-all duration-300 group-hover:bg-emerald-accent/10"></div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Pendapatan QRIS Hari Ini</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/25">
            <QrCode size={18} />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          <span className="text-2xl font-black text-white tracking-tight">
            {formatCurrency(todayRevenue)}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-accent/10 px-2 py-0.5 text-[10px] font-bold text-emerald-accent border border-emerald-accent/10">
              <ArrowUpRight size={10} />
              +12.4%
            </span>
            <span className="text-[10px] font-medium text-slate-500">vs kemarin</span>
          </div>
        </div>
      </div>

      {/* Card 2: Volume Transaksi */}
      <div className="relative overflow-hidden rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-emerald-accent/30 hover:shadow-[0_8px_30px_rgb(6,11,25,0.4)]">
        <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-emerald-accent/5 blur-2xl"></div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Volume Transaksi</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/25">
            <TrendingUp size={18} />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          <span className="text-2xl font-black text-white tracking-tight">
            {transactionVolume} Sukses
          </span>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-semibold text-emerald-accent">100% Berhasil</span>
            <span className="text-[10px] font-medium text-slate-500">| 0 Gagal hari ini</span>
          </div>
        </div>
      </div>

      {/* Card 3: Limit Pendanaan Mikro */}
      <div className="relative overflow-hidden rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-emerald-accent/30 hover:shadow-[0_8px_30px_rgb(6,11,25,0.4)] sm:col-span-2 lg:col-span-1">
        <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-blue-500/5 blur-2xl"></div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Limit Pendanaan Mikro</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/25">
            <ShieldCheck size={18} />
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          <span className="text-2xl font-black text-white tracking-tight">
            {formatCurrency(lendingLimit)}
          </span>
          <div className="flex items-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-accent/10 px-2 py-0.5 text-[10px] font-bold text-emerald-accent border border-emerald-accent/10">
              <ShieldCheck size={10} />
              Disetujui Astra Financial
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
