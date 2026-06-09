'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Coins, 
  Loader2, 
  CheckCircle2, 
  Info,
  Calendar,
  Percent,
  ArrowRight,
  RotateCcw
} from 'lucide-react';

interface MicroLendingProps {
  lendingLimit: number;
  onApproveLoan: (amount: number) => void;
  creditScore: number;
  onRepayLoan: (amount: number) => void;
}

export default function MicroLending({ lendingLimit, onApproveLoan, creditScore, onRepayLoan }: MicroLendingProps) {
  const [loanAmount, setLoanAmount] = useState(5000000);
  const [tenor, setTenor] = useState(12); // months
  
  // Modal states: 'none' | 'confirm' | 'processing' | 'success'
  const [flowState, setFlowState] = useState<'none' | 'confirm' | 'processing' | 'success'>('none');
  const [loadingStep, setLoadingStep] = useState(0);

  // Repayment simulated loading state
  const [repaying, setRepaying] = useState(false);

  const interestRate = 0.005; // 0.5% flat per month
  const monthlyInterest = loanAmount * interestRate;
  const monthlyPrincipal = loanAmount / tenor;
  const totalMonthlyInstallment = monthlyPrincipal + monthlyInterest;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  // Outstanding loan calculations
  const maxLimit = 15000000;
  const outstandingLoan = maxLimit - lendingLimit;
  const repaymentAmount = Math.min(2500000, outstandingLoan);

  // Restrict loan amount to not exceed the current lending limit
  useEffect(() => {
    if (loanAmount > lendingLimit) {
      setLoanAmount(Math.max(1000000, lendingLimit));
    }
  }, [lendingLimit, loanAmount]);

  // Handle the step-by-step loading animation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (flowState === 'processing') {
      setLoadingStep(0);
      
      const steps = [
        () => setLoadingStep(1), // Menganalisis skor kredit...
        () => setLoadingStep(2), // Menyetujui pinjaman...
        () => setLoadingStep(3), // Menyelesaikan pencairan...
        () => {
          setFlowState('success');
          onApproveLoan(loanAmount);
        }
      ];

      let currentStep = 0;
      const runSteps = () => {
        if (currentStep < steps.length) {
          timer = setTimeout(() => {
            steps[currentStep]();
            currentStep++;
            runSteps();
          }, 600);
        }
      };
      
      runSteps();
    }
    return () => clearTimeout(timer);
  }, [flowState]);

  const handleApplyClick = () => {
    setFlowState('confirm');
  };

  const confirmApplication = () => {
    setFlowState('processing');
  };

  const closePortalModal = () => {
    setFlowState('none');
  };

  // Repay Loan simulation trigger
  const handleRepay = () => {
    if (repaymentAmount <= 0) return;
    setRepaying(true);
    setTimeout(() => {
      onRepayLoan(repaymentAmount);
      setRepaying(false);
    }, 1000);
  };

  // Calculate Credit Grade
  let gradeLetter = 'B';
  let gradeText = 'Baik';
  let gradeColor = 'text-emerald-accent';

  if (creditScore >= 85) {
    gradeLetter = 'A';
    gradeText = 'Sangat Baik';
    gradeColor = 'text-emerald-accent';
  } else if (creditScore >= 70) {
    gradeLetter = 'B';
    gradeText = 'Baik';
    gradeColor = 'text-blue-400';
  } else if (creditScore >= 50) {
    gradeLetter = 'C';
    gradeText = 'Cukup';
    gradeColor = 'text-amber-500';
  } else {
    gradeLetter = 'D';
    gradeText = 'Kurang';
    gradeColor = 'text-red-400';
  }

  // Trigonometric math for circular gauge needle position
  const angle = (creditScore / 100) * 180; // 0 to 180 deg
  const angleRad = ((angle - 180) * Math.PI) / 180; // convert to rad pointing from -PI to 0
  const needleLength = 32;
  const needleX2 = Math.cos(angleRad) * needleLength;
  const needleY2 = Math.sin(angleRad) * needleLength;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Score and Calculator Card (Takes 2 cols on wide screen) */}
      <div className="rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg lg:col-span-2">
        <div className="flex items-center gap-2 border-b border-navy-accent/40 pb-4 mb-6">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/20">
            <Coins size={14} />
          </div>
          <h2 className="text-base font-bold text-white">Portal Modal Instan Astra</h2>
        </div>

        <div className="flex flex-col gap-8 md:flex-row md:items-center">
          {/* Credit Score Meter Widget */}
          <div className="flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-navy-accent/10 border border-navy-accent/20 md:w-56 shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Skor Kredit Merchant</span>
            
            {/* SVG Speedometer Gauge */}
            <div className="relative w-36 h-20 overflow-hidden">
              <svg viewBox="0 0 100 50" className="w-full h-full">
                {/* Dial Arc Background */}
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#1b264f"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                {/* Active Dial Arc (Emerald Green Gradient representation) */}
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="url(#gaugeGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="125"
                  strokeDashoffset={125 - (creditScore / 100) * 125}
                  className="transition-all duration-1000 ease-out"
                />
                
                {/* Needle */}
                <g transform="translate(50,50)">
                  <line
                    x1="0"
                    y1="0"
                    x2={needleX2}
                    y2={needleY2}
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
                </g>

                <defs>
                  <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Score text overlay */}
              <div className="absolute inset-x-0 bottom-0 text-center flex flex-col items-center">
                <span className="text-xl font-black text-white tracking-tight -mb-1">{creditScore}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Score</span>
              </div>
            </div>
            
            <span className={`mt-2 text-xs font-black uppercase tracking-wider ${gradeColor}`}>
              {gradeLetter} - {gradeText}
            </span>
            <span className="text-[9px] text-slate-500 mt-1">Dianalisis oleh Astra Credit Score</span>
          </div>

          {/* Interactive Calculator Slider */}
          <div className="flex-1 w-full space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-400">Pilih Jumlah Pinjaman</span>
                <span className="font-bold text-emerald-accent">Limit Tersedia: {formatCurrency(lendingLimit)}</span>
              </div>

              {/* Slider Input */}
              <input
                type="range"
                min="1000000"
                max={Math.max(1000000, lendingLimit)}
                step="500000"
                value={loanAmount}
                disabled={lendingLimit < 1000000}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="h-2 w-full cursor-pointer rounded-lg bg-navy-accent accent-emerald-accent appearance-none outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />

              <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5">
                <span>Rp1.000.000</span>
                <span>{formatCurrency(Math.max(1000000, lendingLimit))}</span>
              </div>
            </div>

            {/* Tenor Tabs */}
            <div>
              <span className="block text-xs font-semibold text-slate-400 mb-2">Jangka Waktu Pembiayaan</span>
              <div className="grid grid-cols-3 gap-2">
                {[3, 6, 12].map((m) => (
                  <button
                    key={m}
                    onClick={() => setTenor(m)}
                    className={`rounded-xl border py-2 text-xs font-bold transition-all cursor-pointer ${
                      tenor === m
                        ? 'border-emerald-accent bg-emerald-accent/10 text-emerald-accent shadow-[0_0_12px_rgba(16,185,129,0.08)]'
                        : 'border-navy-accent bg-navy-dark text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m} Bulan
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-8 flex flex-col gap-4 border-t border-navy-accent/40 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Info size={14} className="text-emerald-accent" />
            <span className="text-[11px] text-slate-400">Bunga 0.5% flat per bulan, disetujui instan tanpa jaminan tambahan.</span>
          </div>
          
          <button
            onClick={handleApplyClick}
            disabled={lendingLimit < 1000000}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-accent hover:bg-emerald-hover disabled:bg-emerald-accent/15 text-navy-dark px-6 py-3 text-xs font-black transition-all shadow-[0_4px_16px_rgba(16,185,129,0.15)] hover:shadow-[0_4px_24px_rgba(16,185,129,0.3)] cursor-pointer disabled:cursor-not-allowed disabled:text-slate-500"
          >
            <span>Ajukan Modal Cair Instan</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Summary Repayment Details Card (Takes 1 col) */}
      <div className="rounded-2xl border border-navy-accent/40 bg-navy-card p-6 shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-navy-accent/40 pb-3 mb-4">
            Rincian Pembiayaan
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Jumlah Diajukan</span>
              <span className="font-bold text-white">{formatCurrency(loanAmount)}</span>
            </div>
            
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                Tenor Pinjaman <Calendar size={12} className="text-slate-500" />
              </span>
              <span className="font-bold text-white">{tenor} Bulan</span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                Suku Bunga <Percent size={12} className="text-slate-500" />
              </span>
              <span className="font-bold text-emerald-accent">0.5% Flat / bln</span>
            </div>

            <div className="border-t border-navy-accent/30 my-2 pt-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>Pokok Bulanan</span>
                <span>{formatCurrency(monthlyPrincipal)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Estimasi Bunga Bulanan</span>
                <span>{formatCurrency(monthlyInterest)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic repayment payoff section */}
        <div className="mt-6 space-y-4">
          <div className="rounded-xl bg-navy-dark p-4 border border-navy-accent/30 text-center">
            <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Angsuran Per Bulan
            </span>
            <span className="text-xl font-black text-emerald-accent tracking-tight">
              {formatCurrency(totalMonthlyInstallment)}
            </span>
            <span className="block text-[9px] text-slate-500 mt-0.5">Sudah termasuk PPN & Biaya Layanan</span>
          </div>

          {/* Bayar Angsuran Control */}
          {outstandingLoan > 0 ? (
            <div className="rounded-xl border border-navy-accent/50 bg-navy-dark/40 p-4 space-y-3 text-left">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-400 font-semibold">Sisa Pinjaman Aktif:</span>
                <span className="font-bold text-amber-500">{formatCurrency(outstandingLoan)}</span>
              </div>
              <button
                onClick={handleRepay}
                disabled={repaying}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-amber-500/25 text-navy-dark py-2.5 text-xs font-black transition-all cursor-pointer disabled:cursor-not-allowed shadow-[0_2px_10px_rgba(245,158,11,0.1)]"
              >
                {repaying ? (
                  <>
                    <Loader2 size={13} className="animate-spin text-navy-dark" />
                    <span>Memproses Angsuran...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw size={13} />
                    <span>Bayar Angsuran ({formatCurrency(repaymentAmount)})</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-4.5 text-center">
              <span className="text-[10px] font-bold text-emerald-accent uppercase tracking-wider block">Bebas Hutang</span>
              <p className="text-[9px] text-slate-400 mt-1">Tidak ada tagihan aktif. Limit pendanaan Anda optimal.</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation & Disbursement Modal System */}
      {flowState !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl border border-navy-accent/50 bg-navy-card p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            
            {/* 1. STATE: CONFIRM */}
            {flowState === 'confirm' && (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-accent/15 text-emerald-accent border border-emerald-accent/25">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Konfirmasi Pengajuan Modal</h3>
                    <p className="text-xs text-slate-400">Verifikasi rincian pinjaman sebelum pencairan.</p>
                  </div>
                </div>

                <div className="rounded-xl bg-navy-dark p-4 border border-navy-accent/30 space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Merchant Penerima</span>
                    <span className="font-bold text-white">Toko Kelontong Berkah Karawang</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Total Modal</span>
                    <span className="font-bold text-white">{formatCurrency(loanAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Jangka Waktu (Tenor)</span>
                    <span className="font-bold text-white">{tenor} Bulan</span>
                  </div>
                  <div className="flex justify-between border-t border-navy-accent/30 pt-2.5">
                    <span className="text-slate-400 font-semibold">Angsuran per Bulan</span>
                    <span className="font-extrabold text-emerald-accent">{formatCurrency(totalMonthlyInstallment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tujuan Pencairan</span>
                    <span className="font-semibold text-slate-200">Saldo Utama AstraPay</span>
                  </div>
                </div>

                <div className="flex gap-3 justify-end text-xs font-bold pt-2">
                  <button
                    onClick={closePortalModal}
                    className="rounded-xl border border-navy-accent bg-navy-dark hover:bg-navy-hover text-slate-400 hover:text-white px-4 py-2.5 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={confirmApplication}
                    className="rounded-xl bg-emerald-accent hover:bg-emerald-hover text-navy-dark px-5 py-2.5 transition-colors cursor-pointer"
                  >
                    Setujui & Cairkan
                  </button>
                </div>
              </div>
            )}

            {/* 2. STATE: PROCESSING */}
            {flowState === 'processing' && (
              <div className="flex flex-col items-center justify-center text-center py-8 space-y-6">
                <Loader2 size={40} className="animate-spin text-emerald-accent" />
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white">Memproses Pengajuan Modal</h3>
                  <p className="text-xs text-slate-400">Mohon tunggu, sistem sedang memverifikasi.</p>
                </div>

                {/* Progress Checklist Steps */}
                <div className="w-full max-w-xs space-y-3 text-left bg-navy-dark/50 border border-navy-accent/25 rounded-xl p-4 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${loadingStep >= 1 ? 'bg-emerald-accent' : 'bg-slate-600 animate-ping'}`} />
                    <span className={loadingStep >= 1 ? 'text-emerald-accent font-semibold' : 'text-slate-400'}>
                      Menganalisis skor kredit merchant...
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${loadingStep >= 2 ? 'bg-emerald-accent' : 'bg-slate-600'}`} />
                    <span className={loadingStep >= 2 ? 'text-emerald-accent font-semibold' : loadingStep === 1 ? 'text-slate-300 animate-pulse' : 'text-slate-500'}>
                      Mengamankan kontrak pinjaman via Astra Financial...
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${loadingStep >= 3 ? 'bg-emerald-accent' : 'bg-slate-600'}`} />
                    <span className={loadingStep >= 3 ? 'text-emerald-accent font-semibold' : loadingStep === 2 ? 'text-slate-300 animate-pulse' : 'text-slate-500'}>
                      Mentransfer dana langsung ke Saldo AstraPay...
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. STATE: SUCCESS */}
            {flowState === 'success' && (
              <div className="flex flex-col items-center justify-center text-center py-6 space-y-6">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-emerald-accent/20 blur-xl animate-pulse"></div>
                  <CheckCircle2 size={54} className="text-emerald-accent relative z-10 animate-bounce" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-black text-white tracking-tight">Persetujuan Berhasil!</h3>
                  <p className="text-xs text-slate-300 px-2 leading-relaxed">
                    Dana <strong className="text-emerald-accent font-bold">{formatCurrency(loanAmount)}</strong> telah ditransfer langsung ke Saldo Utama AstraPay Merchant Anda.
                  </p>
                </div>

                <div className="w-full rounded-xl bg-navy-dark p-4 border border-navy-accent/30 text-xs space-y-1.5 text-slate-400">
                  <div className="flex justify-between">
                    <span>No. Transaksi:</span>
                    <span className="font-mono text-slate-200">APL-920492834</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status Kontrak:</span>
                    <span className="text-emerald-accent font-bold">Aktif & Disetujui</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Waktu Pencairan:</span>
                    <span className="text-slate-200">Hari ini, instan</span>
                  </div>
                </div>

                <button
                  onClick={closePortalModal}
                  className="w-full rounded-xl bg-emerald-accent hover:bg-emerald-hover text-navy-dark py-3 text-xs font-black transition-all shadow-[0_0_16px_rgba(16,185,129,0.2)] cursor-pointer"
                >
                  Selesai
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
