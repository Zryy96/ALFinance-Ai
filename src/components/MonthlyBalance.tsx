import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToTransactions } from '../lib/db';
import { Transaction } from '../types';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';
import { Wallet, TrendingUp, TrendingDown, ArrowRight, Calendar } from 'lucide-react';

const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function MonthlyBalance() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    const unsub = subscribeToTransactions(user.uid, (data) => {
      setTransactions(data);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const monthlyStats = useMemo(() => {
    if (!transactions.length) return [];

    const stats: Record<string, { income: number, expense: number, balance: number, date: Date }> = {};
    
    // Sort transactions oldest to newest for running balance
    const sortedTxs = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
    
    let runningBalance = 0;

    sortedTxs.forEach(tx => {
      const date = parseISO(tx.date);
      const monthKey = format(date, 'yyyy-MM');
      
      if (!stats[monthKey]) {
        stats[monthKey] = { income: 0, expense: 0, balance: 0, date };
      }

      if (tx.type === 'income') {
        stats[monthKey].income += tx.amount;
        runningBalance += tx.amount;
      } else {
        stats[monthKey].expense += tx.amount;
        runningBalance -= tx.amount;
      }
      
      // Update balance to the latest running balance for this month
      stats[monthKey].balance = runningBalance;
    });

    // Convert to array and sort newest first
    return Object.entries(stats)
      .map(([key, data]) => ({
        id: key,
        monthName: format(data.date, 'MMMM yyyy', { locale: id }),
        ...data
      }))
      .sort((a, b) => b.id.localeCompare(a.id));

  }, [transactions]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center w-full">
         <Calendar className="w-16 h-16 text-slate-300 mb-4" />
         <h3 className="text-xl font-bold text-slate-700">Silakan Masuk</h3>
         <p className="text-slate-500 mt-2">Anda perlu masuk untuk melihat rekap bulanan.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Monthly Balance
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Rekap pendapatan, pengeluaran, dan saldo akhir tiap bulan.
          </p>
        </div>
      </header>

      {loading ? (
        <div className="flex justify-center py-20 flex-1">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {monthlyStats.map((stat) => (
            <div key={stat.id} className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col hover:shadow-md transition-shadow">
              <div className="flex justify-between items-center mb-6 border-b border-slate-50 pb-4">
                <span className="font-bold text-slate-800 text-lg">{stat.monthName}</span>
                <div className="bg-slate-50 p-2 rounded-xl">
                  <Calendar className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              <div className="space-y-4 mb-6 flex-grow">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-slate-500">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm font-medium">Pemasukan</span>
                  </div>
                  <span className="font-bold text-emerald-600">{formatRupiah(stat.income)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-slate-500">
                    <TrendingDown className="w-4 h-4 text-rose-500" />
                    <span className="text-sm font-medium">Pengeluaran</span>
                  </div>
                  <span className="font-bold text-rose-600">-{formatRupiah(stat.expense)}</span>
                </div>
              </div>

              <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100/50 mt-auto">
                <div className="flex justify-between items-center">
                  <span className="text-indigo-800 text-sm font-semibold">Saldo Akhir</span>
                  <span className="font-black text-indigo-950 text-xl">{formatRupiah(stat.balance)}</span>
                </div>
              </div>
            </div>
          ))}
          {monthlyStats.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 bg-white/50 rounded-3xl border border-slate-100 border-dashed">
               <Wallet className="w-12 h-12 mx-auto text-slate-300 mb-4" />
               <p className="font-medium text-slate-600">Belum ada riwayat bulanan</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
