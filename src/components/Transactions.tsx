import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Search, Filter, ArrowDownUp, Check, X, Trash2, Edit2, Tag, Download, Upload, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToTransactions, addTransaction, updateTransaction, deleteTransaction, subscribeToCategories, addActivityLog } from '../lib/db';
import { Transaction, Category } from '../types';
import { format } from 'date-fns';
import Papa from 'papaparse';

const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

let isTxTooltipManuallyDismissed = false;

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc' | 'category'>('date-desc');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [showTxTooltip, setShowTxTooltip] = useState(false);

  const welcomeKey = user ? `alfinance_welcome_dismissed_${user.uid}` : 'alfinance_welcome_dismissed';

  useEffect(() => {
    if (!user) return;

    const isWelcomeCompleted = localStorage.getItem(welcomeKey) === 'true';
    if (isWelcomeCompleted && !isTxTooltipManuallyDismissed && transactions.length === 0) {
      const timer = setTimeout(() => {
        setShowTxTooltip(true);
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setShowTxTooltip(false);
    }
  }, [user, welcomeKey, transactions.length]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterType, sortOrder]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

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

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setCategories([]);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    let unsubTxs: () => void;
    let unsubCats: () => void;
    
    unsubTxs = subscribeToTransactions(user.uid, (data) => {
      setTransactions(data);
      if (unsubCats) setLoading(false);
    });
    
    unsubCats = subscribeToCategories(user.uid, (data) => {
      setCategories(data);
      setLoading(false);
    });

    return () => {
      if (unsubTxs) unsubTxs();
      if (unsubCats) unsubCats();
    };
  }, [user]);

  const displayedTransactions = useMemo(() => {
    let filtered = transactions.filter(t => t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.type === filterType);
    }
    
    return filtered.sort((a, b) => {
      if (sortOrder === 'date-desc') return b.date.localeCompare(a.date);
      if (sortOrder === 'date-asc') return a.date.localeCompare(b.date);
      if (sortOrder === 'amount-desc') return (b.amount || 0) - (a.amount || 0);
      if (sortOrder === 'amount-asc') return (a.amount || 0) - (b.amount || 0);
      if (sortOrder === 'category') return a.categoryName.localeCompare(b.categoryName);
      return 0;
    });
  }, [transactions, searchQuery, sortOrder, filterType]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(displayedTransactions.length / itemsPerPage));
  }, [displayedTransactions, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const pagedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return displayedTransactions.slice(startIndex, startIndex + itemsPerPage);
  }, [displayedTransactions, currentPage, itemsPerPage]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      description: '',
      type: 'expense',
      amount: '',
      categoryId: categories.find(c => c.type === 'expense')?.id || '',
      date: format(new Date(), 'yyyy-MM-dd')
    });
    setIsModalOpen(true);
  };

  const openEditModal = (t: Transaction) => {
    setEditingId(t.id);
    setFormData({
      description: t.description,
      type: t.type,
      amount: t.amount.toString(),
      categoryId: t.categoryId,
      date: t.date
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!user || !deleteConfirmId) return;
    try {
      const txToDelete = transactions.find(t => t.id === deleteConfirmId);
      await deleteTransaction(user.uid, deleteConfirmId);
      if (txToDelete) {
        await addActivityLog(user.uid, {
          actionType: 'HAPUS',
          logText: `Menghapus transaksi ${txToDelete.type === 'income' ? 'pemasukan' : 'pengeluaran'} '${txToDelete.description}' senilai Rp ${txToDelete.amount.toLocaleString('id-ID')}`
        });
      }
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Gagal menghapus transaksi", error);
      alert("Gagal menghapus transaksi: " + (error instanceof Error ? error.message : "Terjadi kesalahan"));
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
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

    if (editingId) {
      await updateTransaction(user.uid, editingId, payload);
      await addActivityLog(user.uid, {
        actionType: 'EDIT',
        logText: `Mengubah transaksi ${payload.type === 'income' ? 'pemasukan' : 'pengeluaran'} menjadi '${payload.description}' senilai Rp ${payload.amount.toLocaleString('id-ID')}`
      });
    } else {
      await addTransaction(user.uid, payload);
      await addActivityLog(user.uid, {
        actionType: 'TAMBAH',
        logText: `Menambahkan transaksi ${payload.type === 'income' ? 'pemasukan' : 'pengeluaran'} '${payload.description}' senilai Rp ${payload.amount.toLocaleString('id-ID')}`
      });
    }
    
    setIsModalOpen(false);
  };

  const handleExportCSV = () => {
    const csvData = transactions.map(t => ({
      Tanggal: t.date,
      Tipe: t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      Kategori: t.categoryName,
      Nominal: t.amount,
      Catatan: t.description
    }));
    
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Alfinance_Export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        let importedCount = 0;
        for (const row of results.data as any[]) {
          try {
            const date = row.Tanggal || row.date || row.Date;
            const typeRaw = (row.Tipe || row.type || row.Type || '').toLowerCase();
            const type = (typeRaw === 'pemasukan' || typeRaw === 'income') ? 'income' : 'expense';
            const categoryName = row.Kategori || row.category || row.Category || 'Lainnya';
            const amount = parseFloat(row.Nominal || row.amount || row.Amount || '0');
            const description = row.Catatan || row.description || row.Description || '';

            if (!date || isNaN(amount)) continue;

            // Find category
            let cat = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase() && c.type === type);
            if (!cat) {
               // Fallback to first category of same type, or use another fallback
              cat = categories.find(c => c.type === type); 
            }
            if (!cat) continue;

            await addTransaction(user.uid, {
              description,
              type,
              amount,
              categoryId: cat.id,
              categoryName: cat.name,
              date
            });
            importedCount++;
          } catch (err) {
            console.error(err);
          }
        }
        
        if (importedCount > 0) {
          await addActivityLog(user.uid, {
            actionType: 'TAMBAH',
            logText: `Mengimpor ${importedCount} transaksi dari file CSV secara massal`
          });
        }

        alert(`Berhasil mengimpor ${importedCount} transaksi`);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    });
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center w-full">
         <ArrowDownUp className="w-16 h-16 text-slate-300 mb-4" />
         <h3 className="text-xl font-bold text-slate-700">Silakan Masuk</h3>
         <p className="text-slate-500 mt-2">Anda perlu masuk untuk melihat dan mengelola transaksi.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Transaksi
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Kelola pencatatan dan lihat riwayat transaksi Anda.
          </p>
          <div className="mt-3 text-[11px] sm:text-xs text-indigo-700 font-semibold bg-indigo-50/50 border border-indigo-100 px-3 py-2 rounded-xl inline-flex items-center gap-1.5">
            <span className="text-indigo-600 font-extrabold">💡 Note:</span>
            <span>Jika kategori Anda kurang banyak, tambahkan kategori di halaman <strong className="font-extrabold text-indigo-800">Kategori</strong>.</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input 
            type="file" 
            accept=".csv" 
            ref={fileInputRef} 
            onChange={handleImportCSV} 
            className="hidden" 
            id="csv-upload"
          />
          <button 
            onClick={() => document.getElementById('csv-upload')?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 text-xs sm:text-sm transition-colors shadow-sm focus:outline-none"
            title="Sajikan data CSV transaksi untuk diimpor"
          >
            <Upload className="w-4 h-4" />
            <span>Impor</span>
          </button>
          
          <button 
            onClick={handleExportCSV}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 text-xs sm:text-sm transition-colors shadow-sm focus:outline-none"
            title="Ekspor seluruh riwayat transaksi ke format spreadsheet CSV"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor</span>
          </button>
 
          <div className="relative">
            <button 
              onClick={() => {
                setShowTxTooltip(false);
                isTxTooltipManuallyDismissed = true;
                openAddModal();
              }}
              disabled={categories.length === 0}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 text-xs sm:text-sm transition-colors shadow-md shadow-indigo-100 focus:outline-none focus:ring-4 focus:ring-indigo-100 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Transaksi</span>
            </button>

            {showTxTooltip && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-[115%] mt-1 w-[280px] sm:w-64 max-w-[calc(100vw-32px)] bg-slate-900 border border-slate-800 text-white p-4 rounded-2xl shadow-2xl z-[60] animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="absolute left-8 sm:left-auto sm:right-8 top-[-5px] w-2.5 h-2.5 bg-slate-900 border-t border-l border-slate-800 rotate-45" />
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Mulailah Mencatat</span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowTxTooltip(false);
                      isTxTooltipManuallyDismissed = true;
                    }}
                    className="text-[10px] text-slate-400 hover:text-slate-200 font-bold px-1.5 py-0.5 rounded cursor-pointer"
                  >
                    Lewati
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 font-semibold leading-relaxed">
                  Mulai catat keuangan Anda dengan klik tombol ini untuk mendaftarkan transaksi pertama Anda!
                </p>
                <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setShowTxTooltip(false);
                      isTxTooltipManuallyDismissed = true;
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
        </div>
      </header>

      {/* FILTER & SEARCH */}
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-4 md:p-6 border border-slate-100 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 rounded-2xl transition-all"
            placeholder="Cari transaksi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            className="flex-1 md:flex-none flex items-center justify-center px-3 py-2.5 sm:px-4 sm:py-3 bg-white border border-slate-200 rounded-2xl text-[13px] sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
          >
            <option value="all">Semua Tipe</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
          <select 
            className="flex-1 md:flex-none flex items-center justify-center px-3 py-2.5 sm:px-4 sm:py-3 bg-white border border-slate-200 rounded-2xl text-[13px] sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
          >
            <option value="date-desc">Terbaru</option>
            <option value="date-asc">Terlama</option>
            <option value="amount-desc">Nominal Tertinggi</option>
            <option value="amount-asc">Nominal Terrendah</option>
            <option value="category">Berdasarkan Kategori</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 flex-1">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex-1 flex flex-col">
          {/* Desktop Table View */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap min-w-[600px]">
              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 font-medium">
                <tr>
                  <th scope="col" className="px-6 py-4">Transaksi</th>
                  <th scope="col" className="px-6 py-4">Kategori</th>
                  <th scope="col" className="px-6 py-4">Tanggal</th>
                  <th scope="col" className="px-6 py-4 text-right">Nominal</th>
                  <th scope="col" className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedTransactions.map((trx) => {
                  const isIncome = trx.type === 'income';
                  const cat = categories.find(c => c.id === trx.categoryId);
                  return (
                    <tr key={trx.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-800 break-words whitespace-normal max-w-xs block">{trx.description}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cat ? cat.color : 'bg-slate-100 text-slate-600'}`}>
                          {trx.categoryName}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {trx.date}
                      </td>
                      <td className="px-6 py-4 text-right font-bold">
                        <span className={isIncome ? 'text-emerald-600' : 'text-slate-800'}>
                          {isIncome ? '+' : '-'}{formatRupiah(trx.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 xl:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEditModal(trx)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={(e) => handleDelete(trx.id, e)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile touch-optimized Stack view */}
          <div className="block md:hidden divide-y divide-slate-100">
            {pagedTransactions.map((trx) => {
              const isIncome = trx.type === 'income';
              const cat = categories.find(c => c.id === trx.categoryId);
              return (
                <div key={trx.id} className="p-4 flex flex-col gap-3 hover:bg-slate-50/30 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-bold text-slate-800 break-words leading-snug text-sm sm:text-base">{trx.description}</span>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${cat ? cat.color : 'bg-slate-100 text-slate-600'}`}>
                          {trx.categoryName}
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{trx.date}</span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`text-sm sm:text-base font-extrabold whitespace-nowrap block ${isIncome ? 'text-emerald-600' : 'text-slate-800'}`}>
                        {isIncome ? '+' : '-'}{formatRupiah(trx.amount)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2.5 border-t border-dashed border-slate-100">
                    <button 
                      onClick={() => openEditModal(trx)} 
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 font-semibold rounded-lg transition-colors active:scale-95 touch-manipulation"
                      style={{ minHeight: '36px' }}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </button>
                    <button 
                      onClick={(e) => handleDelete(trx.id, e)} 
                      className="flex items-center gap-1.5 px-3.5 py-2 text-xs text-rose-600 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 font-semibold rounded-lg transition-colors active:scale-95 touch-manipulation"
                      style={{ minHeight: '36px' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {displayedTransactions.length === 0 && (
            <div className="px-6 py-12 text-center text-slate-500">
              Tidak ada transaksi ditemukan.
            </div>
          )}

          {/* Dynamic Table Pagination */}

          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs md:text-sm text-slate-500 font-medium">
                Menampilkan <strong className="text-indigo-600">{Math.min(displayedTransactions.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(displayedTransactions.length, currentPage * itemsPerPage)}</strong> dari <strong className="text-slate-800">{displayedTransactions.length}</strong> transaksi
              </span>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="flex-grow sm:flex-none px-4 py-2 text-xs md:text-sm font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="flex-grow sm:flex-none px-4 py-2 text-xs md:text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">{editingId ? 'Ubah Transaksi' : 'Tambah Transaksi'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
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
                  placeholder="Misal: Makan siang di warkop"
                ></textarea>
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
                  {editingId ? 'Simpan Perubahan' : 'Simpan Transaksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE CONFIRM MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-xl text-slate-800 mb-2">Hapus Transaksi?</h3>
            <p className="text-slate-500 mb-6">Data transaksi ini akan dihapus secara permanen dan tidak dapat dikembalikan.</p>
            <div className="flex gap-3">
              <button 
                onClick={cancelDelete}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
