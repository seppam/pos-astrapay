'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Menu, Sparkles, AlertCircle } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import KPIMetrics from '@/components/KPIMetrics';
import InventoryForecast, { InventoryItem } from '@/components/InventoryForecast';
import MicroLending from '@/components/MicroLending';
import RiwayatQRIS, { QRISTransaction } from '@/components/RiwayatQRIS';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import { getWalletBalance, disburse, applyLoan, repayLoan } from '@/lib/astrapay';

// Default / Fallback Business Data Constants
const DEFAULT_SALDO = 2450000;
const DEFAULT_REVENUE = 1450000;
const DEFAULT_VOLUME = 45;
const DEFAULT_LIMIT = 15000000;

const DEFAULT_INVENTORY: InventoryItem[] = [
  {
    id: 'bimoli',
    name: 'Minyak Goreng Bimoli 2L',
    stock: 3,
    status: 'Kritis',
    aiAction: 'Permintaan naik menjelang akhir pekan. Rekomendasi kulakan 20 unit sebelum 5 Juni.',
    restockQuantity: 20,
    restockCost: 350000,
  },
  {
    id: 'pandan',
    name: 'Beras Pandan Wangi 5kg',
    stock: 5,
    status: 'Rendah',
    aiAction: 'Kecepatan penjualan meningkat 15%. Rekomendasi restock 10 unit.',
    restockQuantity: 10,
    restockCost: 150000,
  },
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-bimoli',
    text: 'Stok Minyak Goreng Bimoli 2L kritis (3 Pcs). Segera restock!',
    time: '10 menit yang lalu',
    type: 'warning' as const,
  },
  {
    id: 'notif-pandan',
    text: 'Stok Beras Pandan Wangi 5kg rendah (5 Pcs). Segera restock!',
    time: '2 jam yang lalu',
    type: 'warning' as const,
  },
];

const DEFAULT_TRANSACTIONS: QRISTransaction[] = [
  { id: 'AP-QRIS-1284', customerName: 'Rian Hidayat', amount: 45000, time: '12:20', status: 'Sukses', method: 'AstraPay Wallet', type: 'QRIS' },
  { id: 'AP-QRIS-1283', customerName: 'Siti Rahma', amount: 120000, time: '11:45', status: 'Sukses', method: 'OVO', type: 'QRIS' },
  { id: 'AP-QRIS-1282', customerName: 'Budi Santoso', amount: 35000, time: '10:30', status: 'Sukses', method: 'AstraPay Wallet', type: 'QRIS' },
  { id: 'AP-QRIS-1281', customerName: 'Dewi Lestari', amount: 250000, time: '09:15', status: 'Sukses', method: 'GoPay', type: 'QRIS' },
  { id: 'AP-QRIS-1280', customerName: 'Ahmad Yusuf', amount: 85000, time: 'Kemarin', status: 'Sukses', method: 'AstraPay Wallet', type: 'QRIS' },
  { id: 'AP-QRIS-1279', customerName: 'Mega Utami', amount: 150000, time: 'Kemarin', status: 'Gagal', method: 'ShopeePay', type: 'QRIS' },
  { id: 'AP-QRIS-1278', customerName: 'Eko Prasetyo', amount: 50000, time: 'Kemarin', status: 'Sukses', method: 'Dana', type: 'QRIS' },
];

// Helper to safely load data from localStorage with full try-catch crash protections (Solves P0-05)
const getLocalItem = (key: string, defaultValue: any) => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return defaultValue;
    return typeof defaultValue === 'number' ? Number(saved) : JSON.parse(saved);
  } catch (e) {
    console.error(`Error loading key ${key} from localStorage:`, e);
    return defaultValue;
  }
};

