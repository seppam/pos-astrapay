'use client';

import React, { useState } from 'react';
import { 
  QrCode, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock 
} from 'lucide-react';

export interface QRISTransaction {
  id: string;
  customerName: string;
  amount: number;
  time: string;
  status: 'Sukses' | 'Pending' | 'Gagal';
  method: string;
  type?: 'QRIS' | 'KULAKAN' | 'PINJAMAN' | 'REPAYMENT';
}

interface RiwayatQRISProps {
  transactions: QRISTransaction[];
}

export default function RiwayatQRIS({ transactions }: RiwayatQRISProps) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'Semua' | 'Sukses' | 'Pending' | 'Gagal'>('Semua');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.customerName.toLowerCase().includes(search.toLowerCase()) || 
                          t.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'Semua' || t.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg">
      {/* Header section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-navy-accent/40 pb-5 mb-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/20">
              <QrCode size={14} />
            </div>
            <h2 className="text-base font-bold text-white">Riwayat Transaksi</h2>
          </div>
          <p className="text-xs text-slate-400">
            Daftar transaksi masuk & keluar secara real-time dari merchant Anda.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search bar */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Cari ID / Pelanggan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-navy-accent bg-navy-dark pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-accent focus:outline-none focus:ring-1 focus:ring-emerald-accent/30 w-full sm:w-48"
            />
          </div>

          {/* Filter Status Selector */}
          <div className="flex items-center gap-1 rounded-xl border border-navy-accent bg-navy-dark p-1">
            {(['Semua', 'Sukses', 'Pending', 'Gagal'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition-all cursor-pointer ${
                  filterStatus === status
                    ? 'bg-emerald-accent/25 text-emerald-accent border-l border-emerald-accent/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction list */}
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse text-left">
          <thead>
            <tr className="border-b border-navy-accent/35 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="pb-3 pl-4 font-semibold">ID Transaksi</th>
              <th className="pb-3 font-semibold">Deskripsi / Tipe</th>
              <th className="pb-3 font-semibold text-center">Metode Pembayaran</th>
              <th className="pb-3 font-semibold text-right">Jumlah Dana</th>
              <th className="pb-3 font-semibold text-center">Waktu Transaksi</th>
              <th className="pb-3 pr-4 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-accent/20 text-xs">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500 font-medium">
                  Tidak ada riwayat transaksi ditemukan.
                </td>
              </tr>
            ) : (
              filteredTransactions.map((tx) => {
                const isExpense = tx.type === 'KULAKAN' || tx.type === 'REPAYMENT' || tx.amount < 0;
                return (
                  <tr 
                    key={tx.id} 
                    className="group hover:bg-navy-hover/30 transition-all duration-150"
                  >
                    {/* Transaction ID */}
                    <td className="py-4 pl-4 font-mono font-bold text-slate-300 group-hover:text-white">
                      {tx.id}
                    </td>

                    {/* Customer & Type */}
                    <td className="py-4 font-bold text-slate-200 group-hover:text-white">
                      <div className="flex flex-col gap-0.5">
                        <span>{tx.customerName}</span>
                        {tx.type === 'KULAKAN' && (
                          <span className="inline-block max-w-fit rounded bg-red-950/40 border border-red-900/30 px-1 py-0.5 text-[8px] font-black text-red-400 uppercase tracking-wider">
                            KULAKAN (Pengeluaran)
                          </span>
                        )}
                        {tx.type === 'REPAYMENT' && (
                          <span className="inline-block max-w-fit rounded bg-amber-950/40 border border-amber-900/30 px-1 py-0.5 text-[8px] font-black text-amber-400 uppercase tracking-wider">
                            ANGSURAN (Pengembalian Modal)
                          </span>
                        )}
                        {tx.type === 'PINJAMAN' && (
                          <span className="inline-block max-w-fit rounded bg-emerald-950/40 border border-emerald-900/30 px-1 py-0.5 text-[8px] font-black text-emerald-400 uppercase tracking-wider">
                            PINJAMAN (Penerimaan Modal)
                          </span>
                        )}
                        {(tx.type === 'QRIS' || !tx.type) && (
                          <span className="inline-block max-w-fit rounded bg-blue-950/40 border border-blue-900/30 px-1 py-0.5 text-[8px] font-black text-blue-400 uppercase tracking-wider">
                            QRIS (Pendapatan)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Method */}
                    <td className="py-4 text-center">
                      <span className="rounded-lg bg-navy-accent/40 border border-navy-accent/30 px-2 py-0.5 text-[10px] text-slate-300">
                        {tx.method}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-4 text-right font-black text-xs">
                      {isExpense ? (
                        <span className={tx.type === 'KULAKAN' ? 'text-red-400 font-extrabold' : 'text-amber-400 font-extrabold'}>
                          - {formatCurrency(Math.abs(tx.amount))}
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-extrabold">
                          + {formatCurrency(tx.amount)}
                        </span>
                      )}
                    </td>

                    {/* Time */}
                    <td className="py-4 text-center text-slate-400 font-medium">
                      {tx.time}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 pr-4 text-right">
                      <span 
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${
                          tx.status === 'Sukses'
                            ? 'bg-emerald-500/10 text-emerald-accent border-emerald-500/20'
                            : tx.status === 'Pending'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}
                      >
                        {tx.status === 'Sukses' ? (
                          <CheckCircle2 size={11} className="text-emerald-accent" />
                        ) : tx.status === 'Pending' ? (
                          <Clock size={11} className="text-amber-400" />
                        ) : (
                          <XCircle size={11} className="text-red-400" />
                        )}
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
