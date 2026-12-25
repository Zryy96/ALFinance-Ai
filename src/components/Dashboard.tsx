import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Briefcase,
  MonitorPlay,
  Coffee,
  MoreHorizontal,
  Calendar,
  Plus,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Target,
  Tag,
  X,
  BarChart3,
  Receipt,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToTransactions, subscribeToCategories, addTransaction, addActivityLog } from '../lib/db';
import { Transaction, Category } from '../types';
import { format, parseISO, startOfMonth, startOfWeek, endOfWeek, getWeekOfMonth, getDay, isAfter, isBefore } from 'date-fns';
import { id } from 'date-fns/locale';
import { IconMap } from '../lib/icons';

const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

interface DashboardProps {
  setActiveTab?: (tab: string) => void;
}

let isDashboardAddTxTooltipManuallyDismissed = false;

export default function Dashboard({ setActiveTab }: DashboardProps) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [showWelcome, setShowWelcome] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showAddTxTooltip, setShowAddTxTooltip] = useState(false);

  const welcomeKey = user ? `alfinance_welcome_dismissed_${user.uid}` : 'alfinance_welcome_dismissed';
  const tourKey = user ? `alfinance_tour_dashboard_completed_${user.uid}` : 'alfinance_tour_dashboard_completed';

  // Initialize welcome and tour starting conditions once data has loaded and is empty
  useEffect(() => {
    if (!user) return;

    const isWelcomeCompleted = localStorage.getItem(welcomeKey) === 'true';
    if (!isWelcomeCompleted) {
      setShowWelcome(true);
    } else {
      const isCompleted = localStorage.getItem(tourKey) === 'true';
      if (!isCompleted && transactions.length === 0) {
        const timer = setTimeout(() => {
          setShowTour(true);
        }, 1000);
        return () => clearTimeout(timer);
      } else if (transactions.length > 0) {
        setShowTour(false);
      }

      // Manage Add Transaction Tooltip on Dashboard
      if (!isDashboardAddTxTooltipManuallyDismissed && transactions.length === 0) {
        const timer = setTimeout(() => {
          setShowAddTxTooltip(true);
        }, 1200);
        return () => clearTimeout(timer);
      } else if (transactions.length > 0) {
        setShowAddTxTooltip(false);
      }
    }
  }, [user, welcomeKey, tourKey, showWelcome, transactions.length]);

  const handleCompleteTour = () => {
    if (!user) return;
    localStorage.setItem(tourKey, 'true');
    setShowTour(false);
  };

  const handleDismissWelcome = () => {
    if (!user) return;
    localStorage.setItem(welcomeKey, 'true');
    setShowWelcome(false);
    
    // Immediately start the tour if eligible
    const isCompleted = localStorage.getItem(tourKey) === 'true';
    if (!isCompleted && transactions.length === 0) {
      setShowTour(true);
    }

    // Also pop the Add Transaction Tooltip
    if (!isDashboardAddTxTooltipManuallyDismissed && transactions.length === 0) {
      setShowAddTxTooltip(true);
    }
  };

  const [formData, setFormData] = useState<{
    description: string;
    type: 'income' | 'expense';
    amount: string;
    categoryId: string;
    date: string;
  }>({
    description: '',
    type: 'expense',
    amount: '',
    categoryId: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const openAddModal = () => {
    setFormData({
      description: '',
      type: 'expense',
      amount: '',
      categoryId: categories.find(c => c.type === 'expense')?.id || '',
      date: format(new Date(), 'yyyy-MM-dd')
    });
    setIsModalOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const cat = categories.find(c => c.id === formData.categoryId);
    if (!cat) {
      alert("Kategori tidak valid");
      return;
    }
    
    const amountNum = parseFloat(formData.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert("Nominal tidak valid");
      return;
    }

    const payload = {
      description: formData.description.trim(),
      type: formData.type,
      amount: amountNum,
      categoryId: cat.id,
      categoryName: cat.name,
      date: formData.date
    };

    await addTransaction(user.uid, payload);
    await addActivityLog(user.uid, {
      actionType: 'TAMBAH',
      logText: `Menambahkan transaksi ${payload.type === 'income' ? 'pemasukan' : 'pengeluaran'} '${payload.description}' senilai Rp ${payload.amount.toLocaleString('id-ID')}`
    });
    setIsModalOpen(false);
  };
  
  useEffect(() => {
    if (!user) return;
    
    const unsubTxs = subscribeToTransactions(user.uid, setTransactions);
    const unsubCats = subscribeToCategories(user.uid, setCategories);
    
    return () => {
      unsubTxs();
      unsubCats();
    };
  }, [user]);

  const { totalBalance, currentIncome, currentExpense, lastMonthBalance, currentTxs, weeklyIncome, weeklyExpense, activityData, rawWeeklyIncome, rawWeeklyExpense, rawActivityData } = useMemo(() => {
    const now = new Date();
    const startOfCurrentMonth = startOfMonth(now);
    
    let bal = 0;
    let endOfPrevBal = 0;
    let inc = 0;
    let exp = 0;
    
    const curTxs: Transaction[] = [];
    
    // For weekly trends (Week 1 to Week 5 max)
    const wInc = [0, 0, 0, 0, 0];
    const wExp = [0, 0, 0, 0, 0];
    
    // For activity (Senin-Minggu) count
    const actData = [0, 0, 0, 0, 0, 0, 0]; // Sun=0->changed to Mon=0 internally
    
    transactions.forEach(tx => {
      const txDate = parseISO(tx.date);
      
      if (tx.type === 'income') bal += tx.amount;
      else bal -= tx.amount;
      
      if (isBefore(txDate, startOfCurrentMonth)) {
        if (tx.type === 'income') endOfPrevBal += tx.amount;
        else endOfPrevBal -= tx.amount;
      } else {
        curTxs.push(tx);
        if (tx.type === 'income') {
          inc += tx.amount;
          const w = Math.min(getWeekOfMonth(txDate, { weekStartsOn: 1 }) - 1, 4);
          wInc[w] += tx.amount;
        } else {
          exp += tx.amount;
          const w = Math.min(getWeekOfMonth(txDate, { weekStartsOn: 1 }) - 1, 4);
          wExp[w] += tx.amount;
        }
        
        let day = getDay(txDate); // 0=Sun, 1=Mon, ..., 6=Sat
        // Convert so Monday is 0
        day = day === 0 ? 6 : day - 1;
        actData[day]++;
      }
    });

    // Normalize weekly data for charts
    const wIncMax = Math.max(...wInc, 1);
    const wExpMax = Math.max(...wExp, 1);
    const actMax = Math.max(...actData, 1);

    return { 
      totalBalance: bal, 
      currentIncome: inc, 
      currentExpense: exp, 
      lastMonthBalance: endOfPrevBal, 
      currentTxs: curTxs,
      weeklyIncome: wInc.map(v => (v / wIncMax) * 100),
      rawWeeklyIncome: wInc,
      weeklyExpense: wExp.map(v => (v / wExpMax) * 100),
      rawWeeklyExpense: wExp,
      activityData: actData.map(v => (v / actMax) * 100),
      rawActivityData: actData
    };
  }, [transactions]);
  
  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions]);

  const totalPages = Math.max(1, Math.ceil(sortedTransactions.length / itemsPerPage));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);
  
  const currentPagedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedTransactions.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedTransactions, currentPage]);

  const today = format(new Date(), 'dd MMMM yyyy', { locale: id });

  return (
    <div className="flex flex-col w-full h-full pb-12">
      {/* HEADER & GREETING */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center flex-wrap gap-2">
            <span>Halo, {user ? (user.displayName || user.email?.split('@')[0]) : 'Tamu'}</span>
            <span className="animate-wave text-3xl md:text-4xl">👋</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 flex items-center font-medium">
            <Calendar className="w-4 h-4 mr-2 !opacity-60 text-indigo-600" />
            Hari ini, {today}
          </p>
        </div>
        <div className="relative flex-shrink-0">
          <button
            onClick={() => {
              setShowAddTxTooltip(false);
              isDashboardAddTxTooltipManuallyDismissed = true;
              openAddModal();
            }}
            disabled={categories.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base rounded-xl sm:rounded-2xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 flex-shrink-0 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Tambah Transaksi</span>
          </button>

          {showAddTxTooltip && (
            <div className="absolute left-0 sm:left-auto sm:right-0 top-[115%] mt-2 w-[280px] sm:w-64 max-w-[calc(100vw-32px)] bg-slate-900 border border-slate-800 text-white p-4 rounded-2xl shadow-2xl z-[60] animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="absolute left-8 sm:left-auto sm:right-8 top-[-5px] w-2.5 h-2.5 bg-slate-900 border-t border-l border-slate-800 rotate-45" />
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Mulailah Mencatat</span>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAddTxTooltip(false);
                    isDashboardAddTxTooltipManuallyDismissed = true;
                  }}
                  className="text-[10px] text-slate-400 hover:text-slate-200 font-bold px-1.5 py-0.5 rounded cursor-pointer"
                >
                  Lewati
                </button>
              </div>
              <p className="text-[11px] text-slate-300 font-semibold leading-relaxed">
                Mulai catat keuangan Anda dengan mendaftarkan transaksi pertama Anda di sini!
              </p>
              <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    setShowAddTxTooltip(false);
                    isDashboardAddTxTooltipManuallyDismissed = true;
                    openAddModal();
                  }}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 font-extrabold rounded-lg text-[10px] text-white transition-all cursor-pointer active:scale-95"
                >
                  Uji Sekarang
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* SUMMARY CARDS (4 Kolom) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Saldo Card */}
        <div id="tour-saldo-card" className="relative bg-slate-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-col justify-between min-w-0 overflow-visible">
          <div className="flex justify-between items-start">
            <span className="text-slate-400 text-sm font-medium">Total Saldo (Sekarang)</span>
            <div className="bg-slate-800 p-2 rounded-xl">
              <Wallet className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl xl:text-3xl font-extrabold mt-4 truncate" title={formatRupiah(totalBalance)}>{formatRupiah(totalBalance)}</h2>
            <p className="text-xs text-slate-400 mt-2 flex items-center">
              Seluruh riwayat
            </p>
          </div>

          {/* ELEGANT TOOLTIP */}
          {showTour && (
            <div className="absolute top-[102%] left-0 right-0 mt-3 bg-white border border-indigo-250 rounded-3xl shadow-2xl p-5 text-slate-800 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="absolute top-[-6px] left-8 w-3 h-3 bg-white border-t border-l border-indigo-250 rotate-45" />
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-500 fill-indigo-150 animate-pulse" />
                  Tips Alfinance
                </span>
                <button 
                  onClick={handleCompleteTour} 
                  className="text-xs text-slate-400 hover:text-slate-600 font-bold hover:bg-slate-50 px-1.5 py-0.5 rounded transition-all cursor-pointer"
                >
                  Lewati
                </button>
              </div>
              <h4 className="font-extrabold text-slate-950 text-xs sm:text-sm mb-1 leading-tight">Ringkasan Keuangan Anda</h4>
              <p className="text-slate-600 text-[11px] sm:text-xs leading-relaxed font-semibold">
                Ini adalah area ringkasan saldo, pemasukan, dan pengeluaran murni Anda bulan ini.
              </p>
              <div className="flex justify-end gap-2 mt-4">
                <button 
                  onClick={handleCompleteTour} 
                  className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-md shadow-indigo-100 active:scale-95 cursor-pointer"
                >
                  Saya Paham & Tutup
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Pemasukan Card */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-white border-opacity-50 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md min-w-0 overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-sm font-medium">Pemasukan (Bulan Ini)</span>
            <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl xl:text-3xl font-extrabold text-slate-900 mt-4 truncate" title={formatRupiah(currentIncome)}>{formatRupiah(currentIncome)}</h2>
          </div>
        </div>

        {/* Pengeluaran Card */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-white border-opacity-50 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md min-w-0 overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-sm font-medium">Pengeluaran (Bulan Ini)</span>
            <div className="bg-rose-50 p-2 rounded-xl text-rose-600">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl xl:text-3xl font-extrabold text-slate-900 mt-4 truncate" title={formatRupiah(currentExpense)}>{formatRupiah(currentExpense)}</h2>
          </div>
        </div>

        {/* Sisa Bulan Lalu Card */}
        <div className="bg-gradient-to-br from-indigo-50 to-white backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-indigo-100 shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md min-w-0 overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-indigo-800 text-sm font-medium">Saldo Bulan Lalu</span>
            <div className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl xl:text-3xl font-extrabold text-indigo-950 mt-4 truncate" title={formatRupiah(lastMonthBalance)}>{formatRupiah(lastMonthBalance)}</h2>
            <p className="text-xs text-indigo-500 mt-2 flex items-center font-medium">
              Riwayat yang tercatat bulan sebelumnya
            </p>
          </div>
        </div>
      </div>

      {/* GRAFIK SECTION (4 Kolom / 4 Grafik) */}
      <h3 className="font-bold text-slate-800 text-lg mb-4 px-1">Ringkasan Analitik (Bulan Ini)</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Grafik 1: Aktivitas Keuangan */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col min-w-0 overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-slate-700 text-sm">Aktivitas Harian</h4>
            <Activity className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex-grow flex items-end justify-between gap-1 relative min-h-[120px]">
            {activityData.map((h, i) => {
              const dayLabels = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
              const count = rawActivityData[i] || 0;
              return (
                <div key={i} className="w-full bg-slate-100 rounded-t-sm h-full flex flex-col justify-end group relative cursor-pointer">
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 border border-slate-800 text-white text-xs font-bold rounded-xl shadow-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-150 z-30 whitespace-nowrap text-center">
                    <div className="text-[10px] text-slate-400 font-semibold">{dayLabels[i]}</div>
                    <div className="text-indigo-400 font-extrabold text-[13px]">{count} <span className="text-[10px] text-white font-medium">Transaksi</span></div>
                  </div>
                  <div className="w-full bg-indigo-400 rounded-t-sm group-hover:bg-indigo-500 transition-colors" style={{ height: `${Math.max(h, 5)}%` }}></div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 text-[10px] text-slate-400 font-medium tracking-wider flex justify-between">
            <span>SEN</span>
            <span>MGG</span>
          </div>
        </div>

        {/* Grafik 2: Tren Pemasukan */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col min-w-0 overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-slate-700 text-sm">Tren Pemasukan</h4>
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex-grow flex items-end justify-between gap-2 relative min-h-[120px] w-full">
            {weeklyIncome.slice(0,4).map((h, i) => {
              const weekLabels = ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4", "Minggu 5"];
              const amount = rawWeeklyIncome[i] || 0;
              return (
                <div key={i} className="w-full bg-slate-50 border border-slate-100 rounded-lg h-full flex flex-col justify-end group relative cursor-pointer">
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 border border-slate-800 text-white text-xs font-bold rounded-xl shadow-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-150 z-30 whitespace-nowrap text-center">
                    <div className="text-[10px] text-slate-400 font-semibold">{weekLabels[i]}</div>
                    <div className="text-emerald-400 font-extrabold text-[13px]">{formatRupiah(amount)}</div>
                  </div>
                  <div className="w-full bg-emerald-400 rounded-lg transition-all" style={{ height: `${Math.max(h, 5)}%` }}></div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 text-[10px] text-slate-400 font-medium tracking-wider flex justify-between uppercase">
            <span>Minggu 1</span>
            <span>Minggu 4</span>
          </div>
        </div>

        {/* Grafik 3: Tren Pengeluaran */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col min-w-0 overflow-hidden relative min-h-[220px]">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-slate-700 text-sm">Tren Pengeluaran</h4>
            <ArrowDownRight className="w-4 h-4 text-rose-500" />
          </div>
          {transactions.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center px-4 py-2 transition-all animate-in fade-in duration-300">
              <BarChart3 className="w-12 h-12 text-slate-300 animate-pulse mb-3 opacity-40" />
              <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-[200px]">
                Grafik tren keuangan Anda akan muncul di sini setelah Anda mencatat transaksi pertama.
              </p>
            </div>
          ) : (
            <>
              <div className="flex-grow flex items-end justify-between gap-2 relative min-h-[120px] w-full">
                 {weeklyExpense.slice(0,4).map((h, i) => {
                   const weekLabels = ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4", "Minggu 5"];
                   const amount = rawWeeklyExpense[i] || 0;
                   return (
                     <div key={i} className="w-full bg-slate-50 border border-slate-100 rounded-lg h-full flex flex-col justify-end group relative cursor-pointer">
                       {/* Tooltip */}
                       <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 border border-slate-800 text-white text-xs font-bold rounded-xl shadow-xl opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 transition-all duration-150 z-30 whitespace-nowrap text-center">
                         <div className="text-[10px] text-slate-400 font-semibold">{weekLabels[i]}</div>
                         <div className="text-rose-400 font-extrabold text-[13px]">{formatRupiah(amount)}</div>
                       </div>
                       <div className="w-full bg-rose-400 rounded-lg transition-all" style={{ height: `${Math.max(h, 5)}%` }}></div>
                     </div>
                   );
                 })}
              </div>
              <div className="mt-4 text-[10px] text-slate-400 font-medium tracking-wider flex justify-between uppercase">
                <span>Minggu 1</span>
                <span>Minggu 4</span>
              </div>
            </>
          )}
        </div>

        {/* Grafik 4: Target Tabungan */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col min-w-0 overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-semibold text-slate-700 text-sm">Volume Transaksi</h4>
            <Target className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex-grow flex flex-col justify-center relative min-h-[120px]">
            <div className="text-3xl font-bold text-slate-800 mb-1">{currentTxs.length}</div>
            <p className="text-xs text-slate-500 mb-4">Total pencatatan bulan ini</p>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full" style={{ width: `${Math.min((currentTxs.length / 50) * 100, 100)}%` }}></div>
            </div>
          </div>
        </div>

      </div>

      {/* RIWAYAT TERAKHIR (Memanjang di Bawah) */}
      <h3 className="font-bold text-slate-800 text-lg mb-4 px-1">Riwayat Terakhir</h3>
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-4 md:p-6 border border-slate-100 shadow-sm flex flex-col w-full">
        {currentPagedTransactions.length > 0 ? (
          <div className="space-y-3">
            {currentPagedTransactions.map((trx) => {
              const isIncome = trx.type === 'income';
              const cat = categories.find(c => c.id === trx.categoryId);
              const Icon = cat ? (IconMap[cat.icon] || Tag) : Tag;
              const colorClass = cat ? cat.color : 'bg-slate-50 text-slate-600';
              
              return (
                <div key={trx.id} className="flex items-center justify-between group cursor-pointer p-3 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                      <Icon className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-sm md:text-base font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">{trx.description}</h4>
                      <p className="text-xs md:text-sm text-slate-500 truncate">{trx.categoryName} &bull; {trx.date}</p>
                    </div>
                  </div>
                  <span className={`text-sm md:text-base font-extrabold whitespace-nowrap ml-3 md:ml-4 flex-shrink-0 ${isIncome ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {isIncome ? '+' : '-'}{formatRupiah(trx.amount)}
                  </span>
                </div>
              )
            })}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                <span className="text-xs md:text-sm text-slate-500 font-medium">
                  Menampilkan halaman <strong className="text-indigo-600">{currentPage}</strong> dari <strong className="text-slate-800">{totalPages}</strong>
                </span>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="flex-1 sm:flex-none px-4 py-2 text-xs md:text-sm font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700"
                  >
                    Sebelumnya
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="flex-1 sm:flex-none px-4 py-2 text-xs md:text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-12 px-4 transition-all animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-indigo-50/50 rounded-full flex items-center justify-center border border-indigo-100 flex-shrink-0 mb-4 shadow-sm text-indigo-500 animate-pulse">
              <Receipt className="w-8 h-8 text-indigo-500 opacity-80" />
            </div>
            <h4 className="text-slate-800 font-bold text-base mb-1">Belum ada riwayat transaksi</h4>
            <p className="text-slate-500 text-xs sm:text-sm max-w-sm mb-5">
              Mulai catat transaksi harian Anda di sini untuk mengaktifkan asisten analitik pintar Alfinance harian.
            </p>
            {setActiveTab && (
              <button
                onClick={() => setActiveTab('transaksi')}
                className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 cursor-pointer text-xs sm:text-sm font-extrabold bg-indigo-600 active:scale-95 text-white hover:bg-indigo-700 transition-all rounded-xl sm:rounded-2xl shadow-md shadow-indigo-100"
              >
                <Plus className="w-4 h-4" />
                <span>+ Catat Transaksi Pertama Anda</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* ADD TRANSACTION MODAL IN DASHBOARD */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">Tambah Transaksi Baru</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    const firstExp = categories.find(c => c.type === 'expense');
                    setFormData({...formData, type: 'expense', categoryId: firstExp ? firstExp.id : ''});
                  }}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-colors ${formData.type === 'expense' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >Pengeluaran</button>
                <button 
                  type="button"
                  onClick={() => {
                    const firstInc = categories.find(c => c.type === 'income');
                    setFormData({...formData, type: 'income', categoryId: firstInc ? firstInc.id : ''});
                  }}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-colors ${formData.type === 'income' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >Pemasukan</button>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tanggal</label>
                <input 
                  type="date" 
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nominal (Rp)</label>
                <input 
                  type="number" 
                  value={formData.amount}
                  onChange={e => setFormData({...formData, amount: e.target.value})}
                  required
                  min="0"
                  step="1"
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all font-mono text-lg"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Kategori</label>
                <select
                  value={formData.categoryId}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all"
                >
                  <option value="" disabled>Pilih Kategori</option>
                  {categories.filter(c => c.type === formData.type).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Catatan</label>
                <textarea 
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  required
                  rows={2}
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all resize-none"
                  placeholder="Misal: Makan siang di warung"
                ></textarea>
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
                  Simpan Transaksi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* GRAND WELCOME MODAL */}
      {showWelcome && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-[4px] z-[100] flex items-center justify-center p-4 sm:p-6 select-none animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shrink-0 max-w-md w-full p-6 sm:p-8 shadow-2xl border border-indigo-50 relative animate-in zoom-in-95 duration-350 ease-out text-slate-800 flex flex-col">
            
            {/* Mascot / Icon Badge */}
            <div className="mx-auto w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-5 border border-indigo-100/50 text-indigo-600 animate-bounce">
              <Sparkles className="w-8 h-8 text-indigo-600 fill-indigo-150" />
            </div>

            {/* Header / Greetings */}
            <div className="text-center mb-6">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                Selamat Datang, {user?.displayName || (user?.email ? user.email.split('@')[0] : 'Sobat Alfinance')}! 👋
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm mt-2 font-medium">
                Mulailah jurnalisasi & kontrol finansial Anda bersama asisten pintar Alfinance.
              </p>
            </div>

            {/* Quick Feature Guides */}
            <div className="space-y-4 bg-slate-50 border border-slate-100 p-4 rounded-2xl mb-6">
              <div className="flex gap-3 text-left">
                <span className="text-[10px] w-5 h-5 bg-indigo-55/10 bg-indigo-100/10 text-indigo-600 rounded-full flex items-center justify-center font-bold font-mono py-0.5 mt-0.5 shrink-0">1</span>
                <div>
                  <h5 className="text-xs font-extrabold text-slate-900 leading-none mb-1">Pencatatan Secepat Kilat</h5>
                  <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">Catat setiap pengeluaran & pemasukan harian Anda secara santai dan rapi.</p>
                </div>
              </div>
              <div className="flex gap-3 text-left">
                <span className="text-[10px] w-5 h-5 bg-indigo-55/10 bg-indigo-100/10 text-indigo-600 rounded-full flex items-center justify-center font-bold font-mono py-0.5 mt-0.5 shrink-0">2</span>
                <div>
                  <h5 className="text-xs font-extrabold text-slate-900 leading-none mb-1">Proteksi Anggaran Boros</h5>
                  <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">Pantau batas belanja jajan bulanan dengan deteksi warna pintar agar dompet awet.</p>
                </div>
              </div>
              <div className="flex gap-3 text-left">
                <span className="text-[10px] w-5 h-5 bg-indigo-55/10 bg-indigo-100/10 text-indigo-600 rounded-full flex items-center justify-center font-bold font-mono py-0.5 mt-0.5 shrink-0">3</span>
                <div>
                  <h5 className="text-xs font-extrabold text-slate-900 leading-none mb-1">Konsultasi AI Advisor</h5>
                  <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">Dapatkan tip finansial kreatif hemat langsung lewat obrolan asisten AI.</p>
                </div>
              </div>
            </div>

            {/* Welcome Dismiss button */}
            <button
              onClick={handleDismissWelcome}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-extrabold rounded-2xl text-sm transition-all shadow-md shadow-indigo-100 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Mulai Jelajahi Alfinance</span>
              <span>🚀</span>
            </button>
          </div>
        </div>
      )}


    </div>
  );
}