export default function Home() {
  const [currentTab, setCurrentTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Safe Lazy Initializers with Try-Catch Blocks (Solves P0-02 & P0-05)
  const [saldoAstraPay, setSaldoAstraPay] = useState<number>(() => getLocalItem('mitra_saldoAstraPay', DEFAULT_SALDO));
  const [todayRevenue, setTodayRevenue] = useState<number>(() => getLocalItem('mitra_todayRevenue', DEFAULT_REVENUE));
  const [transactionVolume, setTransactionVolume] = useState<number>(() => getLocalItem('mitra_transactionVolume', DEFAULT_VOLUME));
  const [lendingLimit, setLendingLimit] = useState<number>(() => getLocalItem('mitra_lendingLimit', DEFAULT_LIMIT));
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(() => getLocalItem('mitra_inventoryItems', DEFAULT_INVENTORY));
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; time: string; type: 'info' | 'warning' | 'success' }>>(() => getLocalItem('mitra_notifications', DEFAULT_NOTIFICATIONS));
  const [transactions, setTransactions] = useState<QRISTransaction[]>(() => getLocalItem('mitra_transactions', DEFAULT_TRANSACTIONS));

  // Loading state helper for restock tables
  const [restockingId, setRestockingId] = useState<string | null>(null);

  // Maintain a state Ref containing the absolute latest state values to avoid stale closures in timeouts (Solves P0-01)
  const stateRef = useRef({ saldoAstraPay, inventoryItems });
  useEffect(() => {
    stateRef.current = { saldoAstraPay, inventoryItems };
  }, [saldoAstraPay, inventoryItems]);

  // Client-side mount lifecycle manager to completely eliminate visual hydration flash (Solves P0-02)
  useEffect(() => {
    async function fetchBalance() {
      try {
        const response = await getWalletBalance();
        // Only update balance from real API responses — ignore the simulation fallback
        // which returns a dummy 5M value that would overwrite persisted localStorage state
        if (response && response.status === 'success' && !response.isFallback) {
          setSaldoAstraPay(response.balance);
        }
      } catch (err) {
        console.error('Gagal memuat saldo dari API:', err);
      }
    }
    setMounted(true);
    fetchBalance();
  }, []);

  // Write changes back to localStorage reactively
  useEffect(() => {
    if (typeof window !== 'undefined' && mounted) {
      try {
        localStorage.setItem('mitra_saldoAstraPay', saldoAstraPay.toString());
        localStorage.setItem('mitra_todayRevenue', todayRevenue.toString());
        localStorage.setItem('mitra_transactionVolume', transactionVolume.toString());
        localStorage.setItem('mitra_lendingLimit', lendingLimit.toString());
        localStorage.setItem('mitra_inventoryItems', JSON.stringify(inventoryItems));
        localStorage.setItem('mitra_notifications', JSON.stringify(notifications));
        localStorage.setItem('mitra_transactions', JSON.stringify(transactions));
      } catch (e) {
        console.error('Error writing to localStorage:', e);
      }
    }
  }, [saldoAstraPay, todayRevenue, transactionVolume, lendingLimit, inventoryItems, notifications, transactions, mounted]);

  // Clears active AI alert notifications
  const handleClearNotifications = () => {
    setNotifications([]);
  };

  // Re-tuned credit score algorithm (Solves P0-03)
  const calculateCreditScore = (volume: number, items: InventoryItem[]) => {
    let score = 50; // Neutral starting base score lowered from 75 to 50
    // transaction volume multiplier re-tuned to 0.7, max volume bonus capped at 35 (requires 50 txs for max bonus)
    score += Math.min(35, volume * 0.7);
    
    // softened inventory penalties (Kritis = -12, Rendah = -5)
    items.forEach((item) => {
      if (item.status === 'Kritis') {
        score -= 12;
      } else if (item.status === 'Rendah') {
        score -= 5;
      }
    });

    return Math.min(100, Math.max(10, Math.round(score)));
  };

  // Compute live rebalanced credit score
  const creditScore = calculateCreditScore(transactionVolume, inventoryItems);

  // Handles simulated quick restock flow resolving nested functional state updaters (Solves P0-01)
  const handleRestock = async (id: string) => {
    const { saldoAstraPay: currentSaldo, inventoryItems: currentItems } = stateRef.current;
    const item = currentItems.find((i) => i.id === id);
    if (!item) return;

    // Check if wallet balance is sufficient
    if (currentSaldo < item.restockCost) {
      alert(`Saldo AstraPay tidak mencukupi untuk melakukan kulakan. Saldo Anda: ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(currentSaldo)}. Silakan lakukan pengajuan pinjaman modal terlebih dahulu!`);
      return;
    }

    setRestockingId(id);

    try {
      const response = await disburse(item.restockCost, id);
      if (response && response.status === 'success') {
        // Extract latest state snapshots from Ref to prevent race conditions or stale variables
        const { saldoAstraPay: latestSaldo, inventoryItems: latestItems } = stateRef.current;
        const latestItem = latestItems.find((i) => i.id === id);
        if (!latestItem) {
          setRestockingId(null);
          return;
        }

        if (latestSaldo < latestItem.restockCost) {
          alert(`Saldo AstraPay tidak mencukupi untuk melakukan kulakan.`);
          setRestockingId(null);
          return;
        }

        const cost = latestItem.restockCost;
        const name = latestItem.name;
        const qty = latestItem.restockQuantity;

        // Sequentially apply updates at the top level OUTSIDE each other (Adheres to React 18 standards / Solves P0-01)
        setSaldoAstraPay(latestSaldo - cost);
        
        setInventoryItems(
          latestItems.map((i) =>
            i.id === id
              ? {
                  ...i,
                  stock: i.stock + qty,
                  status: 'Aman' as const,
                  aiAction: `Sukses kulakan ${qty} unit. Stok terpenuhi.`,
                }
              : i
          )
        );

        // Remove the specific alert notification
        setNotifications((prev) => prev.filter((n) => !n.id.includes(id)));

        // Add success notification
        const newNotifId = `notif-success-${Date.now()}`;
        const formattedCost = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(cost);
        setNotifications((prev) => [
          {
            id: newNotifId,
            text: `Kulakan ${name} (${qty} Pcs) berhasil. Saldo didebet ${formattedCost}.`,
            time: 'Baru saja',
            type: 'info' as const,
          },
          ...prev,
        ]);

        // Push transaction record
        const newTx: QRISTransaction = {
          id: response.transactionId || `AP-RESTOCK-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName: `KULAKAN: ${name}`,
          amount: cost,
          time: 'Baru saja',
          status: 'Sukses',
          method: 'Saldo AstraPay',
          type: 'KULAKAN',
        };
        setTransactions((prev) => [newTx, ...prev]);
      } else {
        alert('Kulakan gagal: Respon API tidak berhasil.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan koneksi saat melakukan kulakan.');
    } finally {
      setRestockingId(null);
    }
  };

  // Handles state updates when a Micro-Lending contract is confirmed and disbursed
  const handleApproveLoan = async (amount: number) => {
    try {
      const response = await applyLoan(amount, 12);
      if (response && response.status === 'success') {
        // Sequentially apply updates at the top level OUTSIDE each other (Solves P0-01)
        setSaldoAstraPay((prev) => prev + amount);
        setLendingLimit((prev) => Math.max(0, prev - amount));

        // Push alert notification
        const newNotifId = `notif-loan-${Date.now()}`;
        const formattedAmount = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
        setNotifications((prev) => [
          {
            id: newNotifId,
            text: `Dana pinjaman modal cair ${formattedAmount} ke Saldo AstraPay.`,
            time: 'Baru saja',
            type: 'success' as const,
          },
          ...prev,
        ]);

        // Push transaction log
        const newTx: QRISTransaction = {
          id: response.loanId || `AP-LOAN-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName: 'Pencairan Modal Astra Financial',
          amount: amount,
          time: 'Baru saja',
          status: 'Sukses',
          method: 'Astra Financial',
          type: 'PINJAMAN',
        };
        setTransactions((prev) => [newTx, ...prev]);
      } else {
        alert('Pengajuan pinjaman modal ditolak oleh API.');
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menghubungkan ke layanan pinjaman modal Astra Financial.');
    }
  };

  // Handles loan repayments sequentially outside functional state updates (Solves P0-01)
  const handleRepayLoan = async (amount: number) => {
    const { saldoAstraPay: currentSaldo } = stateRef.current;

    if (currentSaldo < amount) {
      alert(`Saldo AstraPay Anda tidak cukup untuk membayar angsuran sebesar ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)}.`);
      return;
    }

    try {
      const txId = `REP-TXN-${Date.now()}`;
      const response = await repayLoan(txId, amount);
      if (response && response.status === 'success') {
        const { saldoAstraPay: latestSaldo } = stateRef.current;
        if (latestSaldo < amount) {
          alert('Saldo AstraPay tidak mencukupi.');
          return;
        }

        // Apply updates sequentially at the top level OUTSIDE each other (Solves P0-01)
        setSaldoAstraPay(latestSaldo - amount);
        setLendingLimit((prevLimit) => Math.min(15000000, prevLimit + amount));

        const newNotifId = `notif-repay-${Date.now()}`;
        const formattedAmount = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
        setNotifications((prev) => [
          {
            id: newNotifId,
            text: `Pembayaran angsuran sebesar ${formattedAmount} berhasil diselesaikan.`,
            time: 'Baru saja',
            type: 'success' as const,
          },
          ...prev,
        ]);

        const newTx: QRISTransaction = {
          id: response.receiptId || `AP-REPAY-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName: 'Pembayaran Angsuran Modal',
          amount: amount,
          time: 'Baru saja',
          status: 'Sukses',
          method: 'Saldo AstraPay',
          type: 'REPAYMENT',
        };
        setTransactions((prev) => [newTx, ...prev]);
      } else {
        alert('Gagal menyelesaikan pembayaran angsuran via API.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan saat memproses pembayaran angsuran.');
    }
  };

  // Fully integrated Mock QRIS Transaction (Solves P0-04)
  const handleTriggerMockTransaction = async () => {
    // Mimic webhook receiving an incoming payment
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const customers = [
      'Rudi Wijaya', 'Sari Indah', 'Anto Wibowo', 'Putri Lestari', 
      'Hendra Gunawan', 'Taufik Rahman', 'Mega Lestari', 'Joko Susilo'
    ];
    const methods = ['AstraPay Wallet', 'GoPay', 'OVO', 'Dana', 'ShopeePay'];
    
    const randomCustomer = customers[Math.floor(Math.random() * customers.length)];
    const randomMethod = methods[Math.floor(Math.random() * methods.length)];
    const randomAmount = Math.floor(15 + Math.random() * 160) * 1000;
    
    // Update states sequentially at the top level OUTSIDE each other (Solves P0-01)
    setSaldoAstraPay((prev) => prev + randomAmount);
    setTodayRevenue((prev) => prev + randomAmount);
    setTransactionVolume((prev) => prev + 1);
    
    const newTxId = `AP-QRIS-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTx: QRISTransaction = {
      id: newTxId,
      customerName: randomCustomer,
      amount: randomAmount,
      time: 'Baru saja',
      status: 'Sukses',
      method: randomMethod,
      type: 'QRIS',
    };
    setTransactions((prev) => [newTx, ...prev]);
    
    // Push alert notification
    const formattedAmount = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(randomAmount);
    const newNotifId = `notif-mock-${Date.now()}`;
    setNotifications((prev) => [
      {
        id: newNotifId,
        text: `Transaksi QRIS Masuk: ${formattedAmount} dari ${randomCustomer} via ${randomMethod}.`,
        time: 'Baru saja',
        type: 'success' as const,
      },
      ...prev,
    ]);
  };

  // Hydration visual flash and mismatch loading guard (Solves P0-02)
  if (!mounted) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-navy-dark text-white font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-accent border-t-transparent"></div>
          <span className="text-xs font-semibold text-slate-400">Loading AstraPay Mitra Pintar...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-navy-dark text-white">
      {/* Demo Mode Banner */}
      <div className="w-full bg-amber-600/90 border-b border-amber-500/40 px-4 py-2 flex items-center justify-center gap-2 text-center">
        <span className="text-[10px] sm:text-xs font-bold text-amber-100 tracking-wide uppercase">
          ⚠️ MODE SIMULASI — Data dan transaksi tidak nyata. Hubungi AstraPay untuk API sandbox produksi.
        </span>
      </div>
      <div className="flex min-w-0 flex-1">

      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Navbar Header */}
        <div className="flex items-center justify-between border-b border-navy-accent/50 bg-navy-card px-6 py-4.5 lg:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-accent hover:text-white focus:outline-none"
              aria-label="Buka Menu"
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-1.5 ml-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-tr from-emerald-accent to-blue-500">
                <Sparkles size={12} className="text-white" />
              </div>
              <span className="text-sm font-extrabold text-white">AstraPay</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-slate-400 uppercase">Saldo AstraPay</span>
            <span className="text-xs font-bold text-emerald-accent">
              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(saldoAstraPay)}
            </span>
          </div>
        </div>

        {/* Desktop Header */}
        <Header
          balance={saldoAstraPay}
          notifications={notifications}
          onClearNotifications={handleClearNotifications}
        />

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto px-6 py-8">
          
          {/* Tab 1: Ikhtisar Bisnis (Full Dashboard view containing all metrics, charts, forecast, lending portal) */}
          {currentTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              
              {/* Dynamic Alerts Banner */}
              {notifications.some(n => n.type === 'warning') && (
                <div className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-red-950/45 to-amber-950/20 border border-red-900/35 p-5 sm:flex-row sm:items-center sm:justify-between shadow-lg">
                  <div className="flex gap-3">
                    <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
                    <div className="flex flex-col gap-0.5">
                      <h4 className="text-xs font-bold text-slate-100">Kritis/Rendah Stok Terdeteksi</h4>
                      <p className="text-[11px] text-slate-400">
                        AI mendeteksi {inventoryItems.filter(i => i.status !== 'Aman').length} produk membutuhkan restock segera untuk menghindari kehabisan stok akhir pekan.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setCurrentTab('inventory')}
                    className="self-start rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-300 px-4.5 py-1.5 text-xs font-bold transition-all sm:self-center cursor-pointer"
                  >
                    Tinjau Restock AI
                  </button>
                </div>
              )}

              {/* Action & Simulation Bar */}
              <div className="flex flex-wrap gap-4 items-center justify-between border-b border-navy-accent/30 pb-4">
                <div>
                  <h2 className="text-base font-extrabold text-white tracking-wide">Ringkasan Operasional</h2>
                  <p className="text-xs text-slate-400">Analisis bisnis, inventori AI, dan mutasi saldo terintegrasi.</p>
                </div>
                <button
                  onClick={handleTriggerMockTransaction}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-accent to-emerald-hover text-navy-dark px-4.5 py-2.5 text-xs font-black shadow-[0_4px_16px_rgba(16,185,129,0.15)] hover:shadow-[0_4px_24px_rgba(16,185,129,0.3)] transition-all cursor-pointer"
                >
                  <Sparkles size={14} className="animate-pulse" />
                  <span>Simulasi Transaksi QRIS</span>
                </button>
              </div>

              {/* KPI Cards Row */}
              <KPIMetrics
                todayRevenue={todayRevenue}
                transactionVolume={transactionVolume}
                lendingLimit={lendingLimit}
              />

              {/* Analytics Performance Charts */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Analisis Performa AI</h3>
                </div>
                <AnalyticsCharts
                  todayRevenue={todayRevenue}
                  inventoryItems={inventoryItems}
                />
              </div>

              {/* AI Inventory Forecast Table */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Inventory & Supply Chain</h3>
                </div>
                <InventoryForecast
                  items={inventoryItems}
                  onRestock={handleRestock}
                  restockingId={restockingId}
                />
              </div>

              {/* Micro-Lending Portal */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Pendanaan Modal Usaha</h3>
                </div>
                <MicroLending
                  lendingLimit={lendingLimit}
                  onApproveLoan={handleApproveLoan}
                  creditScore={creditScore}
                  onRepayLoan={handleRepayLoan}
                />
              </div>

            </div>
          )}

          {/* Tab 2: AI Inventory Forecast Detailed Tab */}
          {currentTab === 'inventory' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col gap-1 border-b border-navy-accent/40 pb-5 mb-2">
                <h2 className="text-xl font-extrabold text-white tracking-tight">AI Supply Chain Forecast</h2>
                <p className="text-xs text-slate-400">Prakiraan stok dan analisis otomatis berdasarkan perputaran penjualan QRIS Merchant Anda.</p>
              </div>

              <InventoryForecast
                items={inventoryItems}
                onRestock={handleRestock}
                restockingId={restockingId}
              />
            </div>
          )}

          {/* Tab 3: Astra Pinjaman Modal Detailed Tab */}
          {currentTab === 'lending' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col gap-1 border-b border-navy-accent/40 pb-5 mb-2">
                <h2 className="text-xl font-extrabold text-white tracking-tight">Pendanaan & Pinjaman Modal Usaha</h2>
                <p className="text-xs text-slate-400">Dapatkan akses pendanaan kilat berbunga rendah langsung dari Astra Financial.</p>
              </div>

              <MicroLending
                lendingLimit={lendingLimit}
                onApproveLoan={handleApproveLoan}
                creditScore={creditScore}
                onRepayLoan={handleRepayLoan}
              />
            </div>
          )}

          {/* Tab 4: Riwayat QRIS Detailed Tab */}
          {currentTab === 'qris' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col gap-1 border-b border-navy-accent/40 pb-5 mb-2">
                <h2 className="text-xl font-extrabold text-white tracking-tight">Data Riwayat Transaksi</h2>
                <p className="text-xs text-slate-400">Pantau seluruh mutasi keuangan masuk dari penjualan QRIS maupun peminjaman/kulakan.</p>
              </div>

              <RiwayatQRIS transactions={transactions} />
            </div>
          )}

        </main>
      </div>
      </div>
    </div>
  );
}
