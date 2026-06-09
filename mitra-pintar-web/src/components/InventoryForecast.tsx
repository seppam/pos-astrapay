'use client';

import React, { useState } from 'react';
import { 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  ShoppingBag, 
  Loader2 
} from 'lucide-react';

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  status: 'Kritis' | 'Rendah' | 'Aman';
  aiAction: string;
  restockQuantity: number;
  restockCost: number;
}

interface InventoryForecastProps {
  items: InventoryItem[];
  onRestock: (id: string) => void;
  restockingId: string | null;
}

export default function InventoryForecast({ items, onRestock, restockingId }: InventoryForecastProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg">
      {/* Section Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-navy-accent/40 pb-5 mb-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/20">
              <Sparkles size={14} className="animate-pulse" />
            </div>
            <h2 className="text-base font-bold text-white">Rekomendasi Restock AI</h2>
          </div>
          <p className="text-xs text-slate-400">
            Analisis otomatis pasokan barang berdasarkan pola penjualan QRIS harian.
          </p>
        </div>

        {/* Search input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-navy-accent bg-navy-dark px-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-accent focus:outline-none focus:ring-1 focus:ring-emerald-accent/30 sm:w-60"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse text-left">
          <thead>
            <tr className="border-b border-navy-accent/35 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="pb-3 pl-4 font-semibold">Nama Produk</th>
              <th className="pb-3 font-semibold">Stok Saat Ini</th>
              <th className="pb-3 font-semibold">Status Pasokan</th>
              <th className="pb-3 font-semibold hidden md:table-cell">Rekomendasi Tindakan AI</th>
              <th className="pb-3 pr-4 font-semibold text-right">Aksi Kulakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-accent/20 text-xs">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 font-medium">
                  Tidak ada produk ditemukan.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
                <tr 
                  key={item.id} 
                  className="group hover:bg-navy-hover/30 transition-all duration-150"
                >
                  {/* Product Name */}
                  <td className="py-4 pl-4 font-bold text-slate-200 group-hover:text-white">
                    {item.name}
                  </td>

                  {/* Stock */}
                  <td className="py-4 font-medium text-slate-300">
                    {item.stock} Pcs
                  </td>

                  {/* Status Badge */}
                  <td className="py-4">
                    <span 
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                        item.status === 'Kritis'
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : item.status === 'Rendah'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-accent border-emerald-500/20'
                      }`}
                    >
                      <span 
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.status === 'Kritis'
                            ? 'bg-red-500 animate-ping'
                            : item.status === 'Rendah'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                      {item.status}
                    </span>
                  </td>

                  {/* AI Action Text */}
                  <td className="py-4 max-w-sm text-slate-400 leading-relaxed hidden md:table-cell">
                    <div className="flex gap-2">
                      <div className="mt-0.5 shrink-0">
                        {item.status !== 'Aman' ? (
                          <AlertTriangle className="text-amber-500" size={13} />
                        ) : (
                          <CheckCircle className="text-emerald-accent" size={13} />
                        )}
                      </div>
                      <span className={item.status === 'Aman' ? 'text-slate-500 font-medium' : 'text-slate-300 font-medium'}>
                        {item.aiAction}
                      </span>
                    </div>
                  </td>

                  {/* Restock Button */}
                  <td className="py-4 pr-4 text-right">
                    {item.status !== 'Aman' ? (
                      <button
                        onClick={() => onRestock(item.id)}
                        disabled={restockingId !== null}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-accent hover:bg-emerald-hover disabled:bg-emerald-accent/30 text-navy-dark px-3 py-1.5 text-xs font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:shadow-[0_0_18px_rgba(16,185,129,0.3)] cursor-pointer disabled:cursor-not-allowed"
                      >
                        {restockingId === item.id ? (
                          <>
                            <Loader2 size={13} className="animate-spin text-navy-dark" />
                            <span>Proses...</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={13} />
                            <span>Kulakan ({formatCurrency(item.restockCost)})</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-accent bg-emerald-accent/10 border border-emerald-accent/20 px-2.5 py-1 rounded-xl">
                        <CheckCircle size={12} />
                        Terpenuhi
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Bottom informational bar */}
      <div className="mt-4 flex flex-col gap-2 rounded-xl bg-navy-accent/10 border border-navy-accent/25 p-4 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-emerald-accent" />
          <span>Kecepatan Restock AI: <strong>Instan (1-3 Detik)</strong> via Saldo AstraPay.</span>
        </div>
        <div>
          <span>Semua harga sudah termasuk diskon merchant 5%.</span>
        </div>
      </div>
    </div>
  );
}
