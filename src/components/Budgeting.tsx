import React, { useState, useEffect } from 'react';
import { Plus, Coffee, Car, ShoppingBag, Film, AlertTriangle, X, LayoutDashboard, Target, Home, Trash2, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToBudgets, subscribeToTransactions, subscribeToCategories, addBudget, deleteBudget } from '../lib/db';
import { Budget, Transaction, Category } from '../types';
import { IconMap } from '../lib/icons';

const ALL_ICONS: Record<string, React.ComponentType<any>> = {
  ...IconMap,
  Coffee,
  Car,
  ShoppingBag,
  Film,
  Target,
  Home,
  LayoutDashboard
};

export default function Budgeting() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBudget, setNewBudget] = useState({ name: '', limit: '', iconName: 'Target' });
  const [budgetToDelete, setBudgetToDelete] = useState<string | null>(null);

  const [showBudgetingTour, setShowBudgetingTour] = useState(false);

  const tutoringKey = user ? `alfinance_tour_budgeting_completed_${user.uid}` : 'alfinance_tour_budgeting_completed';

  useEffect(() => {
    if (!user) return;
    const isCompleted = localStorage.getItem(tutoringKey) === 'true';
    if (!isCompleted) {
      setShowBudgetingTour(true);
    }
  }, [user, tutoringKey]);

  const handleCloseBudgetingTour = () => {
    if (!user) return;
    localStorage.setItem(tutoringKey, 'true');
    setShowBudgetingTour(false);
  };

  useEffect(() => {
    if (user) {
      const unsubBudgets = subscribeToBudgets(user.uid, setBudgets);
      const unsubTransactions = subscribeToTransactions(user.uid, setTransactions);
      const unsubCategories = subscribeToCategories(user.uid, setCategories);
      return () => {
        unsubBudgets();
        unsubTransactions();
        unsubCategories();
      };
    }
  }, [user]);

  const expenseCategories = categories.filter(c => c.type === 'expense');

  const handleOpenModal = () => {
    setIsModalOpen(true);
    if (expenseCategories.length > 0) {
      setNewBudget({
        name: expenseCategories[0].name,
        limit: '',
        iconName: expenseCategories[0].icon || 'Target'
      });
    } else {
      setNewBudget({ name: '', limit: '', iconName: 'Target' });
    }
  };

  // Calculate spent amounts for each budget
  const budgetsWithSpent = budgets.map(budget => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    // Find all expense transactions in the current month that EXACTLY match the budget name
    const spent = transactions
      .filter(t => t.type === 'expense')
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .filter(t => t.categoryName === budget.name)
      .reduce((sum, t) => sum + t.amount, 0);

    return { ...budget, spent };
  });

  const totalBudget = budgetsWithSpent.reduce((acc, curr) => acc + curr.limit, 0);
  const totalSpent = budgetsWithSpent.reduce((acc, curr) => acc + curr.spent, 0);
  const safeRemaining = Math.max(0, totalBudget - totalSpent);

  const getProgressColor = (percentage: number) => {
    if (percentage > 85) return 'bg-rose-500';
    if (percentage > 60) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getPercentage = (spent: number, limit: number) => {
    return Math.min(100, (spent / limit) * 100);
  };

  const activeAlerts = budgetsWithSpent.filter(b => {
    const percentage = (b.spent / b.limit) * 100;
    return percentage > 85;
  });

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBudget.name || !newBudget.limit || !user) return;

    await addBudget(user.uid, {
      name: newBudget.name,
      iconName: newBudget.iconName,
      limit: parseInt(newBudget.limit),
    });

    setIsModalOpen(false);
    setNewBudget({ name: '', limit: '', iconName: 'Target' });
  };

  const handleDeleteConfirm = async () => {
    if (user && budgetToDelete) {
      await deleteBudget(user.uid, budgetToDelete);
      setBudgetToDelete(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Smart Budgeting</h1>
          <p className="text-sm text-slate-500 mt-1">Atur batas pengeluaran untuk mengendalikan keuangan Anda.</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-2xl font-semibold shadow-sm shadow-indigo-200 transition-all active:scale-95 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Atur Anggaran Baru
        </button>
      </div>

      {/* ONBOARDING TOUR FOR BUDGETING */}
      {showBudgetingTour && (
        <div className="bg-gradient-to-r from-indigo-50/70 to-purple-50/70 border border-indigo-100 p-5 rounded-3xl shadow-sm flex items-start justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-350">
          <div className="flex gap-3">
            <div className="bg-indigo-600/10 p-2.5 rounded-2xl text-indigo-700 shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-sm">💡 Panduan Anggaran Cerdas</h4>
              <p className="text-slate-600 text-[11px] sm:text-xs mt-1 max-w-xl leading-relaxed font-semibold">
                Setiap kategori pengeluaran jajan per bulan dapat dibatasi di sini secara khusus. Jika pengeluaran Anda mulai mendekati batas maksimal, Alfinance akan otomatis memberikan peringatan kecerdasan warna agar pengeluaran Anda tetap aman dan hemat.
              </p>
            </div>
          </div>
          <button 
            onClick={handleCloseBudgetingTour} 
            className="text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-100 hover:bg-indigo-150 px-3 py-1.5 rounded-xl transition-all active:scale-95 whitespace-nowrap cursor-pointer"
          >
            Paham & Tutup
          </button>
        </div>
      )}

      {/* Alerts */}
      {activeAlerts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl shadow-sm flex items-start gap-4 animate-in fade-in slide-in-from-top-4">
          <div className="bg-rose-100 p-2 rounded-full text-rose-600 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-rose-800">⚠️ Peringatan Overbudget!</h3>
            <div className="mt-1 space-y-1 text-sm text-rose-700">
              {activeAlerts.map(alert => (
                <p key={alert.id}>
                  Pengeluaran <strong>{alert.name}</strong> Anda telah mencapai {getPercentage(alert.spent, alert.limit).toFixed(0)}% dari batas maksimal. Sebaiknya rem pengeluaran di kategori ini.
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-slate-500 font-medium mb-2">Total Anggaran Bulan Ini</h3>
          <p className="text-3xl font-black text-slate-900">Rp {totalBudget.toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-3xl border border-indigo-400 shadow-md shadow-indigo-100 text-white">
          <h3 className="text-indigo-100 font-medium mb-2">Sisa Anggaran Aman</h3>
          <p className="text-3xl font-black">Rp {safeRemaining.toLocaleString('id-ID')}</p>
        </div>
      </div>

      {/* Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {budgetsWithSpent.map((budget) => {
          const IconComponent = ALL_ICONS[budget.iconName] || Target;
          const percentage = getPercentage(budget.spent, budget.limit);
          const colorClass = getProgressColor(percentage);

          return (
            <div key={budget.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  percentage > 85 ? 'bg-rose-100 text-rose-600' : 
                  percentage > 60 ? 'bg-amber-100 text-amber-600' : 
                  'bg-emerald-100 text-emerald-600'
                }`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 text-lg truncate">{budget.name}</h3>
                  <p className="text-sm text-slate-500 truncate">Terpakai Rp {budget.spent.toLocaleString('id-ID')} dari Rp {budget.limit.toLocaleString('id-ID')}</p>
                </div>
                <button
                  onClick={() => setBudgetToDelete(budget.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-xs font-semibold text-slate-500">
                <span>0%</span>
                <span className={
                  percentage > 85 ? 'text-rose-600' : 
                  percentage > 60 ? 'text-amber-600' : 
                  'text-emerald-600'
                }>{percentage.toFixed(1)}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Atur Anggaran Baru</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddBudget} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Kategori</label>
                <select 
                  value={newBudget.name}
                  onChange={(e) => {
                    const catName = e.target.value;
                    const selectedCat = expenseCategories.find(c => c.name === catName);
                    setNewBudget(prev => ({
                      ...prev,
                      name: catName,
                      iconName: selectedCat ? (selectedCat.icon || 'Target') : 'Target'
                    }));
                  }}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all cursor-pointer"
                  required
                >
                  {expenseCategories.length === 0 ? (
                    <option value="">(Belum ada kategori pengeluaran)</option>
                  ) : (
                    expenseCategories.map(cat => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
                {expenseCategories.length === 0 && (
                  <p className="text-xs text-rose-500 mt-1">Harap buat kategori pengeluaran terlebih dahulu di menu Kategori.</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Batas Bulanan (Rp)</label>
                <input 
                  type="number" 
                  value={newBudget.limit}
                  onChange={(e) => setNewBudget({ ...newBudget, limit: e.target.value })}
                  placeholder="500000"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Pilih Ikon</label>
                <select
                  value={newBudget.iconName}
                  onChange={(e) => setNewBudget({ ...newBudget, iconName: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all cursor-pointer"
                >
                  {Object.keys(ALL_ICONS).map(icon => (
                    <option key={icon} value={icon}>{icon}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 text-slate-700 font-semibold rounded-2xl hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl shadow-sm shadow-indigo-200 transition-colors"
                >
                  Simpan Anggaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {budgetToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Hapus Anggaran?</h2>
              <p className="text-slate-500 mb-6">
                Anggaran ini akan dihapus permanen. Data histori transaksi tidak akan terpengaruh.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setBudgetToDelete(null)}
                  className="flex-1 px-4 py-3 text-slate-700 font-semibold rounded-2xl hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button 
                  onClick={handleDeleteConfirm}
                  className="flex-1 px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-2xl shadow-sm transition-colors"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
